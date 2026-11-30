import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

    const body = (await request.json()) as OrderRequestBody;
    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Giỏ hàng trống." },
        { status: 400 }
      );
    }

    const variantIds = body.items.map((i) => i.variantId);
    const { data: dbVariants, error: varErr } = await supabase
      .from("product_variants")
      .select("id, product_id, variant_name, status, price, deposit_value, stock_quantity, products ( name )")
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

    for (const reqItem of body.items) {
      const v = variantMap.get(reqItem.variantId);
      if (!v) continue;
      if (v.status === "SOLD_OUT" || v.stock_quantity < reqItem.quantity) {
        return NextResponse.json(
          { error: `Sản phẩm "${v.variant_name}" không đủ số lượng tồn/slot.` },
          { status: 400 }
        );
      }
      if (v.status === "PRE_ORDER") {
        preOrderLines.push({ variant: v, quantity: reqItem.quantity });
      } else {
        inStockLines.push({ variant: v, quantity: reqItem.quantity });
      }
    }

    const createdOrders: {
      orderCode: string;
      orderType: "IN_STOCK" | "PRE_ORDER";
      payNow: number;
      totalAmount: number;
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
      const depositAmount =
        orderType === "PRE_ORDER"
          ? lines.reduce(
              (sum, l) =>
                sum + Math.round(l.variant.price * 0.3) * l.quantity,
              0
            )
          : subtotal;

      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const prefix = orderType === "PRE_ORDER" ? "AM-PO" : "AM-IS";
      const orderCode = `${prefix}-${randomSuffix}`;

      const { data: insertedOrder, error: orderErr } = await supabase
        .from("orders")
        .insert({
          order_code: orderCode,
          user_id: user.id,
          order_type: orderType,
          customer_name: body.shippingInfo.fullName,
          customer_phone: body.shippingInfo.phone,
          customer_email: user.email ?? "",
          shipping_address: { address: body.shippingInfo.address },
          subtotal,
          shipping_fee: 0,
          discount_amount: 0,
          total_amount: subtotal,
          deposit_amount: depositAmount,
          paid_amount: 0,
          remaining_amount:
            orderType === "PRE_ORDER" ? subtotal - depositAmount : subtotal,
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
              ? Math.round(l.variant.price * 0.3)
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

      createdOrders.push({
        orderCode: insertedOrder.order_code,
        orderType,
        payNow:
          orderType === "PRE_ORDER"
            ? depositAmount
            : paymentMethod === "VIETQR"
              ? subtotal
              : 0,
        totalAmount: subtotal,
      });
    };

    await createGroupOrder(
      "IN_STOCK",
      inStockLines,
      body.inStockPaymentMethod
    );
    await createGroupOrder("PRE_ORDER", preOrderLines, "VIETQR");

    return NextResponse.json({ ok: true, orders: createdOrders });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi tạo đơn hàng." },
      { status: 500 }
    );
  }
}
