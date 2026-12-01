"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, LogOut, Clock, PackageCheck, Ticket, Heart, Loader2, QrCode, CheckCircle2, XCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatVND } from "@/data/mockProducts";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { createClient } from "@/lib/supabase/client";

const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Chờ thanh toán",
  DEPOSIT_PAID: "Đã cọc 30%",
  PROCESSING: "Đang xử lý / Giao hàng",
  ARRIVED_NOTIFY: "Hàng đã về (Chờ 70%)",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
};

interface DBOrder {
  id: string;
  order_code: string;
  order_type: "IN_STOCK" | "PRE_ORDER";
  total_amount: number;
  deposit_amount: number;
  remaining_amount: number;
  payment_method?: string | null;
  note?: string | null;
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
  const router = useRouter();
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
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [notifyingId, setNotifyingId] = useState<string | null>(null);
  const [notifiedIds, setNotifiedIds] = useState<string[]>([]);

  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!userId) return;
    setLoadingOrders(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("orders")
      .select(
        "id, order_code, order_type, total_amount, deposit_amount, remaining_amount, payment_method, note, status, created_at, order_items ( id, product_name_snapshot, variant_name_snapshot, quantity )"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (data) setOrders(data as DBOrder[]);
    setLoadingOrders(false);
  }, [userId]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleNotifyRemaining = async (orderId: string) => {
    setNotifyingId(orderId);
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "NOTIFY_REMAINING_PAYMENT", orderId }),
      });
      if (res.ok) {
        setNotifiedIds((prev) => [...prev, orderId]);
        await loadOrders();
      }
    } finally {
      setNotifyingId(null);
    }
  };

  const handleCancelOrder = async (orderId: string, orderCode: string) => {
    if (!confirm(`Bạn có chắc muốn hủy đơn ${orderCode}?`)) return;
    setCancellingId(orderId);
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CANCEL_OWN_ORDER", orderId }),
      });
      if (res.ok) {
        await loadOrders();
      }
    } finally {
      setCancellingId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/auth/login");
  };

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
                  onClick={handleLogout}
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

                        {order.status === "PENDING_PAYMENT" && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3">
                            <p className="text-xs text-cyan-200">
                              Chờ thanh toán cọc 30% ({formatVND(order.deposit_amount)}) qua VietQR.
                            </p>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setPayingOrderId(payingOrderId === order.id ? null : order.id)
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950"
                              >
                                <QrCode className="h-3.5 w-3.5" />
                                {payingOrderId === order.id ? "Đóng QR" : "Quét VietQR cọc 30%"}
                              </button>
                              <button
                                type="button"
                                disabled={cancellingId === order.id}
                                onClick={() => handleCancelOrder(order.id, order.order_code)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 disabled:opacity-50"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Hủy đơn
                              </button>
                            </div>
                            {payingOrderId === order.id && (
                              <div className="mt-2 flex w-full flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#121620] p-4 sm:flex-row">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={`https://img.vietqr.io/image/MB-0909123456-compact2.png?amount=${order.deposit_amount}&addInfo=${encodeURIComponent(
                                    order.order_code
                                  )}`}
                                  alt="VietQR cọc 30%"
                                  className="h-32 w-32 rounded-lg bg-white p-1"
                                />
                                <div className="text-xs text-slate-300 space-y-1">
                                  <p>Nội dung CK: <strong className="text-cyan-400">{order.order_code}</strong></p>
                                  <p>Số tiền cọc: <strong className="text-white">{formatVND(order.deposit_amount)}</strong></p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {order.status === "ARRIVED_NOTIFY" && order.remaining_amount > 0 && (
                          <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 space-y-3">
                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                              <p className="text-xs text-amber-200">
                                Mô hình đã về kho! Vui lòng thanh toán phần còn lại{" "}
                                <strong className="text-white">
                                  {formatVND(order.remaining_amount)}
                                </strong>{" "}
                                để shop tiến hành giao hàng.
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setPayingOrderId(
                                    payingOrderId === order.id ? null : order.id
                                  )
                                }
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
                              >
                                <QrCode className="h-3.5 w-3.5" />
                                {payingOrderId === order.id
                                  ? "Đóng QR"
                                  : "Thanh toán 70% còn lại"}
                              </button>
                            </div>

                            {payingOrderId === order.id && (
                              <div className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#121620] p-4 sm:flex-row">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={`https://img.vietqr.io/image/MB-0909123456-compact2.png?amount=${order.remaining_amount}&addInfo=${encodeURIComponent(
                                    `ANIMODE ${order.order_code} 70`
                                  )}`}
                                  alt="VietQR thanh toán 70% còn lại"
                                  className="h-36 w-36 rounded-lg bg-white p-1.5"
                                />
                                <div className="space-y-2 text-xs text-slate-300">
                                  <p>
                                    Nội dung CK:{" "}
                                    <strong className="text-cyan-400">
                                      ANIMODE {order.order_code} 70
                                    </strong>
                                  </p>
                                  <p>
                                    Số tiền:{" "}
                                    <strong className="text-white">
                                      {formatVND(order.remaining_amount)}
                                    </strong>
                                  </p>
                                  {notifiedIds.includes(order.id) ||
                                  order.note?.includes("Khách báo đã chuyển khoản 70%") ? (
                                    <p className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                                      <CheckCircle2 className="h-4 w-4" />
                                      Đã gửi thông báo chuyển khoản. Admin sẽ xác nhận sớm!
                                    </p>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={notifyingId === order.id}
                                      onClick={() => handleNotifyRemaining(order.id)}
                                      className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                                    >
                                      {notifyingId === order.id
                                        ? "Đang gửi..."
                                        : "Tôi đã chuyển khoản 70%"}
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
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
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-display text-sm font-bold text-white tabular-nums">
                            {formatVND(order.total_amount)}
                          </span>
                          <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300">
                            {ORDER_STATUS_LABELS[order.status] ?? order.status}
                          </span>
                          {order.status === "PENDING_PAYMENT" && (
                            <button
                              type="button"
                              disabled={cancellingId === order.id}
                              onClick={() => handleCancelOrder(order.id, order.order_code)}
                              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 disabled:opacity-50"
                            >
                              Hủy đơn
                            </button>
                          )}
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
