"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Plus,
  Minus,
  Ticket,
  ArrowRight,
  PackageCheck,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calcDeposit30, formatVND } from "@/data/mockProducts";
import { calculateCartPricing } from "@/lib/pricing";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { FigureVisual } from "@/components/FigureVisual";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    wishlist,
    vouchers,
    appliedVoucherCode,
    setAppliedVoucherCode,
    userRole,
  } = useStore();

  useEffect(() => {
    if (userRole === "ADMIN") {
      router.replace("/admin");
    }
  }, [userRole, router]);

  const [voucherInput, setVoucherInput] = useState(appliedVoucherCode ?? "");
  const [voucherFeedback, setVoucherFeedback] = useState<string | null>(null);

  const inStockItems = cart.filter((i) => i.variant.status === "IN_STOCK");
  const preOrderItems = cart.filter((i) => i.variant.status === "PRE_ORDER");
  const soldOutItems = cart.filter((i) => i.variant.status === "SOLD_OUT");

  const inStockTotal = inStockItems.reduce(
    (sum, i) => sum + i.variant.price * i.quantity,
    0
  );
  const preOrderFullTotal = preOrderItems.reduce(
    (sum, i) => sum + i.variant.price * i.quantity,
    0
  );
  const preOrderDepositTotal = preOrderItems.reduce(
    (sum, i) => sum + calcDeposit30(i.variant.price) * i.quantity,
    0
  );

  const activeVoucher = vouchers.find(
    (v) => v.code === appliedVoucherCode
  );
  const pricing = calculateCartPricing({
    inStockTotal,
    preOrderFullTotal,
    preOrderDepositTotal,
    voucher: activeVoucher,
  });
  const discountAmount = pricing.totalDiscount;
  const payToday = pricing.payToday;

  return (
    <div className="min-h-screen bg-[#090B10]">
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Giỏ Hàng Của Bạn
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Kiểm tra lại danh sách mô hình và áp dụng Voucher trước khi thanh toán
        </p>

        {userRole === "ADMIN" ? (
          <div className="mt-8 rounded-2xl border border-amber-400/30 bg-[#121620] p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-amber-300">
              Tài khoản Quản trị viên (Admin) chỉ dùng để quản lý hệ thống, không thể đặt mua hàng.
            </p>
            <Link
              href="/admin"
              className="inline-flex rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Về Trang Quản Trị (/admin) →
            </Link>
          </div>
        ) : cart.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#121620] p-12 text-center">
            <p className="text-slate-400">Giỏ hàng của bạn đang trống.</p>
            <Link
              href="/products"
              className="mt-4 inline-flex rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Khám phá mô hình ngay
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Cart Groups */}
            <div className="space-y-6 lg:col-span-8">
              {soldOutItems.length > 0 && (
                <div className="space-y-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
                  <p className="font-bold text-rose-300">
                    Sản phẩm đã hết hàng / hết slot (vui lòng xóa khỏi giỏ):
                  </p>
                  {soldOutItems.map(({ product, variant }) => (
                    <div key={variant.id} className="flex items-center justify-between gap-2">
                      <span>{product.name} ({variant.name})</span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(variant.id)}
                        className="rounded-lg bg-rose-500/20 px-2.5 py-1 font-semibold text-rose-200 hover:bg-rose-500/30"
                      >
                        Xóa
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {inStockItems.length > 0 && preOrderItems.length > 0 && (
                <div className="flex items-start gap-3 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-xs text-cyan-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <span>
                    Giỏ hàng có cả <strong>Hàng có sẵn</strong> và{" "}
                    <strong>Pre-order</strong>. Hệ thống sẽ tự tách thành 2 đơn riêng khi thanh toán để bạn nhận món có sẵn ngay lập tức.
                  </span>
                </div>
              )}

              {[
                {
                  title: "Nhóm 1: Hàng Có Sẵn — Giao Ngay (100%)",
                  items: inStockItems,
                  isPreOrder: false,
                  icon: <PackageCheck className="h-4 w-4 text-emerald-400" />,
                  color: "text-emerald-400",
                },
                {
                  title: "Nhóm 2: Hàng Pre-order — Đặt Cọc 30%",
                  items: preOrderItems,
                  isPreOrder: true,
                  icon: <Clock className="h-4 w-4 text-amber-400" />,
                  color: "text-amber-400",
                },
              ].map(
                (group) =>
                  group.items.length > 0 && (
                    <div
                      key={group.title}
                      className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-4"
                    >
                      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                        {group.icon}
                        <h2 className={`text-xs font-bold uppercase tracking-wider ${group.color}`}>
                          {group.title}
                        </h2>
                      </div>

                      {group.items.map(({ product, variant, quantity }) => (
                        <div
                          key={variant.id}
                          className="flex flex-col justify-between gap-4 border-b border-white/[0.06] pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-center gap-4">
                            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10">
                              <FigureVisual product={product} className="h-full w-full" />
                            </div>
                            <div>
                              <Link
                                href={`/products/${product.slug}`}
                                className="font-display text-sm font-bold text-white hover:text-cyan-400"
                              >
                                {product.name}
                              </Link>
                              <p className="text-xs text-slate-400">
                                {product.brand} • {variant.name}
                              </p>
                              <p className="mt-1 text-sm font-bold text-cyan-300 tabular-nums">
                                {formatVND(variant.price)}
                                {group.isPreOrder && (
                                  <span className="ml-2 text-xs font-normal text-amber-300">
                                    (Cọc 30%: {formatVND(calcDeposit30(variant.price))})
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-4 sm:justify-end">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Giảm số lượng ${product.name}`}
                                onClick={() => updateCartQty(variant.id, -1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/10"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-bold tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Tăng số lượng ${product.name}`}
                                disabled={variant.stock > 0 && quantity >= variant.stock}
                                onClick={() => updateCartQty(variant.id, 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              aria-label={`Xóa ${product.name}`}
                              onClick={() => removeFromCart(variant.id)}
                              className="text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
              )}
            </div>

            {/* Summary & Voucher */}
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-4">
                <h2 className="font-display text-base font-bold text-white">
                  Mã Giảm Giá (Voucher)
                </h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="Nhập mã (vd: ANIMODE100)"
                    className="flex-1 rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const code = voucherInput.trim().toUpperCase();
                      if (!code) {
                        setAppliedVoucherCode(null);
                        setVoucherFeedback(null);
                        return;
                      }
                      const found = vouchers.find((v) => v.code === code);
                      if (!found) {
                        setVoucherFeedback(`Mã "${code}" không tồn tại hoặc đã hết hạn.`);
                        return;
                      }
                      setVoucherFeedback(null);
                      setAppliedVoucherCode(code);
                    }}
                    className="rounded-xl bg-cyan-500/20 px-4 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/30"
                  >
                    Áp dụng
                  </button>
                </div>
                {(voucherFeedback || pricing.voucherError) && (
                  <p className="text-[11px] text-rose-400">
                    {voucherFeedback ?? pricing.voucherError}
                  </p>
                )}
                {activeVoucher && !pricing.voucherError && (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                    <span className="flex items-center gap-1.5">
                      <Ticket className="h-3.5 w-3.5" />
                      Đã áp mã <strong>{activeVoucher.code}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedVoucherCode(null);
                        setVoucherInput("");
                      }}
                      className="text-slate-300 hover:text-white"
                    >
                      Bỏ
                    </button>
                  </div>
                )}

                <div className="space-y-2 border-t border-white/10 pt-4 text-xs">
                  <div className="flex justify-between text-slate-300 tabular-nums">
                    <span>Hàng có sẵn (100%)</span>
                    <span>{formatVND(inStockTotal)}</span>
                  </div>
                  <div className="flex justify-between text-amber-300 tabular-nums">
                    <span>Tiền cọc Pre-order (30%)</span>
                    <span>{formatVND(preOrderDepositTotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400 tabular-nums">
                      <span>Giảm giá Voucher</span>
                      <span>-{formatVND(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500 tabular-nums">
                    <span>Còn lại khi Pre-order về (70%)</span>
                    <span>{formatVND(pricing.preOrderRemaining)}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
                    <span className="text-sm font-bold text-white">
                      Thanh toán hôm nay
                    </span>
                    <span className="font-display text-2xl font-bold text-cyan-400 tabular-nums">
                      {formatVND(payToday)}
                    </span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.4)] transition hover:bg-cyan-300"
                >
                  <span>Tiến hành Thanh toán</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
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
