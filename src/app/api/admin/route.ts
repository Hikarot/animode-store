import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Tài khoản chưa có quyền ADMIN.", userId: user.id, email: user.email },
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
      .select("id, name, slug, scale, category_id, categories(name), product_variants(id, status, price, stock_quantity)")
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("id, order_code, order_type, customer_name, customer_phone, total_amount, deposit_amount, remaining_amount, status, created_at")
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
    supabase.from("categories").select("id, name").order("sort_order", { ascending: true }),
    supabase.from("brands").select("id, name").order("name", { ascending: true }),
  ]);

  return NextResponse.json({
    ok: true,
    products: products ?? [],
    orders: orders ?? [],
    profiles: profiles ?? [],
    vouchers: vouchers ?? [],
    banners: banners ?? [],
    reviews: reviews ?? [],
    categories: categories ?? [],
    brands: brands ?? [],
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
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();

  if (body.action === "UPDATE_ORDER_STATUS") {
    const { error } = await supabase
      .from("orders")
      .update({ status: body.status, updated_at: new Date().toISOString() })
      .eq("id", body.orderId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "TOGGLE_USER_LOCK") {
    const { error } = await supabase
      .from("profiles")
      .update({ is_locked: body.isLocked })
      .eq("id", body.targetUserId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "CREATE_PRODUCT") {
    const { name, slug, scale, categoryId, brandId, status, price, stock } = body;
    const { data: prod, error: prodErr } = await supabase
      .from("products")
      .insert({
        name,
        slug,
        scale,
        category_id: categoryId || null,
        brand_id: brandId || null,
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
      variant_name: "Standard Edition",
      status,
      price: Number(price),
      deposit_type: "PERCENT",
      deposit_value: 30,
      stock_quantity: Number(stock),
    });

    if (varErr) {
      return NextResponse.json({ error: varErr.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true, productId: prod.id });
  }

  if (body.action === "SAVE_PRODUCT_IMAGE") {
    const { productId, imageUrl } = body;
    await supabase
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_id", productId);
    const { error } = await supabase.from("product_images").insert({
      product_id: productId,
      image_url: imageUrl,
      is_primary: true,
      sort_order: 0,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "CREATE_VOUCHER") {
    const { code, title, discountType, discountValue, minOrder, applicableType } = body;
    const { error } = await supabase.from("vouchers").insert({
      code: String(code).toUpperCase().trim(),
      title,
      discount_type: discountType,
      discount_value: Number(discountValue),
      min_order_amount: Number(minOrder) || 0,
      applicable_type: applicableType || "ALL",
      expires_at: new Date(Date.now() + 60 * 86400 * 1000).toISOString(),
      is_active: true,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "REPLY_REVIEW") {
    const { error } = await supabase
      .from("reviews")
      .update({
        admin_reply: body.reply,
        admin_replied_at: new Date().toISOString(),
      })
      .eq("id", body.reviewId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "TOGGLE_REVIEW_STATUS") {
    const { error } = await supabase
      .from("reviews")
      .update({ status: body.status })
      .eq("id", body.reviewId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "CREATE_BANNER") {
    const { title, subtitle, imageUrl, linkUrl, position } = body;
    const { error } = await supabase.from("banners").insert({
      title,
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

  if (body.action === "TOGGLE_BANNER") {
    const { error } = await supabase
      .from("banners")
      .update({ is_active: body.isActive })
      .eq("id", body.bannerId);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
