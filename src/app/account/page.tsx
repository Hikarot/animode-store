"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { User, LogOut, Clock, PackageCheck, Ticket, Heart, Loader2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatVND } from "@/data/mockProducts";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { createClient } from "@/lib/supabase/client";

interface DBOrder {
  id: string;
  order_code: string;
  order_type: "IN_STOCK" | "PRE_ORDER";
  total_amount: number;
  deposit_amount: number;
  remaining_amount: number;
  status: string;
  created_at: string;
  order_items: {
    id: string;
    product_name_snapshot: string;
    variant_name_snapshot: string;
    quantity: number;
  }[];
}

export default function AccountPage() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    wishlist,
    savedVouchers,
    isLoggedIn,
    userEmail,
    userId,
    logout,
  } = useStore();

  const [orders, setOrders] = useState<DBOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setLoadingOrders(true);
    const supabase = createClient();
    supabase
      .from("orders")
      .select(
        "id, order_code, order_type, total_amount, deposit_amount, remaining_amount, status, created_at, order_items ( id, product_name_snapshot, variant_name_snapshot, quantity )"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setOrders(data as DBOrder[]);
        setLoadingOrders(false);
      });
  }, [userId]);

  const preOrders = orders.filter((o) => o.order_type === "PRE_ORDER");
  const inStockOrders = orders.filter((o) => o.order_type === "IN_STOCK");

  return (
    <div className="min-h-screen bg-[#090B10]">
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {!isLoggedIn ? (
          <div className="rounded-2xl border border-white/10 bg-[#121620] p-10 text-center">
            <p className="text-sm text-slate-300">
              Bạn chưa đăng nhập tài khoản AniMode.
            </p>
            <Link
              href="/auth/login"
              className="mt-4 inline-flex rounded-xl bg-cyan-400 px-6 py-2.5 text-xs font-bold text-slate-950"
            >
              Đăng nhập ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Profile Header */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#121620] p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400">
                  <User className="h-7 w-7" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-bold text-white">
                    {userEmail.split("@")[0]}
                  </h1>
                  <p className="text-xs text-slate-400">
                    {userEmail} • Thành viên Collector
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/wishlist"
                  className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200"
                >
                  <Heart className="h-3.5 w-3.5 text-rose-400" />
                  {wishlist.length} Yêu thích
                </Link>
                <Link
                  href="/vouchers"
                  className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200"
                >
                  <Ticket className="h-3.5 w-3.5 text-cyan-400" />
                  {savedVouchers.length} Voucher
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Đăng xuất
                </button>
              </div>
            </div>

            {loadingOrders ? (
              <div className="flex items-center justify-center py-12 text-slate-400">
                <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
              </div>
            ) : (
              <>
                {/* Pre-order Tracking */}
                <div className="rounded-2xl border border-white/10 bg-[#121620] p-6 space-y-5">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                    <Clock className="h-5 w-5 text-amber-400" />
                    Đơn Pre-order & Công Nợ Cọc 30% ({preOrders.length})
                  </h2>

                  {preOrders.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Bạn chưa có đơn Pre-order nào trên hệ thống.
                    </p>
                  ) : (
                    preOrders.map((order) => (
                      <div
                        key={order.id}
                        className="space-y-4 rounded-xl border border-white/[0.07] bg-[#090B10] p-4"
                      >
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                          <div>
                            <span className="rounded bg-amber-400/20 px-2 py-0.5 text-xs font-bold text-amber-300">
                              {order.order_code}
                            </span>
                            <p className="mt-1.5 text-sm font-bold text-white">
                              {order.order_items
                                .map(
                                  (it) =>
                                    `${it.quantity}× ${it.product_name_snapshot}`
                                )
                                .join(", ")}
                            </p>
                          </div>
                          <div className="text-right text-xs tabular-nums">
                            <p className="text-emerald-400">
                              Cọc 30%: <strong>{formatVND(order.deposit_amount)}</strong>
                            </p>
                            <p className="text-amber-300">
                              Còn lại (70%):{" "}
                              <strong>{formatVND(order.remaining_amount)}</strong>
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {[
                            { label: "1. Chờ / Đã cọc 30%", active: true },
                            {
                              label: "2. Chờ phát hành",
                              active: order.status !== "PENDING_PAYMENT",
                            },
                            {
                              label: "3. Hàng về (Trả 70%)",
                              active:
                                order.status === "ARRIVED_NOTIFY" ||
                                order.status === "COMPLETED",
                            },
                            {
                              label: "4. Hoàn tất giao",
                              active: order.status === "COMPLETED",
                            },
                          ].map((st) => (
                            <div
                              key={st.label}
                              className={`rounded-lg border p-2 text-center text-[11px] font-semibold ${
                                st.active
                                  ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                                  : "border-white/10 bg-white/[0.02] text-slate-500"
                              }`}
                            >
                              {st.label}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* In-stock Orders */}
                <div className="rounded-2xl border border-white/10 bg-[#121620] p-6 space-y-4">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                    <PackageCheck className="h-5 w-5 text-emerald-400" />
                    Đơn Hàng Có Sẵn ({inStockOrders.length})
                  </h2>
                  {inStockOrders.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Bạn chưa có đơn hàng có sẵn nào.
                    </p>
                  ) : (
                    inStockOrders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#090B10] p-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="text-xs font-bold text-cyan-400">
                            {order.order_code}
                          </p>
                          <p className="text-sm font-semibold text-white">
                            {order.order_items
                              .map(
                                (it) =>
                                  `${it.quantity}× ${it.product_name_snapshot}`
                              )
                              .join(", ")}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-display text-sm font-bold text-white tabular-nums">
                            {formatVND(order.total_amount)}
                          </span>
                          <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300">
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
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
