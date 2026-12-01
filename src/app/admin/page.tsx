"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tags,
  Users,
  Image as ImageIcon,
  Ticket,
  MessageSquare,
  ArrowLeft,
  Plus,
  Lock,
  Unlock,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import { formatVND, calcDeposit30 } from "@/data/mockProducts";
import { createClient } from "@/lib/supabase/client";

type AdminTab =
  | "DASHBOARD"
  | "PRODUCTS"
  | "ORDERS"
  | "TAXONOMY"
  | "USERS"
  | "BANNERS"
  | "VOUCHERS"
  | "REVIEWS";

interface AdminData {
  products: {
    id: string;
    name: string;
    slug: string;
    scale: string;
    categories: { name: string } | { name: string }[] | null;
    product_variants: { id: string; status: string; price: number; stock_quantity: number }[];
  }[];
  orders: {
    id: string;
    order_code: string;
    order_type: string;
    customer_name: string;
    customer_phone: string;
    total_amount: number;
    deposit_amount: number;
    remaining_amount: number;
    status: string;
  }[];
  profiles: {
    id: string;
    full_name: string;
    phone: string | null;
    role: string;
    is_locked: boolean;
  }[];
  vouchers: {
    id: string;
    code: string;
    title: string;
    applicable_type: string;
    expires_at: string;
  }[];
  banners: { id: string; title: string; position: string; is_active: boolean }[];
  reviews: {
    id: string;
    rating: number | null;
    comment: string;
    admin_reply: string | null;
    status: string;
    products: { name: string } | { name: string }[] | null;
    profiles: { full_name: string } | { full_name: string }[] | null;
  }[];
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("DASHBOARD");
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<{
    status: number;
    message: string;
    userId?: string;
    email?: string;
  } | null>(null);
  const [data, setData] = useState<AdminData | null>(null);

  // Quick Add Product form
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdScale, setNewProdScale] = useState("1/7");
  const [newProdStatus, setNewProdStatus] = useState<"IN_STOCK" | "PRE_ORDER">("PRE_ORDER");
  const [newProdPrice, setNewProdPrice] = useState("4500000");
  const [newProdStock, setNewProdStock] = useState("10");

  // Quick Add Voucher form
  const [showAddVoucher, setShowAddVoucher] = useState(false);
  const [newVoucherCode, setNewVoucherCode] = useState("");
  const [newVoucherTitle, setNewVoucherTitle] = useState("");
  const [newVoucherValue, setNewVoucherValue] = useState("100000");

  // Quick Add Banner & Review Reply states
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [newBannerTitle, setNewBannerTitle] = useState("");
  const [newBannerSub, setNewBannerSub] = useState("");
  const [newBannerLink, setNewBannerLink] = useState("/products");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin");
      const json = await res.json();
      if (!res.ok) {
        setAuthError({
          status: res.status,
          message: json.error ?? "Không có quyền truy cập",
          userId: json.userId,
          email: json.email,
        });
        setData(null);
      } else {
        setAuthError(null);
        setData(json);
      }
    } catch {
      setAuthError({ status: 500, message: "Lỗi kết nối máy chủ." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const sendPatch = async (payload: Record<string, unknown>) => {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    await loadAdminData();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug =
      newProdName
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-4);

    await sendPatch({
      action: "CREATE_PRODUCT",
      name: newProdName,
      slug,
      scale: newProdScale,
      categoryId: data?.categories[0]?.id,
      brandId: data?.brands[0]?.id,
      status: newProdStatus,
      price: Number(newProdPrice),
      stock: Number(newProdStock),
    });
    setNewProdName("");
    setShowAddProduct(false);
  };

  const handleCreateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendPatch({
      action: "CREATE_VOUCHER",
      code: newVoucherCode,
      title: newVoucherTitle,
      discountType: "FIXED",
      discountValue: Number(newVoucherValue),
      minOrder: 1000000,
      applicableType: "ALL",
    });
    setNewVoucherCode("");
    setNewVoucherTitle("");
    setShowAddVoucher(false);
  };

  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const handleUploadImage = async (productId: string, file: File) => {
    setUploadingId(productId);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() ?? "jpg";
      const filePath = `${productId}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, { upsert: true });
      if (uploadErr) {
        alert("Lỗi upload ảnh (hãy chạy storage_setup.sql trên Supabase): " + uploadErr.message);
        return;
      }
      const { data: pub } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);
      await sendPatch({
        action: "SAVE_PRODUCT_IMAGE",
        productId,
        imageUrl: pub.publicUrl,
      });
    } finally {
      setUploadingId(null);
    }
  };

  const menuItems: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: "DASHBOARD", label: "Tổng quan", icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: "PRODUCTS", label: "Sản phẩm & Kho", icon: <Package className="h-4 w-4" /> },
    { key: "ORDERS", label: "Đơn hàng & Pre-order", icon: <ShoppingCart className="h-4 w-4" /> },
    { key: "TAXONOMY", label: "Danh mục & Hãng", icon: <Tags className="h-4 w-4" /> },
    { key: "USERS", label: "Tài khoản", icon: <Users className="h-4 w-4" /> },
    { key: "BANNERS", label: "Banner Showcase", icon: <ImageIcon className="h-4 w-4" /> },
    { key: "VOUCHERS", label: "Voucher giảm giá", icon: <Ticket className="h-4 w-4" /> },
    { key: "REVIEWS", label: "Đánh giá & Bình luận", icon: <MessageSquare className="h-4 w-4" /> },
  ];

  const totalRevenue =
    data?.orders.reduce((s, o) => s + o.total_amount, 0) ?? 0;
  const totalDepositHeld =
    data?.orders
      .filter((o) => o.order_type === "PRE_ORDER")
      .reduce((s, o) => s + o.deposit_amount, 0) ?? 0;

  return (
    <div className="flex min-h-screen bg-[#090B10] text-slate-100">
      {/* Admin Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0D1017] p-4 md:flex">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-cyan-400/35 bg-[#121620] p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-animode.png"
              alt="AniMode Admin"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <span className="font-display text-base font-bold text-white">
              AniMode <span className="text-cyan-400">Admin</span>
            </span>
            <p className="text-[10px] text-slate-400">Live Supabase Control</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {menuItems.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setActiveTab(m.key)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                activeTab === m.key
                  ? "border border-cyan-500/30 bg-cyan-500/15 text-cyan-300"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </nav>

        <Link
          href="/"
          className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Về Storefront</span>
        </Link>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 lg:p-8">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
          </div>
        ) : authError ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-amber-400/30 bg-[#121620] p-8 space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <ShieldAlert className="h-7 w-7" />
              <h1 className="font-display text-xl font-bold text-white">
                Cần Quyền ADMIN Để Truy Cập
              </h1>
            </div>
            <p className="text-xs text-slate-300">{authError.message}</p>

            {authError.status === 401 ? (
              <Link
                href="/auth/login"
                className="inline-flex rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950"
              >
                Đăng nhập tài khoản trước →
              </Link>
            ) : (
              <div className="space-y-2 rounded-xl border border-white/10 bg-[#090B10] p-4 text-xs">
                <p className="text-slate-300">
                  Để cấp quyền Admin cho tài khoản{" "}
                  <strong className="text-cyan-400">{authError.email}</strong>, chạy dòng SQL này trong Supabase SQL Editor rồi tải lại trang:
                </p>
                <pre className="overflow-x-auto rounded-lg bg-black/60 p-3 text-[11px] text-emerald-300">
                  {`UPDATE public.profiles SET role = 'ADMIN' WHERE id = '${authError.userId}';`}
                </pre>
              </div>
            )}
          </div>
        ) : data ? (
          <>
            {activeTab === "DASHBOARD" && (
              <div className="space-y-6">
                <h1 className="font-display text-2xl font-bold text-white">
                  Tổng Quan Hệ Thống AniMode (Live DB)
                </h1>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: "Tổng giá trị đơn",
                      value: formatVND(totalRevenue),
                      sub: `${data.orders.length} đơn hàng`,
                      color: "text-cyan-400",
                    },
                    {
                      label: "Tiền cọc 30% Pre-order",
                      value: formatVND(totalDepositHeld),
                      sub: `${data.orders.filter((o) => o.order_type === "PRE_ORDER").length} đơn Pre-order`,
                      color: "text-amber-400",
                    },
                    {
                      label: "Mô hình đang bán",
                      value: `${data.products.length} mẫu`,
                      sub: `${data.categories.length} dòng • ${data.brands.length} hãng`,
                      color: "text-emerald-400",
                    },
                    {
                      label: "Thành viên đăng ký",
                      value: `${data.profiles.length} user`,
                      sub: "100% xác thực tài khoản",
                      color: "text-purple-400",
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-white/10 bg-[#121620] p-5"
                    >
                      <p className="text-xs text-slate-400">{kpi.label}</p>
                      <p className={`mt-2 font-display text-2xl font-bold tabular-nums ${kpi.color}`}>
                        {kpi.value}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">{kpi.sub}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "PRODUCTS" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-2xl font-bold text-white">
                    Quản Lý Sản Phẩm ({data.products.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(!showAddProduct)}
                    className="flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950"
                  >
                    <Plus className="h-4 w-4" />
                    Thêm mô hình mới
                  </button>
                </div>

                {showAddProduct && (
                  <form
                    onSubmit={handleCreateProduct}
                    className="grid gap-3 rounded-2xl border border-cyan-500/30 bg-[#121620] p-5 sm:grid-cols-2"
                  >
                    <input
                      required
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder="Tên mô hình (vd: Luffy Gear 5 1/6)"
                      className="sm:col-span-2 rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={newProdScale}
                      onChange={(e) => setNewProdScale(e.target.value)}
                      placeholder="Tỉ lệ (1/7, MG 1/100...)"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={newProdStatus}
                      onChange={(e) =>
                        setNewProdStatus(e.target.value as "IN_STOCK" | "PRE_ORDER")
                      }
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    >
                      <option value="PRE_ORDER">PRE_ORDER (Cọc 30%)</option>
                      <option value="IN_STOCK">IN_STOCK (Có sẵn)</option>
                    </select>
                    <input
                      type="number"
                      required
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      placeholder="Giá bán (VND)"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      required
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(e.target.value)}
                      placeholder="Số lượng tồn / slot"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 rounded-xl bg-cyan-400 py-2.5 text-xs font-bold text-slate-950"
                    >
                      Lưu lên Supabase
                    </button>
                  </form>
                )}

                <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#121620]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-slate-400">
                      <tr>
                        <th className="p-4">Sản phẩm</th>
                        <th className="p-4">Tỉ lệ</th>
                        <th className="p-4">Trạng thái</th>
                        <th className="p-4">Giá / Cọc 30%</th>
                        <th className="p-4">Tồn / Slot</th>
                        <th className="p-4">Ảnh thật</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {data.products.map((p) => {
                        const v = p.product_variants[0];
                        return (
                          <tr key={p.id} className="hover:bg-white/[0.02]">
                            <td className="p-4 font-semibold text-white">{p.name}</td>
                            <td className="p-4 text-slate-300">{p.scale}</td>
                            <td className="p-4">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                  v?.status === "IN_STOCK"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "bg-amber-400/20 text-amber-300"
                                }`}
                              >
                                {v?.status ?? "N/A"}
                              </span>
                            </td>
                            <td className="p-4 tabular-nums">
                              <span className="text-white">
                                {formatVND(v?.price ?? 0)}
                              </span>
                              {v?.status === "PRE_ORDER" && (
                                <span className="block text-[11px] text-amber-300">
                                  Cọc: {formatVND(calcDeposit30(v.price))}
                                </span>
                              )}
                            </td>
                            <td className="p-4 tabular-nums text-slate-300">
                              {v?.stock_quantity ?? 0}
                            </td>
                            <td className="p-4">
                              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/20">
                                {uploadingId === p.id ? "Đang tải..." : "Upload ảnh"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleUploadImage(p.id, f);
                                  }}
                                />
                              </label>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "ORDERS" && (
              <div className="space-y-5">
                <h1 className="font-display text-2xl font-bold text-white">
                  Quản Lý Đơn Hàng & Pre-order ({data.orders.length})
                </h1>
                <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-3">
                  {data.orders.length === 0 ? (
                    <p className="text-xs text-slate-400">Chưa có đơn hàng nào.</p>
                  ) : (
                    data.orders.map((o) => (
                      <div
                        key={o.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#090B10] p-4 sm:flex-row sm:items-center text-xs"
                      >
                        <div>
                          <span className="font-bold text-cyan-400">{o.order_code}</span> •{" "}
                          <span className="text-white">{o.customer_name}</span> ({o.customer_phone})
                          <p className="mt-0.5 text-slate-400 tabular-nums">
                            Tổng: {formatVND(o.total_amount)} • Cọc: {formatVND(o.deposit_amount)} • Còn lại: {formatVND(o.remaining_amount)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 font-bold text-amber-300">
                            {o.status}
                          </span>
                          {o.order_type === "PRE_ORDER" && o.status === "PENDING_PAYMENT" && (
                            <button
                              type="button"
                              onClick={() =>
                                sendPatch({
                                  action: "UPDATE_ORDER_STATUS",
                                  orderId: o.id,
                                  status: "DEPOSIT_PAID",
                                })
                              }
                              className="rounded-lg bg-emerald-400 px-3 py-1 font-bold text-slate-950"
                            >
                              Xác nhận đã cọc 30%
                            </button>
                          )}
                          {o.order_type === "PRE_ORDER" && o.status === "DEPOSIT_PAID" && (
                            <button
                              type="button"
                              onClick={() =>
                                sendPatch({
                                  action: "UPDATE_ORDER_STATUS",
                                  orderId: o.id,
                                  status: "ARRIVED_NOTIFY",
                                })
                              }
                              className="rounded-lg bg-cyan-400 px-3 py-1 font-bold text-slate-950"
                            >
                              Báo hàng đã về (Thu 70%)
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "TAXONOMY" && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-bold text-white">
                  Danh Mục & Hãng ({data.categories.length} dòng • {data.brands.length} hãng)
                </h1>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 text-xs space-y-2">
                    <h2 className="font-bold text-cyan-400">Dòng mô hình</h2>
                    {data.categories.map((c) => (
                      <p key={c.id} className="text-slate-200">• {c.name}</p>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 text-xs space-y-2">
                    <h2 className="font-bold text-cyan-400">Hãng sản xuất</h2>
                    {data.brands.map((b) => (
                      <p key={b.id} className="text-slate-200">• {b.name}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "USERS" && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-bold text-white">
                  Quản Lý Tài Khoản ({data.profiles.length})
                </h1>
                <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-3 text-xs">
                  {data.profiles.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#090B10] p-4"
                    >
                      <div>
                        <p className="font-bold text-white">{u.full_name}</p>
                        <p className="text-slate-400">Role: {u.role}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          sendPatch({
                            action: "TOGGLE_USER_LOCK",
                            targetUserId: u.id,
                            isLocked: !u.is_locked,
                          })
                        }
                        className={`flex items-center gap-1 rounded-lg border px-3 py-1 font-semibold ${
                          u.is_locked
                            ? "border-emerald-500/30 text-emerald-300"
                            : "border-rose-500/30 text-rose-300"
                        }`}
                      >
                        {u.is_locked ? (
                          <>
                            <Unlock className="h-3 w-3" /> Mở khóa
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" /> Khóa
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "BANNERS" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-2xl font-bold text-white">
                    Quản Lý Banner ({data.banners.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() => setShowAddBanner(!showAddBanner)}
                    className="flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950"
                  >
                    <Plus className="h-4 w-4" />
                    Thêm Banner
                  </button>
                </div>

                {showAddBanner && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await sendPatch({
                        action: "CREATE_BANNER",
                        title: newBannerTitle,
                        subtitle: newBannerSub,
                        linkUrl: newBannerLink,
                        position: "PROMO_STRIP",
                      });
                      setNewBannerTitle("");
                      setNewBannerSub("");
                      setShowAddBanner(false);
                    }}
                    className="grid gap-3 rounded-2xl border border-cyan-500/30 bg-[#121620] p-5 sm:grid-cols-3"
                  >
                    <input
                      required
                      value={newBannerTitle}
                      onChange={(e) => setNewBannerTitle(e.target.value)}
                      placeholder="Tiêu đề banner"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={newBannerSub}
                      onChange={(e) => setNewBannerSub(e.target.value)}
                      placeholder="Mô tả phụ / Khuyến mãi"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <input
                      value={newBannerLink}
                      onChange={(e) => setNewBannerLink(e.target.value)}
                      placeholder="Link đích (vd: /vouchers)"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-3 rounded-xl bg-cyan-400 py-2.5 text-xs font-bold text-slate-950"
                    >
                      Lưu Banner lên Supabase
                    </button>
                  </form>
                )}

                <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-3 text-xs">
                  {data.banners.length === 0 ? (
                    <p className="text-slate-400">
                      Chưa có banner tùy chỉnh trong DB (hãy chạy seed_45_products.sql hoặc bấm Thêm Banner).
                    </p>
                  ) : (
                    data.banners.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#090B10] p-4"
                      >
                        <div>
                          <p className="font-bold text-white">{b.title}</p>
                          <p className="text-slate-400">Vị trí: {b.position}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            sendPatch({
                              action: "TOGGLE_BANNER",
                              bannerId: b.id,
                              isActive: !b.is_active,
                            })
                          }
                          className={`rounded-lg px-3 py-1 font-bold ${
                            b.is_active
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-slate-700/40 text-slate-400"
                          }`}
                        >
                          {b.is_active ? "Đang hiện" : "Đã ẩn"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "VOUCHERS" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-2xl font-bold text-white">
                    Quản Lý Voucher ({data.vouchers.length})
                  </h1>
                  <button
                    type="button"
                    onClick={() => setShowAddVoucher(!showAddVoucher)}
                    className="flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950"
                  >
                    <Plus className="h-4 w-4" />
                    Tạo Voucher mới
                  </button>
                </div>

                {showAddVoucher && (
                  <form
                    onSubmit={handleCreateVoucher}
                    className="grid gap-3 rounded-2xl border border-cyan-500/30 bg-[#121620] p-5 sm:grid-cols-3"
                  >
                    <input
                      required
                      value={newVoucherCode}
                      onChange={(e) => setNewVoucherCode(e.target.value)}
                      placeholder="Mã (vd: SALE150)"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <input
                      required
                      value={newVoucherTitle}
                      onChange={(e) => setNewVoucherTitle(e.target.value)}
                      placeholder="Tiêu đề ưu đãi"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      required
                      value={newVoucherValue}
                      onChange={(e) => setNewVoucherValue(e.target.value)}
                      placeholder="Số tiền giảm (VND)"
                      className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-3 rounded-xl bg-cyan-400 py-2.5 text-xs font-bold text-slate-950"
                    >
                      Tạo Voucher trên Supabase
                    </button>
                  </form>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  {data.vouchers.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-2xl border border-white/10 bg-[#121620] p-4 text-xs"
                    >
                      <span className="font-bold text-cyan-400">{v.code}</span>
                      <p className="mt-1 font-semibold text-white">{v.title}</p>
                      <p className="mt-1 text-slate-400">Áp dụng: {v.applicable_type}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "REVIEWS" && (
              <div className="space-y-4">
                <h1 className="font-display text-2xl font-bold text-white">
                  Quản Lý Đánh Giá & Bình Luận ({data.reviews.length})
                </h1>
                <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-4 text-xs">
                  {data.reviews.length === 0 ? (
                    <p className="text-slate-400">
                      Chưa có bình luận nào từ khách hàng.
                    </p>
                  ) : (
                    data.reviews.map((r) => {
                      const prodName = Array.isArray(r.products)
                        ? r.products[0]?.name
                        : r.products?.name;
                      const authorName = Array.isArray(r.profiles)
                        ? r.profiles[0]?.full_name
                        : r.profiles?.full_name;
                      return (
                        <div
                          key={r.id}
                          className="space-y-2.5 rounded-xl border border-white/[0.07] bg-[#090B10] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-white">
                                {authorName ?? "Thành viên AniMode"}
                              </span>{" "}
                              <span className="text-cyan-400">
                                • {prodName ?? "Sản phẩm"}
                              </span>
                              {r.rating && (
                                <span className="ml-2 text-amber-400">
                                  {"★".repeat(r.rating)}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                sendPatch({
                                  action: "TOGGLE_REVIEW_STATUS",
                                  reviewId: r.id,
                                  status:
                                    r.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED",
                                })
                              }
                              className={`rounded-lg px-2.5 py-1 font-bold ${
                                r.status === "PUBLISHED"
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-rose-500/20 text-rose-300"
                              }`}
                            >
                              {r.status === "PUBLISHED" ? "Đang hiện" : "Đã ẩn"}
                            </button>
                          </div>

                          <p className="text-slate-300">{r.comment}</p>

                          {r.admin_reply && (
                            <p className="rounded-lg border-l-2 border-cyan-400 bg-cyan-500/10 p-2 text-cyan-200">
                              <strong>Shop đã trả lời:</strong> {r.admin_reply}
                            </p>
                          )}

                          <div className="flex gap-2 pt-1">
                            <input
                              value={replyDrafts[r.id] ?? ""}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [r.id]: e.target.value,
                                }))
                              }
                              placeholder="Nhập câu trả lời của Shop AniMode..."
                              className="flex-1 rounded-lg border border-white/10 bg-[#121620] px-3 py-1.5 text-white"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                const text = replyDrafts[r.id]?.trim();
                                if (!text) return;
                                await sendPatch({
                                  action: "REPLY_REVIEW",
                                  reviewId: r.id,
                                  reply: text,
                                });
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [r.id]: "",
                                }));
                              }}
                              className="rounded-lg bg-cyan-400 px-3 py-1.5 font-bold text-slate-950"
                            >
                              Gửi trả lời
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
