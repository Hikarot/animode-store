import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { parseVnpayTxnRef, verifyVnpaySignature } from "@/lib/vnpay";
import { settleOrdersFromVnpay } from "@/lib/vnpaySettlement";

export async function GET(request: NextRequest) {
  try {
    const { valid, params } = verifyVnpaySignature(request.nextUrl.searchParams);
    if (!valid) {
      return NextResponse.json({ RspCode: "97", Message: "Invalid Signature" });
    }

    const txnRef = params.vnp_TxnRef ?? "";
    const { orderCodes, phase } = parseVnpayTxnRef(txnRef);
    const responseCode = params.vnp_ResponseCode ?? "99";
    const transactionStatus = params.vnp_TransactionStatus ?? "99";
    const amountVnd = Math.round(Number(params.vnp_Amount ?? 0) / 100);
    const transactionNo = params.vnp_TransactionNo ?? "";
    const bankCode = params.vnp_BankCode ?? "";

    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    if (!serviceKey || !supabaseUrl) {
      return NextResponse.json({ RspCode: "00", Message: "Acknowledged (Handled by Return URL)" });
    }

    if (responseCode !== "00" || transactionStatus !== "00") {
      return NextResponse.json({ RspCode: "00", Message: "Confirm Failed Transaction" });
    }

    const adminClient = createSupabaseAdmin(supabaseUrl, serviceKey);
    const settled = await settleOrdersFromVnpay(adminClient, {
      orderCodes,
      phase,
      amountVnd,
      transactionNo,
      bankCode,
    });

    if (!settled.ok) {
      if (settled.reason === "NOT_FOUND") {
        return NextResponse.json({ RspCode: "01", Message: "Order not found" });
      }
      if (settled.reason === "AMOUNT_MISMATCH") {
        return NextResponse.json({ RspCode: "04", Message: "Invalid amount" });
      }
      return NextResponse.json({ RspCode: "99", Message: "Update failed" });
    }

    if (settled.reason === "ALREADY_PAID") {
      return NextResponse.json({ RspCode: "02", Message: "Order already confirmed" });
    }

    return NextResponse.json({ RspCode: "00", Message: "Confirm Success" });
  } catch {
    return NextResponse.json({ RspCode: "99", Message: "Unknown error" });
  }
}
