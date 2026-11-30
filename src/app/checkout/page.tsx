"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  QrCode,
  CheckCircle2,
  Lock,
  ShieldAlert,
  Truck,
  Loader2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calcDeposit30, formatVND } from "@/data/mockProducts";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";

interface CreatedOrderInfo {
  orderCode: string;
  orderType: "IN_STOCK" | "PRE_ORDER";
  payNow: number;
  totalAmount: number;
}

export default function CheckoutPage() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlist,
    isLoggedIn,
    userEmail,
    appliedVoucherCode,
  } = useStore();

  const [fullName, setFullName] = useState("Nguyễn Minh Khôi");
  const [phone, setPhone] = useState("0909 123 456");
  const [address, setAddress] = useState("123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh");
  const [inStockPayment, setInStockPayment] = useState<"COD" | "VIETQR">("COD");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrders, setCreatedOrders] = useState<CreatedOrderInfo[] | null>(
    null
  );

  const inStockItems = cart.filter((i) => i.variant.status === "IN_STOCK");
  const preOrderItems = cart.filter((i) => i.variant.status === "PRE_ORDER");
  const inStockTotal = inStockItems.reduce(
    (s, i) => s + i.variant.price * i.quantity,
    0
  );
  const preOrderDeposit = preOrderItems.reduce(
    (s, i) => s + calcDeposit30(i.variant.price) * i.quantity,
    0
  );
  const payToday = inStockTotal + preOrderDeposit;

  const handlePlaceOrder = async () => {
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
          shippingInfo: { fullName, phone, address },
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

        {!isLoggedIn ? (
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
              <div className="mx-auto max-w-xs rounded-2xl border border-cyan-500/30 bg-[#090B10] p-5">
                <QrCode className="mx-auto h-32 w-32 text-cyan-400" />
                <p className="mt-3 text-xs text-slate-300">
                  Quét mã VietQR để thanh toán{" "}
                  <strong className="text-cyan-400 tabular-nums">
                    {formatVND(totalQrToPay)}
                  </strong>
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Nội dung CK: {createdOrders.map((o) => o.orderCode).join(" ")}
                </p>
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
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Họ và tên"
                    className="rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white"
                  />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Số điện thoại"
                    className="rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white"
                  />
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Địa chỉ chi tiết"
                    className="sm:col-span-2 rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white"
                  />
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
                      Cho đơn Hàng có sẵn ({formatVND(inStockTotal)}):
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
                      Cho đơn Pre-order — Cọc 30% ({formatVND(preOrderDeposit)}):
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

                <div className="border-t border-white/10 pt-3 flex items-baseline justify-between">
                  <span className="text-sm font-bold text-white">
                    Tổng thanh toán / cọc
                  </span>
                  <span className="font-display text-2xl font-bold text-cyan-400 tabular-nums">
                    {formatVND(payToday)}
                  </span>
                </div>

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
