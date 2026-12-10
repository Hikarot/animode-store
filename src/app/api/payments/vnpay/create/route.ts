import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildVnpayPaymentUrl } from "@/lib/vnpay";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bạn cần đăng nhập để thanh toán qua VNPay Sandbox." },
        { status: 401 }
      );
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

    if (profile?.role === "ADMIN") {
      return NextResponse.json(
        { error: "Tài khoản Admin không được phép thanh toán đơn hàng." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const orderCodes = Array.isArray(body.orderCodes)
      ? body.orderCodes.map((c: unknown) => String(c).trim()).filter(Boolean)
      : [];
    const phase = body.phase === "REMAINING_70" ? "REMAINING_70" : "DEPOSIT_OR_FULL";

    if (orderCodes.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy mã đơn hàng cần thanh toán." },
        { status: 400 }
      );
    }

    const { data: orders, error: ordErr } = await supabase
      .from("orders")
      .select(
        "id, order_code, order_type, total_amount, deposit_amount, paid_amount, remaining_amount, status"
      )
      .eq("user_id", user.id)
      .in("order_code", orderCodes);

    if (ordErr || !orders || orders.length === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng hợp lệ thuộc tài khoản của bạn." },
        { status: 404 }
      );
    }

    const payableOrders = orders.filter((o) => {
      if (phase === "REMAINING_70") {
        return (
          o.order_type === "PRE_ORDER" &&
          (o.status === "DEPOSIT_PAID" || o.status === "ARRIVED_NOTIFY") &&
          (o.remaining_amount ?? 0) > 0
        );
      }
      return o.status === "PENDING_PAYMENT";
    });

    if (payableOrders.length === 0) {
      return NextResponse.json(
        { error: "Đơn hàng này đã được thanh toán hoặc không ở trạng thái chờ thanh toán." },
        { status: 400 }
      );
    }

    const amountVnd = payableOrders.reduce((sum, o) => {
      if (phase === "REMAINING_70") {
        return sum + Math.max(0, o.remaining_amount ?? o.total_amount - (o.paid_amount ?? 0));
      }
      return (
        sum +
        (o.order_type === "PRE_ORDER"
          ? Math.min(o.total_amount, o.deposit_amount ?? 0)
          : o.total_amount)
      );
    }, 0);

    if (amountVnd < 5000) {
      return NextResponse.json(
        { error: "Số tiền thanh toán tối thiểu qua VNPay Sandbox là 5.000đ." },
        { status: 400 }
      );
    }

    const phaseFlag = phase === "REMAINING_70" ? "R" : "D";
    const txnRef = `${payableOrders.map((o) => o.order_code).join(".")}__${phaseFlag}__${Date.now()
      .toString()
      .slice(-6)}`;

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
      request.nextUrl.origin;

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddr = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

    const result = buildVnpayPaymentUrl({
      amountVnd,
      txnRef,
      orderInfo: `Thanh toan ${phase === "REMAINING_70" ? "70% con lai" : "don hang"} ${payableOrders
        .map((o) => o.order_code)
        .join(" ")}`,
      ipAddr,
      returnUrl: `${origin}/api/payments/vnpay/return`,
    });

    if (!result.configured || !result.url) {
      return NextResponse.json(
        {
          error: result.error,
          missingConfig: true,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      paymentUrl: result.url,
      amountVnd,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi khởi tạo thanh toán VNPay." },
      { status: 500 }
    );
  }
}
