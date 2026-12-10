"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  LogOut,
  Clock,
  PackageCheck,
  Ticket,
  Heart,
  Loader2,
  QrCode,
  CheckCircle2,
  XCircle,
  LayoutDashboard,
  Sparkles,
  CalendarClock,
  Settings,
  Bell,
  ChevronLeft,
  ChevronRight,
  Search,
  Award,
  KeyRound,
  Save,
  Copy,
  TrendingUp,
  Wallet,
  BarChart3,
  CreditCard,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatVND } from "@/data/mockProducts";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { ProductCard } from "@/components/ProductCard";
import { createClient } from "@/lib/supabase/client";

type AccountTab =
  | "OVERVIEW"
  | "PRE_ORDERS"
  | "IN_STOCK"
  | "WISHLIST"
  | "VOUCHERS"
  | "COLLECTION"
  | "RELEASES"
  | "SETTINGS";

const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Chờ thanh toán",
  DEPOSIT_PAID: "Đã cọc 30%",
  PROCESSING: "Đang xử lý / Giao hàng",
  ARRIVED_NOTIFY: "Hàng đã về (Chờ 70%)",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
};

const AVATAR_PRESETS = [
  { label: "AniMode", url: "/images/logo-animode.png" },
  { label: "Gojo 1/7", url: "/images/products/gojo-shibuya.jpg" },
  { label: "Miku 15th", url: "/images/products/miku-15th.jpg" },
  { label: "Anya", url: "/images/products/nendoroid-anya.jpg" },
  { label: "2B NieR", url: "/images/products/nendoroid-2b.jpg" },
  { label: "Luffy", url: "/images/products/nendoroid-luffy.jpg" },
];

interface DBOrder {
  id: string;
  order_code: string;
  order_type: "IN_STOCK" | "PRE_ORDER";
  total_amount: number;
  deposit_amount: number;
  paid_amount?: number;
  remaining_amount: number;
  payment_method?: string | null;
  note?: string | null;
  status: string;
  created_at: string;
  order_items: {
    id: string;
    product_id?: string | null;
    product_name_snapshot: string;
    variant_name_snapshot: string;
    unit_price?: number;
    quantity: number;
  }[];
}

function getCollectorTier(totalSpent: number) {
  if (totalSpent >= 30000000) {
    return { name: "Obsidian VIP", color: "text-cyan-300", nextTarget: null, nextName: null };
  }
  if (totalSpent >= 15000000) {
    return { name: "Gold Collector", color: "text-amber-300", nextTarget: 30000000, nextName: "Obsidian VIP" };
  }
  if (totalSpent >= 5000000) {
    return { name: "Silver Collector", color: "text-slate-200", nextTarget: 15000000, nextName: "Gold Collector" };
  }
  return { name: "Member", color: "text-emerald-300", nextTarget: 5000000, nextName: "Silver Collector" };
}

export default function AccountPage() {
  const router = useRouter();
  const {
    products,
    cart,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    wishlist,
    toggleWishlist,
    vouchers,
    savedVouchers,
    setAppliedVoucherCode,
    isLoggedIn,
    userEmail,
    userId,
    userRole,
    logout,
  } = useStore();

  useEffect(() => {
    if (userRole === "ADMIN") {
      router.replace("/admin/profile");
    }
  }, [userRole, router]);

  const [activeTab, setActiveTab] = useState<AccountTab>("OVERVIEW");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [accountSearch, setAccountSearch] = useState("");

  const [orders, setOrders] = useState<DBOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [notifyingId, setNotifyingId] = useState<string | null>(null);
  const [notifiedIds, setNotifiedIds] = useState<string[]>([]);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [vnpayNotice, setVnpayNotice] = useState<{
    type: "success" | "failed";
    text: string;
  } | null>(null);
  const [vnpayPayingCode, setVnpayPayingCode] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const status = sp.get("vnpay");
    if (!status) return;
    const ordersParam = sp.get("orders");
    const txnParam = sp.get("txn");
    const reasonParam = sp.get("reason");
    if (status === "success") {
      setVnpayNotice({
        type: "success",
        text: `Thanh toán VNPay Sandbox thành công${ordersParam ? ` cho đơn ${ordersParam}` : ""}${txnParam ? ` (Mã GD: ${txnParam})` : ""}! Trạng thái đơn đã được tự động cập nhật.`,
      });
    } else if (status === "failed") {
      setVnpayNotice({
        type: "failed",
        text: reasonParam || "Thanh toán VNPay Sandbox không thành công hoặc đã bị hủy.",
      });
    }
  }, []);

  const handlePayOrderWithVnpay = async (
    orderCode: string,
    phase: "DEPOSIT_OR_FULL" | "REMAINING_70"
  ) => {
    if (vnpayPayingCode) return;
    setVnpayPayingCode(orderCode);
    setVnpayNotice(null);
    try {
      const res = await fetch("/api/payments/vnpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCodes: [orderCode], phase }),
      });
      const json = await res.json();
      if (!res.ok || !json.paymentUrl) {
        setVnpayNotice({
          type: "failed",
          text: json.error ?? "Không thể mở cổng VNPay Sandbox.",
        });
        return;
      }
      window.location.href = json.paymentUrl;
    } catch {
      setVnpayNotice({
        type: "failed",
        text: "Lỗi kết nối khi mở cổng VNPay Sandbox.",
      });
    } finally {
      setVnpayPayingCode(null);
    }
  };

  // Profile & Settings states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [defaultAddress, setDefaultAddress] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("/images/logo-animode.png");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Password change states
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadAccountData = useCallback(async () => {
    if (!userId) return;
    setLoadingOrders(true);
    const supabase = createClient();

    const [{ data: orderData }, { data: profileData }] = await Promise.all([
      supabase
        .from("orders")
        .select(
          "id, order_code, order_type, total_amount, deposit_amount, paid_amount, remaining_amount, payment_method, note, status, created_at, order_items ( id, product_id, product_name_snapshot, variant_name_snapshot, unit_price, quantity )"
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("profiles")
        .select("full_name, phone, default_address")
        .eq("id", userId)
        .single(),
    ]);

    if (orderData) setOrders(orderData as DBOrder[]);
    if (profileData) {
      setFullName(profileData.full_name ?? "");
      setPhone(profileData.phone ?? "");
      const defAddr = profileData.default_address as {
        address?: string;
        avatarUrl?: string;
      } | null;
      if (defAddr?.address) setDefaultAddress(defAddr.address);
      if (defAddr?.avatarUrl) setAvatarUrl(defAddr.avatarUrl);
    }
    setLoadingOrders(false);
  }, [userId]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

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
        await loadAccountData();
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
        await loadAccountData();
      }
    } finally {
      setCancellingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          address: defaultAddress,
          avatarUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setProfileMsg({ type: "error", text: json.error ?? "Không thể lưu hồ sơ." });
        return;
      }
      setProfileMsg({ type: "success", text: "Đã lưu thông tin hồ sơ & địa chỉ mặc định!" });
    } catch {
      setProfileMsg({ type: "error", text: "Lỗi kết nối máy chủ." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPassword.length < 6) {
      setPassMsg({ type: "error", text: "Mật khẩu mới phải có ít nhất 6 ký tự." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassMsg({ type: "error", text: "Mật khẩu xác nhận không khớp." });
      return;
    }
    setSavingPass(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPassMsg({ type: "error", text: error.message });
        return;
      }
      setPassMsg({ type: "success", text: "Đổi mật khẩu thành công!" });
      setNewPassword("");
      setConfirmPassword("");
    } finally {
      setSavingPass(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/auth/login");
  };

  const q = accountSearch.trim().toLowerCase();

  const filteredOrders = useMemo(() => {
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.order_code.toLowerCase().includes(q) ||
        o.order_items.some((it) => it.product_name_snapshot.toLowerCase().includes(q))
    );
  }, [orders, q]);

  const preOrders = filteredOrders.filter((o) => o.order_type === "PRE_ORDER");
  const inStockOrders = filteredOrders.filter((o) => o.order_type === "IN_STOCK");

  const alertOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status === "PENDING_PAYMENT" || o.status === "ARRIVED_NOTIFY"
      ),
    [orders]
  );

  const totalSpent = useMemo(
    () =>
      orders
        .filter((o) => o.status !== "CANCELLED")
        .reduce((s, o) => s + o.total_amount, 0),
    [orders]
  );

  const remainingPreOrderDebt = useMemo(
    () =>
      orders
        .filter((o) => o.order_type === "PRE_ORDER" && o.status !== "CANCELLED" && o.status !== "COMPLETED")
        .reduce((s, o) => s + Math.max(0, o.remaining_amount), 0),
    [orders]
  );

  const totalPaid = useMemo(
    () =>
      orders
        .filter((o) => o.status !== "CANCELLED")
        .reduce((s, o) => s + (o.paid_amount ?? (o.status === "COMPLETED" ? o.total_amount : o.status === "DEPOSIT_PAID" ? o.deposit_amount : 0)), 0),
    [orders]
  );

  const paidPct = totalSpent > 0 ? Math.min(100, Math.round((totalPaid / totalSpent) * 100)) : 0;

  const statusBreakdown = useMemo(() => {
    const keys = [
      { key: "PENDING_PAYMENT", label: "Chờ thanh toán", color: "bg-slate-400" },
      { key: "DEPOSIT_PAID", label: "Đã cọc 30%", color: "bg-amber-400" },
      { key: "PROCESSING", label: "Đang xử lý / Giao", color: "bg-cyan-400" },
      { key: "ARRIVED_NOTIFY", label: "Hàng về (Chờ 70%)", color: "bg-rose-400" },
      { key: "COMPLETED", label: "Hoàn tất", color: "bg-emerald-400" },
      { key: "CANCELLED", label: "Đã hủy", color: "bg-slate-600" },
    ];
    return keys.map((k) => {
      const count = orders.filter((o) => o.status === k.key).length;
      const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
      return { ...k, count, pct };
    });
  }, [orders]);

  const likedProducts = useMemo(() => {
    const list = products.filter((p) => wishlist.includes(p.id));
    if (!q) return list;
    return list.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
  }, [products, wishlist, q]);

  const mySavedVouchers = useMemo(() => {
    const list = vouchers.filter((v) => savedVouchers.includes(v.code));
    if (!q) return list;
    return list.filter((v) => v.code.toLowerCase().includes(q) || v.title.toLowerCase().includes(q));
  }, [vouchers, savedVouchers, q]);

  const collectionItems = useMemo(() => {
    const completed = orders.filter((o) => o.status === "COMPLETED");
    const items: {
      id: string;
      name: string;
      variant: string;
      price: number;
      quantity: number;
      imageUrl?: string;
      slug?: string;
    }[] = [];
    for (const o of completed) {
      for (const it of o.order_items) {
        const matched = products.find(
          (p) => p.id === it.product_id || p.name === it.product_name_snapshot
        );
        items.push({
          id: it.id,
          name: it.product_name_snapshot,
          variant: it.variant_name_snapshot,
          price: it.unit_price ?? matched?.variants[0]?.price ?? 0,
          quantity: it.quantity,
          imageUrl: matched?.imageUrl,
          slug: matched?.slug,
        });
      }
    }
    return q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;
  }, [orders, products, q]);

  const upcomingReleases = useMemo(
    () => products.filter((p) => p.variants.some((v) => v.status === "PRE_ORDER")).slice(0, 8),
    [products]
  );

  const tier = getCollectorTier(totalSpent);
  const displayName = fullName.trim() || (userEmail ? userEmail.split("@")[0] : "Collector");

  const renderPreOrderCard = (order: DBOrder) => (
    <div
      key={order.id}
      className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#121620] p-5"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              {order.order_code}
            </span>
            <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
              {ORDER_STATUS_LABELS[order.status] ?? order.status}
            </span>
          </div>
          <p className="mt-2 text-sm font-bold text-white">
            {order.order_items
              .map((it) => `${it.quantity}× ${it.product_name_snapshot}`)
              .join(", ")}
          </p>
        </div>
        <div className="text-left sm:text-right text-xs tabular-nums">
          <p className="text-emerald-400">
            Cọc 30%: <strong>{formatVND(order.deposit_amount)}</strong>
          </p>
          <p className="text-amber-300">
            Còn lại (70%): <strong>{formatVND(order.remaining_amount)}</strong>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "1. Chờ / Đã cọc 30%", active: order.status !== "CANCELLED" },
          {
            label: "2. Chờ phát hành",
            active: order.status !== "PENDING_PAYMENT" && order.status !== "CANCELLED",
          },
          {
            label: "3. Hàng về (Trả 70%)",
            active: order.status === "ARRIVED_NOTIFY" || order.status === "COMPLETED",
          },
          { label: "4. Hoàn tất giao", active: order.status === "COMPLETED" },
        ].map((st) => (
          <div
            key={st.label}
            className={`rounded-xl border p-2 text-center text-[11px] font-semibold ${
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
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={vnpayPayingCode === order.order_code}
              onClick={() => handlePayOrderWithVnpay(order.order_code, "DEPOSIT_OR_FULL")}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-50"
            >
              <CreditCard className="h-3.5 w-3.5" />
              {vnpayPayingCode === order.order_code ? "Đang mở..." : "VNPay Sandbox"}
            </button>
            <button
              type="button"
              onClick={() =>
                setPayingOrderId(payingOrderId === order.id ? null : order.id)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-300"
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
            <div className="mt-2 flex w-full flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#090B10] p-4 sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://img.vietqr.io/image/MB-0909123456-compact2.png?amount=${order.deposit_amount}&addInfo=${encodeURIComponent(
                  order.order_code
                )}`}
                alt="VietQR cọc 30%"
                className="h-32 w-32 rounded-lg bg-white p-1"
              />
              <div className="space-y-1 text-xs text-slate-300">
                <p>
                  Nội dung CK: <strong className="text-cyan-400">{order.order_code}</strong>
                </p>
                <p>
                  Số tiền cọc: <strong className="text-white">{formatVND(order.deposit_amount)}</strong>
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {order.status === "ARRIVED_NOTIFY" && order.remaining_amount > 0 && (
        <div className="space-y-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-xs text-amber-200">
              Mô hình đã về kho! Vui lòng thanh toán phần còn lại{" "}
              <strong className="text-white">{formatVND(order.remaining_amount)}</strong> để shop tiến hành giao hàng.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={vnpayPayingCode === order.order_code}
                onClick={() => handlePayOrderWithVnpay(order.order_code, "REMAINING_70")}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-50"
              >
                <CreditCard className="h-3.5 w-3.5" />
                {vnpayPayingCode === order.order_code ? "Đang mở..." : "VNPay Sandbox 70%"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setPayingOrderId(payingOrderId === order.id ? null : order.id)
                }
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                <QrCode className="h-3.5 w-3.5" />
                {payingOrderId === order.id ? "Đóng QR" : "Thanh toán 70% còn lại"}
              </button>
            </div>
          </div>

          {payingOrderId === order.id && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#090B10] p-4 sm:flex-row">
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
                  <strong className="text-cyan-400">ANIMODE {order.order_code} 70</strong>
                </p>
                <p>
                  Số tiền: <strong className="text-white">{formatVND(order.remaining_amount)}</strong>
                </p>
                {notifiedIds.includes(order.id) ||
                order.note?.includes("Khách báo đã chuyển khoản 70%") ? (
                  <p className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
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
                    {notifyingId === order.id ? "Đang gửi..." : "Tôi đã chuyển khoản 70%"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderInStockCard = (order: DBOrder) => (
    <div
      key={order.id}
      className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#121620] p-5 sm:flex-row sm:items-center"
    >
      <div>
        <p className="text-xs font-bold text-cyan-400">{order.order_code}</p>
        <p className="mt-1 text-sm font-semibold text-white">
          {order.order_items
            .map((it) => `${it.quantity}× ${it.product_name_snapshot}`)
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
          <>
            <button
              type="button"
              disabled={vnpayPayingCode === order.order_code}
              onClick={() => handlePayOrderWithVnpay(order.order_code, "DEPOSIT_OR_FULL")}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 px-2.5 py-1 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-50"
            >
              <CreditCard className="h-3 w-3" />
              VNPay Sandbox
            </button>
            <button
              type="button"
              disabled={cancellingId === order.id}
              onClick={() => handleCancelOrder(order.id, order.order_code)}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 disabled:opacity-50"
            >
              Hủy đơn
            </button>
          </>
        )}
      </div>
    </div>
  );

  const menuGroups: {
    group: string;
    items: {
      key: AccountTab;
      label: string;
      icon: React.ReactNode;
      badge?: number;
    }[];
  }[] = [
    {
      group: "MENU",
      items: [
        { key: "OVERVIEW", label: "Tổng quan", icon: <LayoutDashboard className="h-4 w-4 shrink-0" /> },
        { key: "PRE_ORDERS", label: "Đơn Pre-order 30%", icon: <Clock className="h-4 w-4 shrink-0" />, badge: preOrders.length },
        { key: "IN_STOCK", label: "Đơn Có sẵn", icon: <PackageCheck className="h-4 w-4 shrink-0" />, badge: inStockOrders.length },
        { key: "WISHLIST", label: "Yêu thích", icon: <Heart className="h-4 w-4 shrink-0" />, badge: wishlist.length },
        { key: "VOUCHERS", label: "Ví Voucher", icon: <Ticket className="h-4 w-4 shrink-0" />, badge: savedVouchers.length },
      ],
    },
    {
      group: "COLLECTOR",
      items: [
        { key: "COLLECTION", label: "Tủ Kính Sưu Tầm", icon: <Sparkles className="h-4 w-4 shrink-0" />, badge: collectionItems.length },
        { key: "RELEASES", label: "Lịch Phát Hành", icon: <CalendarClock className="h-4 w-4 shrink-0" /> },
      ],
    },
    {
      group: "GENERAL",
      items: [
        { key: "SETTINGS", label: "Cài đặt & Hồ sơ", icon: <Settings className="h-4 w-4 shrink-0" /> },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#090B10]">
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8">
        {!isLoggedIn ? (
          <div className="rounded-3xl border border-white/10 bg-[#121620] p-10 text-center">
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
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
            {/* Mobile Account Summary & Logout Bar */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-cyan-500/25 bg-[#121620] p-3.5 lg:hidden">
              <div className="flex min-w-0 items-center gap-3">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-cyan-400/40 bg-[#090B10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-white">
                    {displayName}
                  </p>
                  <p className={`truncate text-[11px] font-semibold ${tier.color}`}>
                    {tier.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500/25"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Đăng xuất</span>
              </button>
            </div>

            {/* Mobile Horizontal Menu */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
              {menuGroups.flatMap((g) => g.items).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    activeTab === item.key
                      ? "bg-cyan-400 text-slate-950"
                      : "border border-white/10 bg-[#121620] text-slate-300"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        activeTab === item.key
                          ? "bg-slate-950/20 text-slate-950"
                          : "bg-cyan-500/20 text-cyan-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* FLOATING FROSTED-GLASS COLLAPSIBLE SIDEBAR */}
            <aside
              className={`relative z-20 hidden shrink-0 flex-col rounded-3xl border border-white/10 bg-gradient-to-b from-[#161B28]/95 to-[#0D1017]/95 p-4 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all duration-300 lg:sticky lg:top-24 lg:flex ${
                sidebarCollapsed ? "w-20" : "w-72"
              }`}
            >
              {/* Top Bar: Hub Title + Bell + Collapse Toggle */}
              <div className="flex items-center justify-between gap-2 pb-4">
                {!sidebarCollapsed && (
                  <span className="font-display text-sm font-bold tracking-wide text-white">
                    AniMode <span className="text-cyan-400">Hub</span>
                  </span>
                )}
                <div className={`flex items-center gap-1.5 ${sidebarCollapsed ? "mx-auto flex-col" : ""}`}>
                  <div className="relative">
                    <button
                      type="button"
                      aria-label="Thông báo đơn hàng"
                      onClick={() => setShowNotifications((s) => !s)}
                      className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300"
                    >
                      <Bell className="h-4 w-4" />
                      {alertOrders.length > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                          {alertOrders.length}
                        </span>
                      )}
                    </button>

                    {showNotifications && (
                      <div className="absolute left-0 top-10 z-30 w-64 rounded-2xl border border-cyan-500/30 bg-[#121620] p-3 text-xs shadow-2xl">
                        <p className="font-bold text-white">Thông báo ({alertOrders.length})</p>
                        {alertOrders.length === 0 ? (
                          <p className="mt-1.5 text-slate-400">Không có đơn cần xử lý ngay.</p>
                        ) : (
                          <div className="mt-2 space-y-1.5">
                            {alertOrders.map((ao) => (
                              <button
                                key={ao.id}
                                type="button"
                                onClick={() => {
                                  setActiveTab(ao.order_type === "PRE_ORDER" ? "PRE_ORDERS" : "IN_STOCK");
                                  setShowNotifications(false);
                                }}
                                className="block w-full rounded-lg bg-[#090B10] p-2 text-left hover:bg-white/5"
                              >
                                <span className="font-bold text-cyan-400">{ao.order_code}</span>
                                <span className="block text-[11px] text-slate-300">
                                  {ORDER_STATUS_LABELS[ao.status] ?? ao.status}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={sidebarCollapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
                    onClick={() => setSidebarCollapsed((c) => !c)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-500/40 hover:text-white"
                  >
                    {sidebarCollapsed ? (
                      <ChevronRight className="h-4 w-4" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* User Profile Row */}
              <button
                type="button"
                onClick={() => setActiveTab("SETTINGS")}
                className={`flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-2.5 text-left transition hover:border-cyan-500/35 ${
                  sidebarCollapsed ? "justify-center" : ""
                }`}
              >
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-cyan-400/50 bg-[#090B10]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                </div>
                {!sidebarCollapsed && (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-white">
                        {displayName}
                      </p>
                      <p className={`truncate text-[11px] font-semibold ${tier.color}`}>
                        {tier.name}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </>
                )}
              </button>

              {/* Quick Search inside Account */}
              {!sidebarCollapsed && (
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={accountSearch}
                    onChange={(e) => setAccountSearch(e.target.value)}
                    placeholder="SEARCH..."
                    className="w-full rounded-xl border border-white/10 bg-[#090B10]/80 py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              )}

              {/* Grouped Menu Sections */}
              <div className="mt-5 space-y-5">
                {menuGroups.map((grp) => (
                  <div key={grp.group} className="space-y-1">
                    {!sidebarCollapsed && (
                      <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        {grp.group}
                      </p>
                    )}
                    {grp.items.map((item) => {
                      const active = activeTab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setActiveTab(item.key)}
                          className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs transition ${
                            sidebarCollapsed ? "justify-center px-0" : "justify-between"
                          } ${
                            active
                              ? "bg-cyan-400 font-bold text-slate-950 shadow-[0_0_24px_-4px_rgba(6,182,212,0.55)]"
                              : "font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            {item.icon}
                            {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                          </span>
                          {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                            <span
                              className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                                active
                                  ? "bg-slate-950/20 text-slate-950"
                                  : "bg-cyan-500/20 text-cyan-300"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                          {sidebarCollapsed && (
                            <span className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-xl border border-cyan-500/35 bg-[#121620]/95 px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-all duration-150 group-hover:visible group-hover:opacity-100">
                              <span>{item.label}</span>
                              {item.badge !== undefined && item.badge > 0 && (
                                <span className="rounded-full bg-cyan-500/25 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                                  {item.badge}
                                </span>
                              )}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}

                {/* Log out */}
                <div className="border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10 ${
                      sidebarCollapsed ? "justify-center px-0" : ""
                    }`}
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    {!sidebarCollapsed && <span>Đăng xuất</span>}
                    {sidebarCollapsed && (
                      <span className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-xl border border-rose-500/35 bg-[#121620]/95 px-3 py-1.5 text-xs font-semibold text-rose-300 opacity-0 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-all duration-150 group-hover:visible group-hover:opacity-100">
                        Đăng xuất
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </aside>

            {/* MAIN BENTO WORKSPACE */}
            <div className="min-w-0 flex-1 space-y-6">
              {vnpayNotice && (
                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-xs ${
                    vnpayNotice.type === "success"
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/35 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  <span>{vnpayNotice.text}</span>
                  <button
                    type="button"
                    onClick={() => setVnpayNotice(null)}
                    className="shrink-0 font-bold underline hover:text-white"
                  >
                    Đóng
                  </button>
                </div>
              )}
              {loadingOrders ? (
                <div className="flex h-64 items-center justify-center rounded-3xl border border-white/10 bg-[#121620]">
                  <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
                </div>
              ) : (
                <>
                  {activeTab === "OVERVIEW" && (
                    <div className="space-y-6">
                      {/* Collector Tier Card */}
                      <div className="rounded-3xl border border-cyan-500/25 bg-gradient-to-r from-[#121620] via-[#161B28] to-[#121620] p-6">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="flex items-center gap-4">
                            <div className="h-14 w-14 overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#090B10]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                            </div>
                            <div>
                              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                                Xin chào, {displayName}
                              </h1>
                              <p className="text-xs text-slate-400">
                                {userEmail} •{" "}
                                <span className={`font-semibold ${tier.color}`}>
                                  <Award className="mr-1 inline h-3.5 w-3.5" />
                                  {tier.name}
                                </span>
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("SETTINGS")}
                            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-cyan-400/50 sm:self-auto"
                          >
                            <Settings className="h-3.5 w-3.5 text-cyan-400" />
                            Chỉnh sửa hồ sơ
                          </button>
                        </div>

                        {tier.nextTarget && (
                          <div className="mt-5 space-y-1.5">
                            <div className="flex justify-between text-[11px] text-slate-400">
                              <span>Tiến độ lên hạng {tier.nextName}</span>
                              <span className="tabular-nums text-cyan-300">
                                {formatVND(totalSpent)} / {formatVND(tier.nextTarget)}
                              </span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                                style={{
                                  width: `${Math.min(100, Math.round((totalSpent / tier.nextTarget) * 100))}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 4 Bento Stats Cards */}
                      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
                        {[
                          { label: "Tổng đơn hàng", value: `${orders.length} đơn`, color: "text-cyan-400" },
                          { label: "Tổng giá trị đã đặt", value: formatVND(totalSpent), color: "text-emerald-400" },
                          { label: "Công nợ 70% sắp tới", value: formatVND(remainingPreOrderDebt), color: "text-amber-300" },
                          { label: "Tủ kính & Yêu thích", value: `${collectionItems.length} / ${wishlist.length}`, color: "text-rose-400" },
                        ].map((card) => (
                          <div
                            key={card.label}
                            className="rounded-2xl border border-white/[0.08] bg-[#121620] p-3.5 transition hover:-translate-y-0.5 hover:border-cyan-500/35 sm:p-5"
                          >
                            <p className="truncate text-[11px] text-slate-400 sm:text-xs">{card.label}</p>
                            <p className={`mt-1.5 truncate font-display text-lg font-bold tabular-nums sm:mt-2 sm:text-2xl ${card.color}`}>
                              {card.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Recent / Alert Orders */}
                      <div className="space-y-3">
                        <h2 className="font-display text-base font-bold text-white">
                          Đơn hàng gần đây ({orders.length})
                        </h2>
                        {orders.length === 0 ? (
                          <div className="rounded-2xl border border-white/10 bg-[#121620] p-8 text-center text-xs text-slate-400">
                            Bạn chưa có đơn hàng nào.{" "}
                            <Link href="/products" className="font-bold text-cyan-400 hover:underline">
                              Khám phá bộ sưu tập ngay →
                            </Link>
                          </div>
                        ) : (
                          orders.slice(0, 3).map((o) =>
                            o.order_type === "PRE_ORDER"
                              ? renderPreOrderCard(o)
                              : renderInStockCard(o)
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === "PRE_ORDERS" && (
                    <div className="space-y-4">
                      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
                        <Clock className="h-5 w-5 text-amber-400" />
                        Đơn Pre-order & Công Nợ Cọc 30% ({preOrders.length})
                      </h2>
                      {preOrders.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-[#121620] p-8 text-center text-xs text-slate-400">
                          Bạn chưa có đơn Pre-order nào phù hợp.
                        </div>
                      ) : (
                        preOrders.map(renderPreOrderCard)
                      )}
                    </div>
                  )}

                  {activeTab === "IN_STOCK" && (
                    <div className="space-y-4">
                      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
                        <PackageCheck className="h-5 w-5 text-emerald-400" />
                        Đơn Hàng Có Sẵn ({inStockOrders.length})
                      </h2>
                      {inStockOrders.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-[#121620] p-8 text-center text-xs text-slate-400">
                          Bạn chưa có đơn hàng có sẵn nào phù hợp.
                        </div>
                      ) : (
                        inStockOrders.map(renderInStockCard)
                      )}
                    </div>
                  )}

                  {activeTab === "WISHLIST" && (
                    <div className="space-y-4">
                      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
                        <Heart className="h-5 w-5 text-rose-400" />
                        Bộ Sưu Tập Yêu Thích ({likedProducts.length})
                      </h2>
                      {likedProducts.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-[#121620] p-8 text-center text-xs text-slate-400">
                          Chưa có mô hình yêu thích nào.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-3">
                          {likedProducts.map((p) => (
                            <ProductCard
                              key={p.id}
                              product={p}
                              isWishlisted={true}
                              onToggleWishlist={toggleWishlist}
                              onQuickAdd={addToCart}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "VOUCHERS" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
                          <Ticket className="h-5 w-5 text-cyan-400" />
                          Ví Voucher Đã Lưu ({mySavedVouchers.length})
                        </h2>
                        <Link href="/vouchers" className="text-xs font-semibold text-cyan-400 hover:underline">
                          Săn thêm Voucher →
                        </Link>
                      </div>
                      {mySavedVouchers.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-[#121620] p-8 text-center text-xs text-slate-400">
                          Ví voucher của bạn đang trống.
                        </div>
                      ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                          {mySavedVouchers.map((v) => (
                            <div
                              key={v.id}
                              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121620] p-5"
                            >
                              <div>
                                <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-bold text-cyan-300">
                                  {v.code}
                                </span>
                                <h3 className="mt-3 font-display text-sm font-bold text-white">
                                  {v.title}
                                </h3>
                                <p className="mt-1 text-xs text-slate-400">
                                  Đơn tối thiểu: {formatVND(v.minOrder)} • HSD: {v.expiresAt}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setAppliedVoucherCode(v.code);
                                  navigator.clipboard?.writeText(v.code);
                                  router.push("/cart");
                                }}
                                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-400 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                Áp dụng vào Giỏ hàng
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "COLLECTION" && (
                    <div className="space-y-4">
                      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
                        <Sparkles className="h-5 w-5 text-cyan-400" />
                        Tủ Kính Sưu Tầm Cá Nhân ({collectionItems.length})
                      </h2>
                      {collectionItems.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-[#121620] p-8 text-center text-xs text-slate-400">
                          Các mô hình từ đơn hàng đã hoàn tất sẽ tự động trưng bày tại Tủ Kính của bạn!
                        </div>
                      ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {collectionItems.map((item) => (
                            <div
                              key={item.id}
                              className="overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#121620] p-4 space-y-3"
                            >
                              {item.imageUrl && (
                                <div className="aspect-[4/5] overflow-hidden rounded-xl bg-[#090B10]">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                                </div>
                              )}
                              <div>
                                <p className="font-display text-sm font-bold text-white">{item.name}</p>
                                <p className="text-xs text-slate-400">
                                  {item.variant} • SL: {item.quantity}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "RELEASES" && (
                    <div className="space-y-4">
                      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
                        <CalendarClock className="h-5 w-5 text-amber-400" />
                        Lịch Phát Hành Pre-order Sắp Tới
                      </h2>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {upcomingReleases.map((p) => (
                          <Link
                            key={p.id}
                            href={`/products/${p.slug}`}
                            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#121620] p-3.5 transition hover:border-cyan-400/50"
                          >
                            {p.imageUrl && (
                              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#090B10]">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1 text-xs">
                              <p className="truncate font-bold text-white">{p.name}</p>
                              <p className="text-amber-300">Dự kiến: {p.releaseDate}</p>
                              <p className="text-slate-400">{p.brand}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === "SETTINGS" && (
                    <div className="grid gap-6 lg:grid-cols-12">
                      {/* Profile & Avatar Form */}
                      <form
                        onSubmit={handleSaveProfile}
                        className="space-y-4 rounded-3xl border border-white/10 bg-[#121620] p-6 lg:col-span-7"
                      >
                        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                          <User className="h-5 w-5 text-cyan-400" />
                          Hồ Sơ & Địa Chỉ Mặc Định
                        </h2>

                        <div>
                          <p className="mb-2 text-xs font-medium text-slate-300">Chọn Avatar Collector</p>
                          <div className="flex flex-wrap gap-2.5">
                            {AVATAR_PRESETS.map((av) => (
                              <button
                                key={av.url}
                                type="button"
                                onClick={() => setAvatarUrl(av.url)}
                                className={`overflow-hidden rounded-full border-2 p-0.5 transition ${
                                  avatarUrl === av.url
                                    ? "border-cyan-400 scale-105"
                                    : "border-white/10 opacity-70 hover:opacity-100"
                                }`}
                                title={av.label}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={av.url}
                                  alt={av.label}
                                  className="h-10 w-10 rounded-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="acc-fullname" className="mb-1 block text-xs text-slate-300">
                            Họ và tên
                          </label>
                          <input
                            id="acc-fullname"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="acc-phone" className="mb-1 block text-xs text-slate-300">
                            Số điện thoại
                          </label>
                          <input
                            id="acc-phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="0909123456"
                            className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="acc-address" className="mb-1 block text-xs text-slate-300">
                            Địa chỉ nhận hàng mặc định (tự điền khi Thanh toán)
                          </label>
                          <input
                            id="acc-address"
                            value={defaultAddress}
                            onChange={(e) => setDefaultAddress(e.target.value)}
                            placeholder="Số nhà, đường, quận/huyện, tỉnh/TP"
                            className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>

                        {profileMsg && (
                          <p
                            className={`rounded-xl border px-3 py-2 text-xs ${
                              profileMsg.type === "error"
                                ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            }`}
                          >
                            {profileMsg.text}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={savingProfile}
                          className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
                        >
                          <Save className="h-4 w-4" />
                          {savingProfile ? "Đang lưu..." : "Lưu thay đổi hồ sơ"}
                        </button>
                      </form>

                      {/* Change Password Form */}
                      <form
                        onSubmit={handleChangePassword}
                        className="space-y-4 rounded-3xl border border-white/10 bg-[#121620] p-6 lg:col-span-5"
                      >
                        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                          <KeyRound className="h-5 w-5 text-amber-400" />
                          Đổi Mật Khẩu
                        </h2>

                        <div>
                          <label htmlFor="acc-newpass" className="mb-1 block text-xs text-slate-300">
                            Mật khẩu mới (tối thiểu 6 ký tự)
                          </label>
                          <input
                            id="acc-newpass"
                            type="password"
                            required
                            minLength={6}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label htmlFor="acc-confirmpass" className="mb-1 block text-xs text-slate-300">
                            Xác nhận mật khẩu mới
                          </label>
                          <input
                            id="acc-confirmpass"
                            type="password"
                            required
                            minLength={6}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>

                        {passMsg && (
                          <p
                            className={`rounded-xl border px-3 py-2 text-xs ${
                              passMsg.type === "error"
                                ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            }`}
                          >
                            {passMsg.text}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={savingPass}
                          className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-5 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-400/25 disabled:opacity-50"
                        >
                          {savingPass ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
                        </button>
                      </form>
                    </div>
                  )}
                </>
              )}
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
