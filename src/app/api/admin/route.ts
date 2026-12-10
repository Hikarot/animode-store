import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sanitizeProductContext, ChatProductContext } from "@/lib/chatContext";

const ALLOWED_ORDER_STATUSES = new Set([
  "PENDING_PAYMENT",
  "DEPOSIT_PAID",
  "PROCESSING",
  "ARRIVED_NOTIFY",
  "COMPLETED",
  "CANCELLED",
]);

function isSafeUrl(url: string | undefined | null) {
  if (!url) return true;
  const trimmed = url.trim().toLowerCase();
  if (trimmed.startsWith("javascript:") || trimmed.startsWith("data:") || trimmed.startsWith("vbscript:")) {
    return false;
  }
  return trimmed.startsWith("/") || trimmed.startsWith("https://") || trimmed.startsWith("http://");
}

function toSlug(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_locked")
    .eq("id", user.id)
    .single();

  if (profile?.is_locked) {
    return NextResponse.json(
      { error: "Tài khoản của bạn đã bị khóa." },
      { status: 403 }
    );
  }

  if (profile?.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Tài khoản không có quyền truy cập trang Quản trị." },
      { status: 403 }
    );
  }

  const [
    { data: products },
    { data: orders },
    { data: profiles },
    { data: vouchers },
    { data: banners },
    { data: reviews },
    { data: categories },
    { data: brands },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, slug, scale, is_active, description, material, dimensions, release_date_text, category_id, brand_id, categories(name), brands(name), product_variants(id, variant_name, status, price, stock_quantity), product_images(id, image_url, is_primary, sort_order)")
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("id, order_code, order_type, customer_name, customer_phone, shipping_address, total_amount, deposit_amount, paid_amount, remaining_amount, status, note, created_at, order_items(id, product_name_snapshot, variant_name_snapshot, quantity, unit_price)")
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, full_name, phone, role, is_locked, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("vouchers").select("*").order("expires_at", { ascending: true }),
    supabase.from("banners").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("reviews")
      .select("id, rating, comment, admin_reply, status, created_at, products(name), profiles(full_name)")
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase.from("brands").select("*").order("name", { ascending: true }),
  ]);

  let supportMessages: {
    id: string;
    user_id: string;
    sender_role: string;
    message: string;
    product_context: ChatProductContext | null;
    is_read: boolean;
    created_at: string;
  }[] = [];
  const { data: chatData, error: chatErr } = await supabase
    .from("support_messages")
    .select("id, user_id, sender_role, message, product_context, is_read, created_at")
    .order("created_at", { ascending: true })
    .limit(500);
  if (!chatErr && chatData) {
    supportMessages = chatData;
  }

  return NextResponse.json({
    ok: true,
    currentUserId: user.id,
    products: products ?? [],
    orders: orders ?? [],
    profiles: profiles ?? [],
    vouchers: vouchers ?? [],
    banners: banners ?? [],
    reviews: reviews ?? [],
    categories: categories ?? [],
    brands: brands ?? [],
    supportMessages,
  });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_locked")
    .eq("id", user.id)
    .single();

  if (profile?.is_locked || profile?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();

  if (body.action === "UPDATE_ORDER_STATUS") {
    const nextStatus = String(body.status ?? "");
    if (!ALLOWED_ORDER_STATUSES.has(nextStatus)) {
      return NextResponse.json({ error: "Trạng thái đơn hàng không hợp lệ." }, { status: 400 });
    }

    const { data: existingOrder, error: fetchErr } = await supabase
      .from("orders")
      .select("id, order_type, status, total_amount, deposit_amount, paid_amount, remaining_amount")
      .eq("id", body.orderId)
      .single();

    if (fetchErr || !existingOrder) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng." }, { status: 404 });
    }

    if (existingOrder.status === "COMPLETED" || existingOrder.status === "CANCELLED") {
      return NextResponse.json(
        { error: "Không thể thay đổi trạng thái đơn đã Hoàn tất hoặc Đã hủy." },
        { status: 400 }
      );
    }

    const updatePayload: Record<string, unknown> = {
      status: nextStatus,
      updated_at: new Date().toISOString(),
    };

    if (nextStatus === "DEPOSIT_PAID") {
      updatePayload.paid_amount = existingOrder.deposit_amount;
      updatePayload.remaining_amount = Math.max(
        0,
        existingOrder.total_amount - existingOrder.deposit_amount
      );
    } else if (nextStatus === "COMPLETED") {
      updatePayload.paid_amount = existingOrder.total_amount;
      updatePayload.remaining_amount = 0;
    }

    const { error } = await supabase
      .from("orders")
      .update(updatePayload)
      .eq("id", body.orderId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (nextStatus === "CANCELLED") {
      const { data: orderItems } = await supabase
        .from("order_items")
        .select("variant_id, quantity")
        .eq("order_id", existingOrder.id);

      for (const item of orderItems ?? []) {
        if (!item.variant_id) continue;
        const { data: vRow } = await supabase
          .from("product_variants")
          .select("id, stock_quantity, status")
          .eq("id", item.variant_id)
          .single();
        if (vRow) {
          const restoredStock = (vRow.stock_quantity ?? 0) + (item.quantity ?? 0);
          await supabase
            .from("product_variants")
            .update({
              stock_quantity: restoredStock,
              ...(vRow.status === "SOLD_OUT" && restoredStock > 0
                ? {
                    status:
                      existingOrder.order_type === "PRE_ORDER"
                        ? "PRE_ORDER"
                        : "IN_STOCK",
                  }
                : {}),
            })
            .eq("id", vRow.id);
        }
      }
    }

    return NextResponse.json({ ok: true });
  }

  if (body.action === "TOGGLE_USER_LOCK") {
    if (body.targetUserId === user.id) {
      return NextResponse.json(
        { error: "Không thể tự khóa tài khoản Admin đang đăng nhập." },
        { status: 400 }
      );
    }
    const { error } = await supabase
      .from("profiles")
      .update({ is_locked: Boolean(body.isLocked) })
      .eq("id", body.targetUserId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "CREATE_PRODUCT") {
    const {
      name,
      slug,
      scale,
      categoryId,
      brandId,
      status,
      price,
      stock,
      variantName,
      description,
      material,
      dimensions,
      releaseDate,
      imageUrl,
    } = body;
    const numPrice = Number(price);
    const numStock = Number(stock);
    if (!String(name ?? "").trim() || !Number.isFinite(numPrice) || numPrice < 0 || !Number.isInteger(numStock) || numStock < 0) {
      return NextResponse.json({ error: "Thông tin sản phẩm, giá hoặc tồn kho không hợp lệ." }, { status: 400 });
    }
    if (!["IN_STOCK", "PRE_ORDER", "SOLD_OUT"].includes(String(status))) {
      return NextResponse.json({ error: "Trạng thái sản phẩm không hợp lệ." }, { status: 400 });
    }
    if (imageUrl && !isSafeUrl(imageUrl)) {
      return NextResponse.json({ error: "URL ảnh sản phẩm không hợp lệ." }, { status: 400 });
    }

    const { data: prod, error: prodErr } = await supabase
      .from("products")
      .insert({
        name: String(name).trim(),
        slug: String(slug || toSlug(String(name))).trim(),
        scale: String(scale || "1/7").trim(),
        category_id: categoryId || null,
        brand_id: brandId || null,
        description: description ? String(description).trim() : null,
        material: material ? String(material).trim() : "PVC / ABS",
        dimensions: dimensions ? String(dimensions).trim() : null,
        release_date_text: releaseDate ? String(releaseDate).trim() : null,
        condition: "MISB",
        is_active: true,
      })
      .select("id")
      .single();

    if (prodErr || !prod) {
      return NextResponse.json({ error: prodErr?.message ?? "Lỗi tạo sản phẩm" }, { status: 400 });
    }

    const sku = `AM-${Date.now().toString().slice(-6)}`;
    const { error: varErr } = await supabase.from("product_variants").insert({
      product_id: prod.id,
      sku,
      variant_name: String(variantName || "Standard Edition").trim(),
      status,
      price: numPrice,
      deposit_type: "PERCENT",
      deposit_value: 30,
      stock_quantity: numStock,
    });

    if (varErr) {
      await supabase.from("products").delete().eq("id", prod.id);
      return NextResponse.json({ error: varErr.message }, { status: 400 });
    }

    if (imageUrl && String(imageUrl).trim()) {
      await supabase.from("product_images").insert({
        product_id: prod.id,
        image_url: String(imageUrl).trim(),
        is_primary: true,
        sort_order: 0,
      });
    }

    return NextResponse.json({ ok: true, productId: prod.id });
  }

  if (body.action === "UPDATE_PRODUCT") {
    const {
      productId,
      variantId,
      name,
      scale,
      categoryId,
      brandId,
      description,
      material,
      dimensions,
      releaseDate,
      status,
      price,
      stock,
    } = body;
    const numPrice = Number(price);
    const numStock = Number(stock);
    if (!productId || !String(name ?? "").trim() || !Number.isFinite(numPrice) || numPrice < 0 || !Number.isInteger(numStock) || numStock < 0) {
      return NextResponse.json({ error: "Dữ liệu cập nhật sản phẩm không hợp lệ." }, { status: 400 });
    }

    const { error: prodErr } = await supabase
      .from("products")
      .update({
        name: String(name).trim(),
        scale: String(scale || "1/7").trim(),
        ...(categoryId !== undefined ? { category_id: categoryId || null } : {}),
        ...(brandId !== undefined ? { brand_id: brandId || null } : {}),
        ...(description !== undefined ? { description: String(description).trim() || null } : {}),
        ...(material !== undefined ? { material: String(material).trim() || "PVC / ABS" } : {}),
        ...(dimensions !== undefined ? { dimensions: String(dimensions).trim() || null } : {}),
        ...(releaseDate !== undefined ? { release_date_text: String(releaseDate).trim() || null } : {}),
      })
      .eq("id", productId);

    if (prodErr) return NextResponse.json({ error: prodErr.message }, { status: 400 });

    if (variantId) {
      const { error: varErr } = await supabase
        .from("product_variants")
        .update({
          status,
          price: numPrice,
          stock_quantity: numStock,
        })
        .eq("id", variantId);
      if (varErr) return NextResponse.json({ error: varErr.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "TOGGLE_PRODUCT") {
    const isActive = Boolean(body.isActive);
    const { error } = await supabase
      .from("products")
      .update({ is_active: isActive })
      .eq("id", body.productId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({
      ok: true,
      note: isActive ? "Đã mở bán sản phẩm trên cửa hàng." : "Đã khóa / ẩn sản phẩm khỏi cửa hàng.",
    });
  }

  if (body.action === "SAVE_PRODUCT_IMAGE") {
    const { productId, imageUrl, isPrimary = true } = body;
    if (!imageUrl || !isSafeUrl(imageUrl)) {
      return NextResponse.json({ error: "URL ảnh không hợp lệ." }, { status: 400 });
    }
    if (isPrimary) {
      await supabase
        .from("product_images")
        .update({ is_primary: false })
        .eq("product_id", productId);
    }
    const { error } = await supabase.from("product_images").insert({
      product_id: productId,
      image_url: String(imageUrl).trim(),
      is_primary: Boolean(isPrimary),
      sort_order: isPrimary ? 0 : 1,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "SET_PRIMARY_IMAGE") {
    const { productId, imageId } = body;
    await supabase
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_id", productId);
    const { error } = await supabase
      .from("product_images")
      .update({ is_primary: true, sort_order: 0 })
      .eq("id", imageId)
      .eq("product_id", productId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "CREATE_VARIANT") {
    const { productId, variantName, status, price, stock } = body;
    const numPrice = Number(price);
    const numStock = Number(stock);
    if (!productId || !String(variantName ?? "").trim() || !Number.isFinite(numPrice) || numPrice < 0 || !Number.isInteger(numStock) || numStock < 0) {
      return NextResponse.json({ error: "Thông tin biến thể không hợp lệ." }, { status: 400 });
    }
    const sku = `AM-${Date.now().toString().slice(-6)}`;
    const { error } = await supabase.from("product_variants").insert({
      product_id: productId,
      sku,
      variant_name: String(variantName).trim(),
      status: ["IN_STOCK", "PRE_ORDER", "SOLD_OUT"].includes(String(status)) ? status : "IN_STOCK",
      price: numPrice,
      deposit_type: "PERCENT",
      deposit_value: 30,
      stock_quantity: numStock,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "UPDATE_VARIANT") {
    const { variantId, variantName, status, price, stock } = body;
    const numPrice = Number(price);
    const numStock = Number(stock);
    if (!variantId || !String(variantName ?? "").trim() || !Number.isFinite(numPrice) || numPrice < 0 || !Number.isInteger(numStock) || numStock < 0) {
      return NextResponse.json({ error: "Dữ liệu biến thể không hợp lệ." }, { status: 400 });
    }
    const { error } = await supabase
      .from("product_variants")
      .update({
        variant_name: String(variantName).trim(),
        status,
        price: numPrice,
        stock_quantity: numStock,
      })
      .eq("id", variantId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "CREATE_CATEGORY") {
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Tên danh mục không được trống." }, { status: 400 });
    const { error } = await supabase.from("categories").insert({
      name,
      slug: `${toSlug(name)}-${Date.now().toString().slice(-4)}`,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "UPDATE_CATEGORY") {
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Tên danh mục không được trống." }, { status: 400 });
    const { error } = await supabase.from("categories").update({ name }).eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "TOGGLE_CATEGORY") {
    const isActive = Boolean(body.isActive);
    const { error } = await supabase
      .from("categories")
      .update({ is_active: isActive })
      .eq("id", body.id);
    if (error) {
      return NextResponse.json(
        {
          error:
            error.code === "42703"
              ? "Vui lòng chạy file supabase/taxonomy_lock_setup.sql trên Supabase trước."
              : error.message,
        },
        { status: 400 }
      );
    }
    return NextResponse.json({
      ok: true,
      note: isActive ? "Đã mở hiển thị danh mục." : "Đã khóa / ẩn danh mục khỏi cửa hàng.",
    });
  }

  if (body.action === "CREATE_BRAND") {
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Tên hãng không được trống." }, { status: 400 });
    const { error } = await supabase.from("brands").insert({
      name,
      slug: `${toSlug(name)}-${Date.now().toString().slice(-4)}`,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "UPDATE_BRAND") {
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Tên hãng không được trống." }, { status: 400 });
    const { error } = await supabase.from("brands").update({ name }).eq("id", body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "TOGGLE_BRAND") {
    const isActive = Boolean(body.isActive);
    const { error } = await supabase
      .from("brands")
      .update({ is_active: isActive })
      .eq("id", body.id);
    if (error) {
      return NextResponse.json(
        {
          error:
            error.code === "42703"
              ? "Vui lòng chạy file supabase/taxonomy_lock_setup.sql trên Supabase trước."
              : error.message,
        },
        { status: 400 }
      );
    }
    return NextResponse.json({
      ok: true,
      note: isActive ? "Đã mở hiển thị hãng." : "Đã khóa / ẩn hãng khỏi cửa hàng.",
    });
  }

  if (body.action === "CREATE_VOUCHER") {
    const { code, title, discountType, discountValue, minOrder, applicableType } = body;
    const cleanCode = String(code ?? "").toUpperCase().trim();
    const numVal = Number(discountValue);
    const numMin = Number(minOrder) || 0;
    if (!cleanCode || !String(title ?? "").trim() || !Number.isFinite(numVal) || numVal <= 0 || numMin < 0) {
      return NextResponse.json({ error: "Thông tin Voucher không hợp lệ." }, { status: 400 });
    }
    const { error } = await supabase.from("vouchers").insert({
      code: cleanCode,
      title: String(title).trim(),
      discount_type: discountType === "PERCENT" ? "PERCENT" : "FIXED",
      discount_value: numVal,
      min_order_amount: numMin,
      applicable_type: ["ALL", "IN_STOCK", "PRE_ORDER"].includes(String(applicableType))
        ? applicableType
        : "ALL",
      expires_at: new Date(Date.now() + 60 * 86400 * 1000).toISOString(),
      is_active: true,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "UPDATE_VOUCHER") {
    const { voucherId, title, discountValue, minOrder, isActive } = body;
    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = String(title).trim();
    if (discountValue !== undefined) updateData.discount_value = Math.max(1, Number(discountValue));
    if (minOrder !== undefined) updateData.min_order_amount = Math.max(0, Number(minOrder));
    if (isActive !== undefined) updateData.is_active = Boolean(isActive);

    const { error } = await supabase.from("vouchers").update(updateData).eq("id", voucherId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "REPLY_REVIEW") {
    const reply = String(body.reply ?? "").trim();
    if (!reply) return NextResponse.json({ error: "Nội dung trả lời không được trống." }, { status: 400 });
    const { error } = await supabase
      .from("reviews")
      .update({
        admin_reply: reply,
        admin_replied_at: new Date().toISOString(),
      })
      .eq("id", body.reviewId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "TOGGLE_REVIEW_STATUS") {
    const { error } = await supabase
      .from("reviews")
      .update({ status: body.status === "HIDDEN" ? "HIDDEN" : "PUBLISHED" })
      .eq("id", body.reviewId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "CREATE_BANNER") {
    const { title, subtitle, imageUrl, linkUrl, position } = body;
    if (!String(title ?? "").trim()) {
      return NextResponse.json({ error: "Tiêu đề banner không được trống." }, { status: 400 });
    }
    if (!isSafeUrl(imageUrl) || !isSafeUrl(linkUrl)) {
      return NextResponse.json({ error: "URL banner không hợp lệ." }, { status: 400 });
    }
    const { error } = await supabase.from("banners").insert({
      title: String(title).trim(),
      subtitle: subtitle || null,
      image_url: imageUrl || "/images/products/gojo-shibuya.jpg",
      link_url: linkUrl || "/products",
      position: position || "PROMO_STRIP",
      sort_order: 1,
      is_active: true,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "UPDATE_BANNER") {
    const { bannerId, title, subtitle, imageUrl, linkUrl, position } = body;
    if (!isSafeUrl(linkUrl) || !isSafeUrl(imageUrl)) {
      return NextResponse.json({ error: "URL banner không hợp lệ." }, { status: 400 });
    }
    const { error } = await supabase
      .from("banners")
      .update({
        title: String(title).trim(),
        subtitle: subtitle || null,
        ...(imageUrl ? { image_url: imageUrl } : {}),
        ...(position ? { position } : {}),
        link_url: linkUrl || "/products",
      })
      .eq("id", bannerId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "TOGGLE_BANNER") {
    const nextActive = Boolean(body.isActive);
    if (!nextActive) {
      const { count } = await supabase
        .from("banners")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true);
      if ((count ?? 0) <= 3) {
        return NextResponse.json(
          {
            error:
              "Trang chủ cần tối thiểu 3 banner đang bật. Vui lòng thêm hoặc bật banner khác trước khi ẩn.",
          },
          { status: 400 }
        );
      }
    }
    const { error } = await supabase
      .from("banners")
      .update({ is_active: nextActive })
      .eq("id", body.bannerId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "REPLY_CHAT") {
    const targetUserId = String(body.targetUserId ?? "").trim();
    const message = String(body.message ?? "").trim();
    const productContext = sanitizeProductContext(body.productContext);
    if (!targetUserId || !message || message.length > 1000) {
      return NextResponse.json({ error: "Nội dung tin nhắn không hợp lệ." }, { status: 400 });
    }
    const { error } = await supabase.from("support_messages").insert({
      user_id: targetUserId,
      sender_role: "ADMIN",
      message,
      product_context: productContext,
      is_read: true,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await supabase
      .from("support_messages")
      .update({ is_read: true })
      .eq("user_id", targetUserId)
      .eq("sender_role", "CUSTOMER")
      .eq("is_read", false);
    return NextResponse.json({ ok: true });
  }

  if (body.action === "MARK_CHAT_READ") {
    const targetUserId = String(body.targetUserId ?? "").trim();
    if (targetUserId) {
      await supabase
        .from("support_messages")
        .update({ is_read: true })
        .eq("user_id", targetUserId)
        .eq("sender_role", "CUSTOMER")
        .eq("is_read", false);
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
