import type { SupabaseClient } from "@supabase/supabase-js";

export interface SettleOrdersResult {
  ok: boolean;
  reason?: "NOT_FOUND" | "AMOUNT_MISMATCH" | "ALREADY_PAID" | "DB_ERROR";
  errorDetail?: string;
  updatedCodes: string[];
}

/**
 * Idempotently settles AniMode orders after VNPay Sandbox verifies a successful payment.
 */
export async function settleOrdersFromVnpay(
  supabase: SupabaseClient,
  input: {
    orderCodes: string[];
    phase: "DEPOSIT_OR_FULL" | "REMAINING_70";
    amountVnd: number;
    transactionNo: string;
    bankCode?: string;
    userIdFilter?: string;
  }
): Promise<SettleOrdersResult> {
  if (input.orderCodes.length === 0) {
    return { ok: false, reason: "NOT_FOUND", updatedCodes: [] };
  }

  let query = supabase
    .from("orders")
    .select(
      "id, order_code, order_type, total_amount, deposit_amount, paid_amount, remaining_amount, status, note"
    )
    .in("order_code", input.orderCodes);

  if (input.userIdFilter) {
    query = query.eq("user_id", input.userIdFilter);
  }

  const { data: orders, error } = await query;
  if (error || !orders || orders.length === 0) {
    return { ok: false, reason: "NOT_FOUND", updatedCodes: [] };
  }

  const targetOrders = orders.filter((o) => {
    if (input.phase === "REMAINING_70") {
      return (
        o.order_type === "PRE_ORDER" &&
        (o.status === "DEPOSIT_PAID" || o.status === "ARRIVED_NOTIFY") &&
        (o.remaining_amount ?? 0) > 0
      );
    }
    return o.status === "PENDING_PAYMENT";
  });

  if (targetOrders.length === 0) {
    return {
      ok: true,
      reason: "ALREADY_PAID",
      updatedCodes: orders.map((o) => o.order_code),
    };
  }

  const expectedAmount = targetOrders.reduce((sum, o) => {
    if (input.phase === "REMAINING_70") {
      return sum + Math.max(0, o.remaining_amount ?? o.total_amount - (o.paid_amount ?? 0));
    }
    return (
      sum +
      (o.order_type === "PRE_ORDER"
        ? Math.min(o.total_amount, o.deposit_amount ?? 0)
        : o.total_amount)
    );
  }, 0);

  if (Math.abs(expectedAmount - input.amountVnd) > 100) {
    return { ok: false, reason: "AMOUNT_MISMATCH", updatedCodes: [] };
  }

  const vnpTag = `[VNPay Sandbox #${input.transactionNo}${input.bankCode ? ` - ${input.bankCode}` : ""}]`;
  const updatedCodes: string[] = [];

  for (const o of targetOrders) {
    const { data: rpcOk, error: upErr } = await supabase.rpc(
      "settle_order_from_vnpay",
      {
        p_order_id: o.id,
        p_phase: input.phase,
        p_vnp_tag: vnpTag,
      }
    );

    if (upErr || !rpcOk) {
      return {
        ok: false,
        reason: "DB_ERROR",
        errorDetail: upErr?.message ?? "RPC returned false",
        updatedCodes,
      };
    }

    updatedCodes.push(o.order_code);
  }

  return { ok: true, updatedCodes };
}
