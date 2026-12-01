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

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Kho Voucher & Ưu Đãi AniMode
            </h1>
            <p className="text-xs text-slate-400">
              Lưu mã giảm giá để sử dụng ngay tại Giỏ hàng hoặc Checkout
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

        <div className="grid gap-4 md:grid-cols-2">
          {vouchers.map((v) => {
            const isSaved = savedVouchers.includes(v.code);
            return (
              <div
                key={v.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121620] p-5 transition hover:border-cyan-500/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-display text-sm font-bold tracking-wider text-cyan-300">
                      {v.code}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      HSD: {v.expiresAt}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-base font-bold text-white">
                    {v.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">{v.description}</p>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Đơn tối thiểu: {formatVND(v.minOrder)} • Áp dụng:{" "}
                    {v.applicableType === "ALL"
                      ? "Tất cả"
                      : v.applicableType === "IN_STOCK"
                        ? "Hàng có sẵn"
                        : "Pre-order"}
                  </p>
                </div>

                <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => toggleSaveVoucher(v.code)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                      isSaved
                        ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "bg-cyan-400 text-slate-950 hover:bg-cyan-300"
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Đã lưu vào kho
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
                    className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 hover:bg-white/10"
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
