export interface PricingVoucher {
  code: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrder: number;
  applicableType: "ALL" | "IN_STOCK" | "PRE_ORDER";
}

export function calculateGroupDiscount(
  subtotal: number,
  orderType: "IN_STOCK" | "PRE_ORDER",
  voucher: PricingVoucher | null | undefined
): number {
  if (!voucher || subtotal <= 0) return 0;
  if (voucher.applicableType !== "ALL" && voucher.applicableType !== orderType) {
    return 0;
  }
  if (subtotal < voucher.minOrder) {
    return 0;
  }
  const raw =
    voucher.discountType === "FIXED"
      ? voucher.discountValue
      : Math.min(350000, Math.round((subtotal * voucher.discountValue) / 100));
  return Math.max(0, Math.min(subtotal, raw));
}

export function calculateCartPricing(params: {
  inStockTotal: number;
  preOrderFullTotal: number;
  preOrderDepositTotal: number;
  voucher: PricingVoucher | null | undefined;
}) {
  const { inStockTotal, preOrderFullTotal, preOrderDepositTotal, voucher } = params;

  let inStockDiscount = 0;
  let preOrderDiscount = 0;
  let voucherError: string | null = null;

  if (voucher) {
    inStockDiscount = calculateGroupDiscount(inStockTotal, "IN_STOCK", voucher);
    // Apply voucher to only one order group (prefer IN_STOCK if both qualify, matching API single-use logic)
    if (inStockDiscount === 0) {
      preOrderDiscount = calculateGroupDiscount(preOrderFullTotal, "PRE_ORDER", voucher);
    }

    if (inStockDiscount === 0 && preOrderDiscount === 0) {
      if (voucher.applicableType === "IN_STOCK" && inStockTotal === 0) {
        voucherError = `Mã ${voucher.code} chỉ áp dụng cho sản phẩm Có sẵn.`;
      } else if (voucher.applicableType === "PRE_ORDER" && preOrderFullTotal === 0) {
        voucherError = `Mã ${voucher.code} chỉ áp dụng cho sản phẩm Pre-order.`;
      } else {
        voucherError = `Đơn hàng chưa đạt mức tối thiểu ${voucher.minOrder.toLocaleString("vi-VN")}đ để dùng mã ${voucher.code}.`;
      }
    }
  }

  const inStockAfterDiscount = Math.max(0, inStockTotal - inStockDiscount);
  const preOrderAfterDiscount = Math.max(0, preOrderFullTotal - preOrderDiscount);
  const preOrderDepositDue = Math.min(preOrderDepositTotal, preOrderAfterDiscount);
  const preOrderRemaining = Math.max(0, preOrderAfterDiscount - preOrderDepositDue);

  return {
    inStockDiscount,
    preOrderDiscount,
    totalDiscount: inStockDiscount + preOrderDiscount,
    inStockAfterDiscount,
    preOrderAfterDiscount,
    preOrderDepositDue,
    preOrderRemaining,
    payToday: inStockAfterDiscount + preOrderDepositDue,
    voucherError,
  };
}
