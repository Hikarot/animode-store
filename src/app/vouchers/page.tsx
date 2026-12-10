"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Ticket, Check, Copy } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatVND } from "@/data/mockProducts";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";

export default function VouchersPage() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    wishlist,
    vouchers,
    savedVouchers,
    toggleSaveVoucher,
    setAppliedVoucherCode,
  } = useStore();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#090B10]">
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-5xl px-3 py-5 sm:px-6 sm:py-10">
        <div className="mb-5 flex items-center gap-3 sm:mb-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Kho Voucher & Ưu Đãi
            </h1>
            <p className="text-xs text-slate-400">
              Lưu mã giảm giá để áp dụng ngay tại Giỏ hàng hoặc Checkout
            </p>
          </div>
        </div>

        {copiedCode && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
            <span>
              Đã sao chép & áp dụng mã <strong>{copiedCode}</strong> vào Giỏ hàng!
            </span>
            <Link href="/cart" className="font-bold underline hover:text-white">
              Đi tới Giỏ hàng →
            </Link>
          </div>
        )}

        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          {vouchers.map((v) => {
            const isSaved = savedVouchers.includes(v.code);
            return (
              <div
                key={v.id}
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#161B28] to-[#10141E] p-4 shadow-lg transition hover:border-cyan-500/40 sm:p-5"
              >
                <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-cyan-400 to-blue-600" />
                <div className="pl-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 font-display text-xs font-bold tracking-wider text-cyan-300 sm:px-3 sm:text-sm">
                      {v.code}
                    </span>
                    <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400 sm:text-[11px]">
                      HSD: {v.expiresAt}
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-display text-sm font-bold text-white sm:mt-3 sm:text-base">
                    {v.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">{v.description}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                    <span className="rounded-md border border-white/10 bg-black/30 px-2 py-0.5">
                      Đơn tối thiểu: <strong className="text-slate-200">{formatVND(v.minOrder)}</strong>
                    </span>
                    <span className="rounded-md border border-white/10 bg-black/30 px-2 py-0.5">
                      {v.applicableType === "ALL"
                        ? "Tất cả SP"
                        : v.applicableType === "IN_STOCK"
                          ? "Hàng có sẵn"
                          : "Pre-order"}
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 flex gap-2 border-t border-dashed border-white/15 pl-2 pt-3.5 sm:mt-4 sm:pt-4">
                  <button
                    type="button"
                    onClick={() => toggleSaveVoucher(v.code)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                      isSaved
                        ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "bg-cyan-400 text-slate-950 hover:bg-cyan-300"
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Đã lưu
                      </>
                    ) : (
                      "Lưu Voucher"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedVoucherCode(v.code);
                      navigator.clipboard?.writeText(v.code);
                      setCopiedCode(v.code);
                    }}
                    className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedCode === v.code ? "Đã áp dụng" : "Dùng ngay"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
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
