import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateGroupDiscount, PricingVoucher } from "@/lib/pricing";

interface OrderRequestItem {
  variantId: string;
  quantity: number;
}

interface OrderRequestBody {
  items: OrderRequestItem[];
  shippingInfo: {
    fullName: string;
    phone: string;
    address: string;
    note?: string;
  };
  inStockPaymentMethod: "COD" | "VIETQR";
  voucherCode?: string | null;
}

function calcVariantDeposit(v: {
  price: number;
  deposit_type?: string | null;
  deposit_value?: number | null;
}) {
  if (v.deposit_type === "FIXED" && typeof v.deposit_value === "number") {
    return Math.min(v.price, Math.max(0, v.deposit_value));
  }
  const pct = typeof v.deposit_value === "number" && v.deposit_value > 0 ? v.deposit_value : 30;
  return Math.round((v.price * pct) / 100);
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return NextResponse.json(
        { error: "Bạn cần đăng nhập tài khoản AniMode để đặt hàng." },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_locked")
      .eq("id", user.id)
      .single();

    if (profile?.is_locked) {
      return NextResponse.json(
        { error: "Tài khoản của bạn đã bị khóa, không thể đặt hàng." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as OrderRequestBody;
    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Giỏ hàng trống." },
        { status: 400 }
      );
    }

    const fullName = String(body.shippingInfo?.fullName ?? "").trim();
    const phone = String(body.shippingInfo?.phone ?? "").trim();
    const address = String(body.shippingInfo?.address ?? "").trim();
    if (fullName.length < 2 || phone.length < 8 || address.length < 5) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Địa chỉ giao hàng hợp lệ." },
        { status: 400 }
      );
    }

    const aggregatedQty = new Map<string, number>();
    for (const reqItem of body.items) {
      if (
        !reqItem?.variantId ||
        !Number.isInteger(reqItem.quantity) ||
        reqItem.quantity <= 0 ||
        reqItem.quantity > 99
      ) {
        return NextResponse.json(
          { error: "Số lượng sản phẩm không hợp lệ (1-99)." },
          { status: 400 }
        );
      }
      aggregatedQty.set(
        reqItem.variantId,
        (aggregatedQty.get(reqItem.variantId) ?? 0) + reqItem.quantity
      );
    }

    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const variantIds = Array.from(aggregatedQty.keys());
    if (variantIds.some((id) => !UUID_REGEX.test(id))) {
      return NextResponse.json(
        { error: "Giỏ hàng chứa sản phẩm mẫu chưa được đồng bộ lên kho trực tuyến." },
        { status: 400 }
      );
    }

    const { data: dbVariants, error: varErr } = await supabase
      .from("product_variants")
      .select(
        "id, product_id, variant_name, status, price, deposit_type, deposit_value, stock_quantity, products ( name )"
      )
      .in("id", variantIds);

    if (varErr || !dbVariants || dbVariants.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy thông tin sản phẩm trong cơ sở dữ liệu." },
        { status: 400 }
      );
    }

    const variantMap = new Map(dbVariants.map((v) => [v.id, v]));

    const inStockLines: {
      variant: (typeof dbVariants)[number];
      quantity: number;
    }[] = [];
    const preOrderLines: {
      variant: (typeof dbVariants)[number];
      quantity: number;
    }[] = [];

    for (const [variantId, quantity] of aggregatedQty.entries()) {
      const v = variantMap.get(variantId);
      if (!v) {
        return NextResponse.json(
          { error: "Sản phẩm trong giỏ hàng không còn tồn tại hoặc không hợp lệ." },
          { status: 400 }
        );
      }
      if (v.status === "SOLD_OUT" || v.stock_quantity < quantity) {
        return NextResponse.json(
          { error: `Sản phẩm "${v.variant_name}" không đủ số lượng tồn/slot.` },
          { status: 400 }
        );
      }
      if (v.status === "PRE_ORDER") {
        preOrderLines.push({ variant: v, quantity });
      } else {
        inStockLines.push({ variant: v, quantity });
      }
    }

    let validVoucher: PricingVoucher | null = null;
    if (body.voucherCode && body.voucherCode.trim()) {
      const code = body.voucherCode.trim().toUpperCase();
      const { data: vData } = await supabase
        .from("vouchers")
        .select("code, discount_type, discount_value, min_order_amount, applicable_type, is_active, expires_at")
        .eq("code", code)
        .eq("is_active", true)
        .single();

      if (!vData || (vData.expires_at && new Date(vData.expires_at).getTime() <= Date.now())) {
        return NextResponse.json(
          { error: `Mã giảm giá "${code}" không tồn tại hoặc đã hết hạn.` },
          { status: 400 }
        );
      }

      validVoucher = {
        code: vData.code,
        discountType: vData.discount_type === "PERCENT" ? "PERCENT" : "FIXED",
        discountValue: Number(vData.discount_value),
        minOrder: Number(vData.min_order_amount ?? 0),
        applicableType:
          vData.applicable_type === "IN_STOCK" || vData.applicable_type === "PRE_ORDER"
            ? vData.applicable_type
            : "ALL",
      };
    }

    let voucherConsumed = false;
    const createdOrderIds: string[] = [];
    const decrementedStocks: { variantId: string; prevStock: number; prevStatus: string }[] = [];
    const createdOrders: {
      orderCode: string;
      orderType: "IN_STOCK" | "PRE_ORDER";
      payNow: number;
      totalAmount: number;
      discountAmount: number;
    }[] = [];

    const createGroupOrder = async (
      orderType: "IN_STOCK" | "PRE_ORDER",
      lines: typeof inStockLines,
      paymentMethod: "COD" | "VIETQR"
    ) => {
      if (lines.length === 0) return;

      const subtotal = lines.reduce(
        (sum, l) => sum + l.variant.price * l.quantity,
        0
      );

      let discountAmount = 0;
      if (validVoucher && !voucherConsumed) {
        discountAmount = calculateGroupDiscount(subtotal, orderType, validVoucher);
        if (discountAmount > 0) {
          voucherConsumed = true;
        }
      }

      const totalAmount = Math.max(0, subtotal - discountAmount);
      const rawDeposit =
        orderType === "PRE_ORDER"
          ? lines.reduce(
              (sum, l) => sum + calcVariantDeposit(l.variant) * l.quantity,
              0
            )
          : totalAmount;
      const depositAmount = Math.min(totalAmount, rawDeposit);
      const remainingAmount =
        orderType === "PRE_ORDER"
          ? Math.max(0, totalAmount - depositAmount)
          : totalAmount;

      const uniqueSuffix = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
      const prefix = orderType === "PRE_ORDER" ? "AM-PO" : "AM-IS";
      const orderCode = `${prefix}-${uniqueSuffix}`;

      const { data: insertedOrder, error: orderErr } = await supabase
        .from("orders")
        .insert({
          order_code: orderCode,
          user_id: user.id,
          order_type: orderType,
          customer_name: fullName,
          customer_phone: phone,
          customer_email: user.email ?? "",
          shipping_address: { address },
          subtotal,
          shipping_fee: 0,
          discount_amount: discountAmount,
          total_amount: totalAmount,
          deposit_amount: depositAmount,
          paid_amount: 0,
          remaining_amount: remainingAmount,
          status:
            paymentMethod === "COD" ? "PROCESSING" : "PENDING_PAYMENT",
          payment_method: paymentMethod,
          note: body.shippingInfo.note ?? null,
        })
        .select("id, order_code")
        .single();

      if (orderErr || !insertedOrder) {
        throw new Error(orderErr?.message ?? "Không thể tạo đơn hàng.");
      }
      createdOrderIds.push(insertedOrder.id);

      const itemsPayload = lines.map((l) => {
        const prodName =
          (Array.isArray(l.variant.products)
            ? l.variant.products[0]?.name
            : (l.variant.products as { name?: string } | null)?.name) ??
          "Mô hình AniMode";
        return {
          order_id: insertedOrder.id,
          product_id: l.variant.product_id,
          variant_id: l.variant.id,
          product_name_snapshot: prodName,
          variant_name_snapshot: l.variant.variant_name,
          unit_price: l.variant.price,
          deposit_unit_amount:
            orderType === "PRE_ORDER"
              ? calcVariantDeposit(l.variant)
              : l.variant.price,
          quantity: l.quantity,
        };
      });

      const { error: itemsErr } = await supabase
        .from("order_items")
        .insert(itemsPayload);

      if (itemsErr) {
        throw new Error(itemsErr.message);
      }

      for (const l of lines) {
        const newStock = Math.max(0, l.variant.stock_quantity - l.quantity);
        const { data: updatedVar, error: stockErr } = await supabase
          .from("product_variants")
          .update({
            stock_quantity: newStock,
            ...(newStock === 0 ? { status: "SOLD_OUT" } : {}),
          })
          .eq("id", l.variant.id)
          .gte("stock_quantity", l.quantity)
          .select("id");

        if (stockErr || !updatedVar || updatedVar.length === 0) {
          throw new Error(`Sản phẩm "${l.variant.variant_name}" vừa hết hàng/slot.`);
        }
        decrementedStocks.push({
          variantId: l.variant.id,
          prevStock: l.variant.stock_quantity,
          prevStatus: l.variant.status,
        });
      }

      createdOrders.push({
        orderCode: insertedOrder.order_code,
        orderType,
        payNow:
          orderType === "PRE_ORDER"
            ? depositAmount
            : paymentMethod === "VIETQR"
              ? totalAmount
              : 0,
        totalAmount,
        discountAmount,
      });
    };

    try {
      await createGroupOrder(
        "IN_STOCK",
        inStockLines,
        body.inStockPaymentMethod === "VIETQR" ? "VIETQR" : "COD"
      );
      await createGroupOrder("PRE_ORDER", preOrderLines, "VIETQR");
    } catch (groupErr) {
      for (const s of decrementedStocks) {
        await supabase
          .from("product_variants")
          .update({ stock_quantity: s.prevStock, status: s.prevStatus })
          .eq("id", s.variantId);
      }
      for (const oid of createdOrderIds) {
        await supabase.from("order_items").delete().eq("order_id", oid);
        await supabase.from("orders").delete().eq("id", oid);
      }
      throw groupErr;
    }

    return NextResponse.json({ ok: true, orders: createdOrders });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi tạo đơn hàng." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
    }

    const body = await request.json();
    if (body.action === "NOTIFY_REMAINING_PAYMENT") {
      const orderId = String(body.orderId ?? "");
      const { data: order, error: fetchErr } = await supabase
        .from("orders")
        .select("id, user_id, status, note, remaining_amount")
        .eq("id", orderId)
        .eq("user_id", user.id)
        .single();

      if (fetchErr || !order) {
        return NextResponse.json({ error: "Không tìm thấy đơn hàng." }, { status: 404 });
      }
      if (order.status !== "ARRIVED_NOTIFY" || order.remaining_amount <= 0) {
        return NextResponse.json(
          { error: "Đơn hàng không ở trạng thái chờ thanh toán phần còn lại." },
          { status: 400 }
        );
      }

      const timestamp = new Date().toLocaleString("vi-VN");
      const updatedNote = [
        order.note,
        `[Khách báo đã chuyển khoản 70% (${order.remaining_amount.toLocaleString("vi-VN")}đ) lúc ${timestamp}]`,
      ]
        .filter(Boolean)
        .join(" | ");

      const { error: updErr } = await supabase
        .from("orders")
        .update({ note: updatedNote, updated_at: new Date().toISOString() })
        .eq("id", order.id)
        .eq("user_id", user.id);

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === "CANCEL_OWN_ORDER") {
      const orderId = String(body.orderId ?? "");
      const { data: order, error: fetchErr } = await supabase
        .from("orders")
        .select("id, user_id, order_type, status")
        .eq("id", orderId)
        .eq("user_id", user.id)
        .single();

      if (fetchErr || !order) {
        return NextResponse.json({ error: "Không tìm thấy đơn hàng." }, { status: 404 });
      }
      if (order.status !== "PENDING_PAYMENT") {
        return NextResponse.json(
          { error: "Chỉ có thể tự hủy đơn hàng đang chờ thanh toán." },
          { status: 400 }
        );
      }

      const { error: cancelErr } = await supabase
        .from("orders")
        .update({ status: "CANCELLED", updated_at: new Date().toISOString() })
        .eq("id", order.id)
        .eq("user_id", user.id);

      if (cancelErr) {
        return NextResponse.json({ error: cancelErr.message }, { status: 400 });
      }

      const { data: orderItems } = await supabase
        .from("order_items")
        .select("variant_id, quantity")
        .eq("order_id", order.id);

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
                ? { status: order.order_type === "PRE_ORDER" ? "PRE_ORDER" : "IN_STOCK" }
                : {}),
            })
            .eq("id", vRow.id);
        }
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Thao tác không hợp lệ." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi xử lý đơn hàng." },
      { status: 500 }
    );
  }
}
