import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  parseVnpayTxnRef,
  verifyVnpaySignature,
  VNPAY_RESPONSE_MESSAGES,
} from "@/lib/vnpay";
import { settleOrdersFromVnpay } from "@/lib/vnpaySettlement";

export async function GET(request: NextRequest) {
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || request.nextUrl.origin;
  const searchParams = request.nextUrl.searchParams;
  const { valid, params } = verifyVnpaySignature(searchParams);

  const txnRef = params.vnp_TxnRef ?? "";
  const { orderCodes, phase } = parseVnpayTxnRef(txnRef);
  const responseCode = params.vnp_ResponseCode ?? "99";
  const transactionStatus = params.vnp_TransactionStatus ?? "99";
  const amountVnd = Math.round(Number(params.vnp_Amount ?? 0) / 100);
  const transactionNo = params.vnp_TransactionNo ?? "";
  const bankCode = params.vnp_BankCode ?? "";

  if (!valid) {
    return NextResponse.redirect(
      `${origin}/account?vnpay=failed&reason=${encodeURIComponent(
        "Chữ ký bảo mật VNPay không hợp lệ."
      )}`
    );
  }

  if (responseCode !== "00" || transactionStatus !== "00") {
    const reason =
      VNPAY_RESPONSE_MESSAGES[responseCode] ??
      `Giao dịch không thành công (Mã lỗi: ${responseCode}).`;
    return NextResponse.redirect(
      `${origin}/account?vnpay=failed&code=${encodeURIComponent(
        responseCode
      )}&reason=${encodeURIComponent(reason)}&orders=${encodeURIComponent(
        orderCodes.join(",")
      )}`
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const settled = await settleOrdersFromVnpay(supabase, {
    orderCodes,
    phase,
    amountVnd,
    transactionNo,
    bankCode,
    userIdFilter: user?.id,
  });

  if (!settled.ok) {
    return NextResponse.redirect(
      `${origin}/account?vnpay=failed&reason=${encodeURIComponent(
        settled.reason === "AMOUNT_MISMATCH"
          ? "Số tiền thanh toán không khớp với giá trị đơn hàng."
          : settled.errorDetail
            ? `Không thể cập nhật đơn hàng: ${settled.errorDetail}`
            : "Không thể cập nhật trạng thái đơn hàng sau thanh toán."
      )}`
    );
  }

  return NextResponse.redirect(
    `${origin}/account?vnpay=success&orders=${encodeURIComponent(
      settled.updatedCodes.join(",")
    )}&txn=${encodeURIComponent(transactionNo)}`
  );
}
