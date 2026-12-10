"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  QrCode,
  CheckCircle2,
  Lock,
  ShieldAlert,
  Truck,
  Loader2,
  CreditCard,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calcDeposit30, formatVND } from "@/data/mockProducts";
import { calculateCartPricing } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/client";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";

interface CreatedOrderInfo {
  orderCode: string;
  orderType: "IN_STOCK" | "PRE_ORDER";
  payNow: number;
  totalAmount: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlist,
    isLoggedIn,
    userId,
    userEmail,
    userRole,
    vouchers,
    appliedVoucherCode,
  } = useStore();

  useEffect(() => {
    if (userRole === "ADMIN") {
      router.replace("/admin");
    }
  }, [userRole, router]);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [inStockPayment, setInStockPayment] = useState<"COD" | "VIETQR">("COD");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrders, setCreatedOrders] = useState<CreatedOrderInfo[] | null>(
    null
  );
  const [vnpayLoading, setVnpayLoading] = useState(false);
  const [vnpayError, setVnpayError] = useState<string | null>(null);

  const handlePayWithVnpay = async () => {
    if (!createdOrders || createdOrders.length === 0 || vnpayLoading) return;
    setVnpayLoading(true);
    setVnpayError(null);
    try {
      const payableCodes = createdOrders
        .filter((o) => o.payNow > 0)
        .map((o) => o.orderCode);
      const res = await fetch("/api/payments/vnpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCodes: payableCodes,
          phase: "DEPOSIT_OR_FULL",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.paymentUrl) {
        setVnpayError(json.error ?? "Không thể tạo liên kết VNPay Sandbox.");
        return;
      }
      window.location.href = json.paymentUrl;
    } catch {
      setVnpayError("Lỗi kết nối tới cổng thanh toán VNPay Sandbox.");
    } finally {
      setVnpayLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("full_name, phone, default_address")
      .eq("id", userId)
      .single()
      .then(({ data }) => {
        if (data?.full_name) setFullName((prev) => prev || data.full_name);
        if (data?.phone) setPhone((prev) => prev || data.phone);
        const defAddr = (data?.default_address as { address?: string } | null)?.address;
        if (defAddr) setAddress((prev) => prev || defAddr);
      });
  }, [userId]);

  const inStockItems = cart.filter((i) => i.variant.status === "IN_STOCK");
  const preOrderItems = cart.filter((i) => i.variant.status === "PRE_ORDER");
  const inStockTotal = inStockItems.reduce(
    (s, i) => s + i.variant.price * i.quantity,
    0
  );
  const preOrderFullTotal = preOrderItems.reduce(
    (s, i) => s + i.variant.price * i.quantity,
    0
  );
  const preOrderDeposit = preOrderItems.reduce(
    (s, i) => s + calcDeposit30(i.variant.price) * i.quantity,
    0
  );
  const activeVoucher = vouchers.find((v) => v.code === appliedVoucherCode);
  const pricing = calculateCartPricing({
    inStockTotal,
    preOrderFullTotal,
    preOrderDepositTotal: preOrderDeposit,
    voucher: activeVoucher,
  });
  const payToday = pricing.payToday;

  const handlePlaceOrder = async () => {
    const cleanPhone = phone.replace(/[\s.-]/g, "");
    if (
      fullName.trim().length < 2 ||
      !/^(0|\+84)\d{8,10}$/.test(cleanPhone) ||
      address.trim().length < 5
    ) {
      setErrorMsg("Vui lòng nhập Họ tên, Số điện thoại Việt Nam hợp lệ (vd: 0909123456) và Địa chỉ chi tiết.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((c) => ({
            variantId: c.variant.id,
            quantity: c.quantity,
          })),
          shippingInfo: { fullName, phone: cleanPhone, address, note: note.trim() || undefined },
          inStockPaymentMethod: inStockPayment,
          voucherCode: appliedVoucherCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Không thể đặt hàng.");
      }
      setCreatedOrders(data.orders);
      clearCart();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Lỗi kết nối.");
    } finally {
      setSubmitting(false);
    }
  };

  const totalQrToPay =
    createdOrders?.reduce((sum, o) => sum + o.payNow, 0) ?? 0;

  return (
    <div className="min-h-screen bg-[#090B10]">
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Thanh Toán Đơn Hàng
        </h1>

        {userRole === "ADMIN" ? (
          <div className="mt-8 rounded-2xl border border-amber-400/30 bg-[#121620] p-8 text-center space-y-3">
            <Lock className="mx-auto h-10 w-10 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Tài khoản Admin không thể đặt mua hàng
            </h2>
            <p className="text-xs text-slate-400">
              Vui lòng sử dụng tài khoản Khách hàng (Customer) để kiểm tra quy trình đặt hàng.
            </p>
            <Link
              href="/admin"
              className="mt-2 inline-flex rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Về Trang Quản Trị (/admin) →
            </Link>
          </div>
        ) : !isLoggedIn ? (
          <div className="mt-8 rounded-2xl border border-amber-400/30 bg-[#121620] p-8 text-center">
            <Lock className="mx-auto h-10 w-10 text-amber-400" />
            <h2 className="mt-3 font-display text-lg font-bold text-white">
              Yêu cầu đăng nhập tài khoản AniMode
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              AniMode chỉ nhận đơn từ thành viên đã đăng ký để bảo vệ quyền lợi & theo dõi công nợ cọc 30%.
            </p>
            <Link
              href="/auth/login"
              className="mt-5 inline-flex rounded-xl bg-cyan-400 px-6 py-3 text-xs font-bold text-slate-950"
            >
              Đăng nhập / Đăng ký ngay
            </Link>
          </div>
        ) : createdOrders ? (
          <div className="mt-8 rounded-3xl border border-emerald-500/30 bg-[#121620] p-8 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="font-display text-2xl font-bold text-white">
              Tạo Đơn Thành Công Trên Hệ Thống!
            </h2>
            <div className="flex flex-wrap justify-center gap-2 text-xs">
              {createdOrders.map((o) => (
                <span
                  key={o.orderCode}
                  className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-bold text-cyan-300"
                >
                  {o.orderCode} (
                  {o.orderType === "PRE_ORDER" ? "Pre-order 30%" : "Có sẵn"})
                </span>
              ))}
            </div>

            {totalQrToPay > 0 && (
              <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-cyan-500/30 bg-[#090B10] p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://img.vietqr.io/image/MB-0909123456-compact2.png?amount=${totalQrToPay}&addInfo=${encodeURIComponent(
                    createdOrders.map((o) => o.orderCode).join(" ")
                  )}`}
                  alt="Mã VietQR thanh toán đơn hàng AniMode"
                  className="mx-auto h-44 w-44 rounded-xl bg-white p-1.5"
                />
                <div>
                  <p className="text-xs text-slate-300">
                    Quét mã VietQR hoặc thanh toán tự động{" "}
                    <strong className="text-cyan-400 tabular-nums">
                      {formatVND(totalQrToPay)}
                    </strong>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Nội dung CK: {createdOrders.map((o) => o.orderCode).join(" ")}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2.5">
                  <button
                    type="button"
                    disabled={vnpayLoading}
                    onClick={handlePayWithVnpay}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 py-3 text-xs font-bold uppercase tracking-wide text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.35)] transition hover:brightness-110 disabled:opacity-50"
                  >
                    {vnpayLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                    <span>
                      {vnpayLoading
                        ? "Đang chuyển sang VNPay Sandbox..."
                        : "Thanh toán qua VNPay Sandbox (Tự động duyệt)"}
                    </span>
                  </button>

                  {vnpayError && (
                    <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-2.5 text-left text-[11px] text-rose-300">
                      {vnpayError}
                    </p>
                  )}

                  <div className="rounded-xl border border-white/10 bg-[#121620] p-3 text-left text-[11px] text-slate-400">
                    <p className="font-semibold text-cyan-300">
                      Thẻ Test VNPay Sandbox:
                    </p>
                    <p className="mt-1">
                      Ngân hàng: <strong className="text-white">NCB</strong> • Số thẻ:{" "}
                      <strong className="text-white">9704198526191432198</strong>
                    </p>
                    <p>
                      Tên chủ thẻ: <strong className="text-white">NGUYEN VAN A</strong> • Ngày PH:{" "}
                      <strong className="text-white">07/15</strong> • OTP:{" "}
                      <strong className="text-white">123456</strong>
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-2">
              <Link
                href="/account"
                className="inline-flex rounded-xl bg-cyan-400 px-6 py-3 text-xs font-bold text-slate-950"
              >
                Theo dõi đơn trong Tài khoản →
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#121620] p-10 text-center">
            <p className="text-sm text-slate-400">
              Giỏ hàng của bạn đang trống. Hãy chọn mô hình trước khi thanh toán.
            </p>
            <Link
              href="/products"
              className="mt-4 inline-flex rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Xem danh mục mô hình
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Shipping & Payment */}
            <div className="space-y-6 lg:col-span-7">
              {errorMsg && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-300">
                  {errorMsg}
                </div>
              )}

              <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-white">
                    1. Thông tin nhận hàng
                  </h2>
                  <span className="text-xs text-cyan-400">{userEmail}</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="checkout-fullname" className="mb-1 block text-[11px] text-slate-400">
                      Họ và tên *
                    </label>
                    <input
                      id="checkout-fullname"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Họ và tên người nhận"
                      className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="mb-1 block text-[11px] text-slate-400">
                      Số điện thoại *
                    </label>
                    <input
                      id="checkout-phone"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0909123456"
                      className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-address" className="mb-1 block text-[11px] text-slate-400">
                      Địa chỉ nhận hàng *
                    </label>
                    <input
                      id="checkout-address"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP"
                      className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-note" className="mb-1 block text-[11px] text-slate-400">
                      Ghi chú giao hàng (tuỳ chọn)
                    </label>
                    <input
                      id="checkout-note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Giao giờ hành chính, bọc kỹ chống sốc..."
                      className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-4">
                <h2 className="font-display text-base font-bold text-white">
                  2. Phương thức thanh toán
                </h2>

                {inStockItems.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                      <Truck className="h-3.5 w-3.5" />
                      Cho đơn Hàng có sẵn ({formatVND(pricing.inStockAfterDiscount)}):
                    </p>
                    <div className="flex gap-3 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={inStockPayment === "COD"}
                          onChange={() => setInStockPayment("COD")}
                        />
                        <span>COD (Thanh toán khi nhận)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          checked={inStockPayment === "VIETQR"}
                          onChange={() => setInStockPayment("VIETQR")}
                        />
                        <span>VietQR (Chuyển khoản ngay)</span>
                      </label>
                    </div>
                  </div>
                )}

                {preOrderItems.length > 0 && (
                  <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-xs">
                    <p className="font-bold text-amber-300">
                      Cho đơn Pre-order — Cọc 30% ({formatVND(pricing.preOrderDepositDue)}):
                    </p>
                    <p className="mt-1 text-slate-300">
                      Bắt buộc thanh toán qua <strong>VietQR tự động</strong> để hệ thống xác nhận giữ slot chính hãng.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-4">
                <h2 className="font-display text-base font-bold text-white">
                  Tóm tắt đơn hàng
                </h2>

                {inStockItems.length > 0 && preOrderItems.length > 0 && (
                  <div className="flex items-start gap-2 rounded-xl bg-cyan-500/10 p-3 text-[11px] text-cyan-200">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span>Sẽ tách thành 2 mã đơn riêng (Có sẵn & Pre-order).</span>
                  </div>
                )}

                <div className="space-y-2 text-xs">
                  {cart.map((c) => (
                    <div
                      key={c.variant.id}
                      className="flex justify-between gap-2 text-slate-300"
                    >
                      <span className="truncate">
                        {c.quantity}× {c.product.name}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums">
                        {formatVND(
                          (c.variant.status === "PRE_ORDER"
                            ? calcDeposit30(c.variant.price)
                            : c.variant.price) * c.quantity
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
                  {pricing.totalDiscount > 0 && activeVoucher && (
                    <div className="flex justify-between text-emerald-400 tabular-nums">
                      <span>Giảm giá ({activeVoucher.code})</span>
                      <span>-{formatVND(pricing.totalDiscount)}</span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold text-white">
                      Tổng thanh toán / cọc
                    </span>
                    <span className="font-display text-2xl font-bold text-cyan-400 tabular-nums">
                      {formatVND(payToday)}
                    </span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePlaceOrder}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.4)] hover:bg-cyan-300 disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Xác nhận Đặt hàng"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
      />
    </div>
  );
}
