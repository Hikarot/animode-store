"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  Pencil,
  Trash2,
  Search,
  Check,
  X,
  Star,
  Layers,
  Bell,
  Copy,
  TrendingUp,
  Wallet,
  Clock,
} from "lucide-react";
import { ALL_MOCK_PRODUCTS, formatVND, calcDeposit30 } from "@/data/mockProducts";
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

const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Chờ thanh toán",
  DEPOSIT_PAID: "Đã cọc 30%",
  PROCESSING: "Đang xử lý",
  ARRIVED_NOTIFY: "Hàng về (Chờ 70%)",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
};

interface AdminData {
  currentUserId?: string;
  products: {
    id: string;
    name: string;
    slug: string;
    scale: string;
    description?: string | null;
    material?: string | null;
    dimensions?: string | null;
    release_date_text?: string | null;
    category_id?: string | null;
    brand_id?: string | null;
    categories: { name: string } | { name: string }[] | null;
    product_variants: {
      id: string;
      variant_name?: string;
      status: string;
      price: number;
      stock_quantity: number;
    }[];
    product_images?: {
      id: string;
      image_url: string;
      is_primary: boolean;
      sort_order: number;
    }[];
  }[];
  orders: {
    id: string;
    order_code: string;
    order_type: string;
    customer_name: string;
    customer_phone: string;
    shipping_address?: { address?: string } | null;
    total_amount: number;
    deposit_amount: number;
    paid_amount?: number;
    remaining_amount: number;
    status: string;
    note?: string | null;
    created_at?: string;
    order_items?: {
      id: string;
      product_name_snapshot: string;
      variant_name_snapshot: string;
      quantity: number;
      unit_price?: number;
    }[];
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
    discount_type?: string;
    discount_value?: number;
    min_order_amount?: number;
    applicable_type: string;
    expires_at: string;
    is_active?: boolean;
  }[];
  banners: {
    id: string;
    title: string;
    subtitle?: string | null;
    link_url?: string | null;
    position: string;
    is_active: boolean;
  }[];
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
  } | null>(null);
  const [data, setData] = useState<AdminData | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // V25 Global Command Search, Notifications, Quick Create & Master-Detail Order Selection
  const [globalSearch, setGlobalSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showQuickCreate, setShowQuickCreate] = useState(false);

  // Products filter/pagination/edit
  const [prodQuery, setProdQuery] = useState("");
  const [prodPage, setProdPage] = useState(1);
  const [editingProduct, setEditingProduct] = useState<{
    productId: string;
    variantId: string;
    name: string;
    scale: string;
    categoryId: string;
    brandId: string;
    status: string;
    price: string;
    stock: string;
  } | null>(null);

  // Taxonomy state
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newBrandName, setNewBrandName] = useState("");
  const [editingCat, setEditingCat] = useState<{ id: string; name: string } | null>(null);
  const [editingBrand, setEditingBrand] = useState<{ id: string; name: string } | null>(null);

  // Banner / Voucher editing state
  const [editingBanner, setEditingBanner] = useState<{
    id: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    linkUrl: string;
    position: string;
  } | null>(null);
  const [editingVoucher, setEditingVoucher] = useState<{
    id: string;
    title: string;
    discountValue: string;
  } | null>(null);

  // Quick Add Product form
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdScale, setNewProdScale] = useState("1/7");
  const [newProdCategoryId, setNewProdCategoryId] = useState("");
  const [newProdBrandId, setNewProdBrandId] = useState("");
  const [newProdStatus, setNewProdStatus] = useState<"IN_STOCK" | "PRE_ORDER">("PRE_ORDER");
  const [newProdPrice, setNewProdPrice] = useState("4500000");
  const [newProdStock, setNewProdStock] = useState("10");
  const [newProdImageUrl, setNewProdImageUrl] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");

  // Product Media & Variant Manager
  const [managingProductId, setManagingProductId] = useState<string | null>(null);
  const [galleryImageUrlInput, setGalleryImageUrlInput] = useState("");
  const [uploadAsPrimary, setUploadAsPrimary] = useState(false);
  const [newVarName, setNewVarName] = useState("");
  const [newVarStatus, setNewVarStatus] = useState<"IN_STOCK" | "PRE_ORDER">("IN_STOCK");
  const [newVarPrice, setNewVarPrice] = useState("4500000");
  const [newVarStock, setNewVarStock] = useState("5");

  // Quick Add Voucher form
  const [showAddVoucher, setShowAddVoucher] = useState(false);
  const [newVoucherCode, setNewVoucherCode] = useState("");
  const [newVoucherTitle, setNewVoucherTitle] = useState("");
  const [newVoucherType, setNewVoucherType] = useState<"FIXED" | "PERCENT">("FIXED");
  const [newVoucherValue, setNewVoucherValue] = useState("100000");
  const [newVoucherMinOrder, setNewVoucherMinOrder] = useState("1000000");
  const [newVoucherScope, setNewVoucherScope] = useState<"ALL" | "IN_STOCK" | "PRE_ORDER">("ALL");

  // Quick Add Banner & Review Reply states
  const [showAddBanner, setShowAddBanner] = useState(false);
  const [newBannerTitle, setNewBannerTitle] = useState("");
  const [newBannerSub, setNewBannerSub] = useState("");
  const [newBannerImageUrl, setNewBannerImageUrl] = useState("/images/products/gojo-shibuya.jpg");
  const [newBannerLink, setNewBannerLink] = useState("/products");
  const [newBannerPosition, setNewBannerPosition] = useState<"PROMO_STRIP" | "HERO">("PROMO_STRIP");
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
    if (isSubmitting) return false;
    setActionFeedback(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setActionFeedback({
          type: "error",
          text: json.error ?? "Thao tác thất bại.",
        });
        return false;
      }
      setActionFeedback({
        type: "success",
        text: json.note ?? "Đã cập nhật thành công.",
      });
      await loadAdminData();
      return true;
    } catch {
      setActionFeedback({ type: "error", text: "Lỗi kết nối máy chủ." });
      return false;
    } finally {
      setIsSubmitting(false);
    }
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

    const ok = await sendPatch({
      action: "CREATE_PRODUCT",
      name: newProdName,
      slug,
      scale: newProdScale,
      categoryId: newProdCategoryId || data?.categories[0]?.id,
      brandId: newProdBrandId || data?.brands[0]?.id,
      status: newProdStatus,
      price: Number(newProdPrice),
      stock: Number(newProdStock),
      imageUrl: newProdImageUrl.trim() || undefined,
      description: newProdDesc.trim() || undefined,
    });
    if (ok) {
      setNewProdName("");
      setNewProdImageUrl("");
      setNewProdDesc("");
      setShowAddProduct(false);
    }
  };

  const handleCreateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await sendPatch({
      action: "CREATE_VOUCHER",
      code: newVoucherCode,
      title: newVoucherTitle,
      discountType: newVoucherType,
      discountValue: Number(newVoucherValue),
      minOrder: Number(newVoucherMinOrder) || 0,
      applicableType: newVoucherScope,
    });
    if (ok) {
      setNewVoucherCode("");
      setNewVoucherTitle("");
      setShowAddVoucher(false);
    }
  };

  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const handleUploadImage = async (productId: string, file: File, isPrimary = true) => {
    setUploadingId(productId);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() ?? "jpg";
      const filePath = `${productId}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, { upsert: true });
      if (uploadErr) {
        setActionFeedback({
          type: "error",
          text:
            "Lỗi upload ảnh (hãy kiểm tra bucket product-images trên Supabase): " +
            uploadErr.message,
        });
        return;
      }
      const { data: pub } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);
      await sendPatch({
        action: "SAVE_PRODUCT_IMAGE",
        productId,
        imageUrl: pub.publicUrl,
        isPrimary,
      });
    } finally {
      setUploadingId(null);
    }
  };

  const attentionOrders = useMemo(
    () =>
      (data?.orders ?? []).filter(
        (o) => o.status === "PENDING_PAYMENT" || o.status === "ARRIVED_NOTIFY"
      ),
    [data?.orders]
  );

  const unrepliedReviews = useMemo(
    () => (data?.reviews ?? []).filter((r) => !r.admin_reply).length,
    [data?.reviews]
  );

  const menuItems: {
    key: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { key: "DASHBOARD", label: "Tổng quan", icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: "PRODUCTS", label: "Sản phẩm & Kho", icon: <Package className="h-4 w-4" /> },
    {
      key: "ORDERS",
      label: "Đơn hàng & Pre-order",
      icon: <ShoppingCart className="h-4 w-4" />,
      badge: attentionOrders.length,
    },
    { key: "TAXONOMY", label: "Danh mục & Hãng", icon: <Tags className="h-4 w-4" /> },
    { key: "USERS", label: "Tài khoản", icon: <Users className="h-4 w-4" /> },
    { key: "BANNERS", label: "Banner Showcase", icon: <ImageIcon className="h-4 w-4" /> },
    { key: "VOUCHERS", label: "Voucher giảm giá", icon: <Ticket className="h-4 w-4" /> },
    {
      key: "REVIEWS",
      label: "Đánh giá & Bình luận",
      icon: <MessageSquare className="h-4 w-4" />,
      badge: unrepliedReviews,
    },
  ];

  const activeOrders = useMemo(
    () => (data?.orders ?? []).filter((o) => o.status !== "CANCELLED"),
    [data?.orders]
  );
  const totalRevenue = activeOrders.reduce((s, o) => s + o.total_amount, 0);
  const totalCollected = activeOrders.reduce((s, o) => s + (o.paid_amount ?? 0), 0);
  const totalRemainingDebt = activeOrders.reduce(
    (s, o) => s + Math.max(0, o.total_amount - (o.paid_amount ?? 0)),
    0
  );
  const collectedPct =
    totalRevenue > 0 ? Math.round((totalCollected / totalRevenue) * 100) : 0;

  const filteredOrders = useMemo(() => {
    const gq = globalSearch.trim().toLowerCase();
    return (data?.orders ?? []).filter((o) => {
      if (orderStatusFilter !== "ALL" && o.status !== orderStatusFilter) return false;
      if (gq) {
        const hit =
          o.order_code.toLowerCase().includes(gq) ||
          o.customer_name.toLowerCase().includes(gq) ||
          o.customer_phone.toLowerCase().includes(gq);
        if (!hit) return false;
      }
      return true;
    });
  }, [data?.orders, orderStatusFilter, globalSearch]);

  const selectedOrder =
    filteredOrders.find((o) => o.id === selectedOrderId) ?? filteredOrders[0] ?? null;

  const renderOrderDetailCard = (o: AdminData["orders"][number] | null) => {
    if (!o) {
      return (
        <div className="flex h-64 items-center justify-center rounded-3xl border border-white/10 bg-[#121620] p-6 text-xs text-slate-400">
          Chọn một đơn hàng bên trái để xem phiếu chi tiết & duyệt trạng thái.
        </div>
      );
    }

    return (
      <div className="space-y-4 rounded-3xl border border-cyan-500/30 bg-gradient-to-b from-[#161B28] to-[#0D1017] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold text-cyan-400">
                {o.order_code}
              </span>
              <button
                type="button"
                aria-label="Sao chép mã đơn"
                onClick={() => {
                  navigator.clipboard?.writeText(o.order_code);
                  setActionFeedback({ type: "success", text: `Đã copy mã ${o.order_code}` });
                }}
                className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-400 hover:text-white"
              >
                <Copy className="h-3 w-3" />
              </button>
            </div>
            <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">
              {o.order_type === "PRE_ORDER" ? "Đơn Pre-order (Cọc 30%)" : "Đơn Có sẵn"}
            </p>
          </div>
          <span className="rounded-lg border border-amber-400/30 bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
            {ORDER_STATUS_LABELS[o.status] ?? o.status}
          </span>
        </div>

        {/* Customer Info */}
        <div className="space-y-1 rounded-2xl border border-white/[0.06] bg-[#090B10] p-3.5 text-xs">
          <p className="font-bold text-white">
            {o.customer_name} • <span className="text-cyan-300">{o.customer_phone}</span>
          </p>
          <p className="text-slate-400">
            Địa chỉ: {o.shipping_address?.address ?? "Chưa cập nhật"}
          </p>
          {o.note && (
            <p className="pt-1 text-[11px] text-amber-300/90">Ghi chú: {o.note}</p>
          )}
        </div>

        {/* Line Items */}
        <div className="space-y-2 rounded-2xl border border-white/[0.06] bg-[#090B10] p-3.5 text-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Danh sách mô hình
          </p>
          {o.order_items && o.order_items.length > 0 ? (
            o.order_items.map((it) => (
              <div key={it.id} className="flex justify-between gap-2 text-slate-200">
                <span className="truncate">
                  {it.quantity}× {it.product_name_snapshot}{" "}
                  <span className="text-slate-500">({it.variant_name_snapshot})</span>
                </span>
                {typeof it.unit_price === "number" && (
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatVND(it.unit_price * it.quantity)}
                  </span>
                )}
              </div>
            ))
          ) : (
            <p className="text-slate-500">Không có chi tiết sản phẩm.</p>
          )}
        </div>

        {/* Totals */}
        <div className="space-y-1.5 border-t border-white/10 pt-3 text-xs tabular-nums">
          <div className="flex justify-between text-slate-300">
            <span>Tổng giá trị đơn</span>
            <span className="font-bold text-white">{formatVND(o.total_amount)}</span>
          </div>
          {o.order_type === "PRE_ORDER" && (
            <div className="flex justify-between text-amber-300">
              <span>Yêu cầu cọc 30%</span>
              <span>{formatVND(o.deposit_amount)}</span>
            </div>
          )}
          <div className="flex justify-between text-emerald-400">
            <span>Đã thu thực tế</span>
            <span className="font-bold">{formatVND(o.paid_amount ?? 0)}</span>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-1.5 text-sm font-bold text-cyan-300">
            <span>Còn phải thu</span>
            <span>{formatVND(Math.max(0, o.total_amount - (o.paid_amount ?? 0)))}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          {o.order_type === "PRE_ORDER" && o.status === "PENDING_PAYMENT" && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() =>
                sendPatch({
                  action: "UPDATE_ORDER_STATUS",
                  orderId: o.id,
                  status: "DEPOSIT_PAID",
                })
              }
              className="flex-1 rounded-xl bg-emerald-400 px-3 py-2 font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
            >
              Xác nhận đã cọc 30%
            </button>
          )}
          {o.order_type === "PRE_ORDER" && o.status === "DEPOSIT_PAID" && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() =>
                sendPatch({
                  action: "UPDATE_ORDER_STATUS",
                  orderId: o.id,
                  status: "ARRIVED_NOTIFY",
                })
              }
              className="flex-1 rounded-xl bg-cyan-400 px-3 py-2 font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
            >
              Báo hàng đã về (Thu 70%)
            </button>
          )}
          {o.order_type === "PRE_ORDER" && o.status === "ARRIVED_NOTIFY" && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() =>
                sendPatch({
                  action: "UPDATE_ORDER_STATUS",
                  orderId: o.id,
                  status: "COMPLETED",
                })
              }
              className="flex-1 rounded-xl bg-emerald-400 px-3 py-2 font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
            >
              Xác nhận thu 70% & Hoàn tất
            </button>
          )}
          {o.order_type === "IN_STOCK" &&
            (o.status === "PENDING_PAYMENT" || o.status === "PROCESSING") && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  sendPatch({
                    action: "UPDATE_ORDER_STATUS",
                    orderId: o.id,
                    status: "COMPLETED",
                  })
                }
                className="flex-1 rounded-xl bg-emerald-400 px-3 py-2 font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
              >
                Hoàn tất giao hàng
              </button>
            )}
          {o.status !== "COMPLETED" && o.status !== "CANCELLED" && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                if (confirm(`Hủy đơn ${o.order_code}?`)) {
                  sendPatch({
                    action: "UPDATE_ORDER_STATUS",
                    orderId: o.id,
                    status: "CANCELLED",
                  });
                }
              }}
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
            >
              Hủy đơn
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#090B10] text-slate-100 p-3 sm:p-5">
      <div className="mx-auto flex max-w-[1500px] gap-4 lg:gap-5">
        {/* V25 SLIM FLOATING ICON RAIL (Desktop) */}
        <aside className="sticky top-5 hidden h-[calc(100vh-2.5rem)] w-[70px] shrink-0 flex-col items-center justify-between rounded-3xl border border-white/10 bg-[#121620]/90 py-4 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-xl md:flex">
          <Link
            href="/"
            title="AniMode Storefront"
            className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#090B10] p-1"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-animode.png"
              alt="AniMode Admin"
              className="h-full w-full object-contain"
            />
          </Link>

          <nav className="flex flex-col items-center gap-2">
            {menuItems.map((m) => {
              const active = activeTab === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  title={m.label}
                  aria-label={m.label}
                  onClick={() => setActiveTab(m.key)}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-2xl transition ${
                    active
                      ? "bg-cyan-400 text-slate-950 shadow-[0_0_24px_-4px_rgba(6,182,212,0.65)]"
                      : "text-slate-400 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  {m.icon}
                  {m.badge !== undefined && m.badge > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {m.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <Link
            href="/"
            title="Về Storefront"
            aria-label="Về Storefront"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </aside>

        {/* MAIN WORKSPACE */}
        <div className="min-w-0 flex-1 space-y-5 pb-20">
          {/* V25 TOP GLASS COMMAND BAR */}
          <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/10 bg-[#121620]/90 px-4 py-3 backdrop-blur-xl sm:px-6">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="font-display text-base font-bold text-white sm:text-lg">
                  AniMode <span className="text-cyan-400">Admin V25</span>
                </h1>
                <p className="text-[11px] text-slate-400">Live Supabase Control</p>
              </div>
            </div>

            {/* Global Command Search */}
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  if (activeTab === "PRODUCTS") {
                    setProdQuery(e.target.value);
                    setProdPage(1);
                  }
                }}
                placeholder="Tìm nhanh mã đơn, tên khách, mô hình..."
                className="w-full rounded-2xl border border-white/10 bg-[#090B10]/90 py-2 pl-9 pr-4 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative">
                <button
                  type="button"
                  aria-label="Thông báo Admin"
                  onClick={() => setShowNotifMenu((s) => !s)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#090B10] text-slate-300 hover:border-cyan-400/50 hover:text-white"
                >
                  <Bell className="h-4 w-4" />
                  {attentionOrders.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {attentionOrders.length}
                    </span>
                  )}
                </button>
                {showNotifMenu && (
                  <div className="absolute right-0 top-11 z-30 w-64 rounded-2xl border border-cyan-500/30 bg-[#121620] p-3 text-xs shadow-2xl">
                    <p className="font-bold text-white">
                      Đơn cần duyệt ({attentionOrders.length})
                    </p>
                    {attentionOrders.length === 0 ? (
                      <p className="mt-1.5 text-slate-400">Không có đơn chờ xử lý.</p>
                    ) : (
                      <div className="mt-2 space-y-1.5">
                        {attentionOrders.map((ao) => (
                          <button
                            key={ao.id}
                            type="button"
                            onClick={() => {
                              setSelectedOrderId(ao.id);
                              setActiveTab("ORDERS");
                              setShowNotifMenu(false);
                            }}
                            className="block w-full rounded-lg bg-[#090B10] p-2 text-left hover:bg-white/5"
                          >
                            <span className="font-bold text-cyan-400">{ao.order_code}</span>{" "}
                            <span className="text-slate-300">• {ao.customer_name}</span>
                            <span className="block text-[11px] text-amber-300">
                              {ORDER_STATUS_LABELS[ao.status] ?? ao.status}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link
                href="/"
                className="hidden rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white sm:inline-flex"
              >
                Storefront →
              </Link>
            </div>
          </header>

          {/* Mobile Admin Tab Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:hidden">
            <Link
              href="/"
              className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300"
            >
              ← Store
            </Link>
            {menuItems.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setActiveTab(m.key)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ${
                  activeTab === m.key
                    ? "bg-cyan-400 text-slate-950"
                    : "border border-white/10 bg-[#121620] text-slate-400"
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          {actionFeedback && (
            <div
              className={`flex items-center justify-between rounded-2xl border px-4 py-2.5 text-xs ${
                actionFeedback.type === "error"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              <span>{actionFeedback.text}</span>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => setActionFeedback(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex h-64 items-center justify-center rounded-3xl border border-white/10 bg-[#121620]">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
            </div>
          ) : authError ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-amber-400/30 bg-[#121620] p-8 space-y-4">
              <div className="flex items-center gap-3 text-amber-400">
                <ShieldAlert className="h-7 w-7" />
                <h2 className="font-display text-xl font-bold text-white">
                  Cần Quyền ADMIN Để Truy Cập
                </h2>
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
                <Link
                  href="/"
                  className="inline-flex rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-white hover:bg-white/10"
                >
                  ← Quay lại Trang chủ
                </Link>
              )}
            </div>
          ) : data ? (
            <>
              {activeTab === "DASHBOARD" && (
                <div className="space-y-6">
                  {/* V25 KPI Bento Cards */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-3xl border border-white/10 bg-[#121620] p-5 transition hover:-translate-y-1 hover:border-cyan-500/40">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Tổng giá trị đơn</span>
                        <TrendingUp className="h-4 w-4 text-cyan-400" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-bold text-cyan-400 tabular-nums">
                        {formatVND(totalRevenue)}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {activeOrders.length} đơn đang hoạt động
                      </p>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-[#121620] p-5 transition hover:-translate-y-1 hover:border-emerald-500/40">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Đã thu thực tế</span>
                        <Wallet className="h-4 w-4 text-emerald-400" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-bold text-emerald-400 tabular-nums">
                        {formatVND(totalCollected)}
                      </p>
                      <p className="mt-1 text-[11px] text-emerald-300">
                        Tỷ lệ thu: {collectedPct}%
                      </p>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-[#121620] p-5 transition hover:-translate-y-1 hover:border-amber-500/40">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Công nợ chờ thu</span>
                        <Clock className="h-4 w-4 text-amber-400" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-bold text-amber-300 tabular-nums">
                        {formatVND(totalRemainingDebt)}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {attentionOrders.length} đơn cần duyệt/nhắc
                      </p>
                    </div>

                    <div className="rounded-3xl border border-white/10 bg-[#121620] p-5 transition hover:-translate-y-1 hover:border-purple-500/40">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Kho & Thành viên</span>
                        <Package className="h-4 w-4 text-purple-400" />
                      </div>
                      <p className="mt-2 font-display text-2xl font-bold text-purple-400 tabular-nums">
                        {data.products.length} mẫu
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {data.categories.length} dòng • {data.brands.length} hãng • {data.profiles.length} user
                      </p>
                    </div>
                  </div>

                  {/* Master-Detail Split Preview right on Dashboard */}
                  <div className="grid gap-5 lg:grid-cols-12">
                    <div className="space-y-3 rounded-3xl border border-white/10 bg-[#121620] p-5 lg:col-span-7">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-base font-bold text-white">
                          Đơn hàng mới nhất
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab("ORDERS")}
                          className="text-xs font-semibold text-cyan-400 hover:underline"
                        >
                          Xem tất cả →
                        </button>
                      </div>
                      <div className="divide-y divide-white/[0.06]">
                        {filteredOrders.slice(0, 6).map((o) => {
                          const isSel = selectedOrder?.id === o.id;
                          return (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => setSelectedOrderId(o.id)}
                              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left text-xs transition ${
                                isSel ? "bg-cyan-500/15" : "hover:bg-white/[0.03]"
                              }`}
                            >
                              <div className="min-w-0">
                                <span className="font-bold text-cyan-400">{o.order_code}</span>{" "}
                                <span className="text-white">• {o.customer_name}</span>
                                <p className="truncate text-[11px] text-slate-400">
                                  {ORDER_STATUS_LABELS[o.status] ?? o.status}
                                </p>
                              </div>
                              <span className="shrink-0 font-bold text-white tabular-nums">
                                {formatVND(o.total_amount)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-5">{renderOrderDetailCard(selectedOrder)}</div>
                  </div>
                </div>
              )}

              {activeTab === "PRODUCTS" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-bold text-white">
                      Quản Lý Sản Phẩm & Kho ({data.products.length})
                    </h2>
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
                      className="grid gap-3 rounded-3xl border border-cyan-500/30 bg-[#121620] p-5 sm:grid-cols-2"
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
                        aria-label="Danh mục sản phẩm"
                        value={newProdCategoryId || data.categories[0]?.id || ""}
                        onChange={(e) => setNewProdCategoryId(e.target.value)}
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      >
                        {data.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Hãng sản xuất"
                        value={newProdBrandId || data.brands[0]?.id || ""}
                        onChange={(e) => setNewProdBrandId(e.target.value)}
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      >
                        {data.brands.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Trạng thái sản phẩm"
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
                        min={0}
                        required
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(e.target.value)}
                        placeholder="Giá bán (VND)"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="number"
                        min={0}
                        required
                        value={newProdStock}
                        onChange={(e) => setNewProdStock(e.target.value)}
                        placeholder="Số lượng tồn / slot"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        value={newProdImageUrl}
                        onChange={(e) => setNewProdImageUrl(e.target.value)}
                        placeholder="URL ảnh chính (tuỳ chọn, vd: /images/products/... hoặc https://...)"
                        className="sm:col-span-2 rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={newProdDesc}
                        onChange={(e) => setNewProdDesc(e.target.value)}
                        placeholder="Mô tả ngắn về mô hình (tuỳ chọn)"
                        className="sm:col-span-2 rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="sm:col-span-2 rounded-xl bg-cyan-400 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-50"
                      >
                        {isSubmitting ? "Đang lưu..." : "Lưu lên Supabase"}
                      </button>
                    </form>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        value={prodQuery}
                        onChange={(e) => {
                          setProdQuery(e.target.value);
                          setProdPage(1);
                        }}
                        placeholder="Tìm sản phẩm theo tên hoặc tỉ lệ..."
                        className="w-full rounded-xl border border-white/10 bg-[#121620] py-2 pl-9 pr-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {editingProduct && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const ok = await sendPatch({
                          action: "UPDATE_PRODUCT",
                          productId: editingProduct.productId,
                          variantId: editingProduct.variantId,
                          name: editingProduct.name,
                          scale: editingProduct.scale,
                          categoryId: editingProduct.categoryId || null,
                          brandId: editingProduct.brandId || null,
                          status: editingProduct.status,
                          price: Number(editingProduct.price),
                          stock: Number(editingProduct.stock),
                        });
                        if (ok) setEditingProduct(null);
                      }}
                      className="grid gap-3 rounded-3xl border border-amber-400/30 bg-[#121620] p-5 sm:grid-cols-2"
                    >
                      <div className="flex items-center justify-between sm:col-span-2">
                        <h3 className="text-xs font-bold text-amber-300">
                          Chỉnh sửa sản phẩm
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="text-xs text-slate-400 hover:text-white"
                        >
                          Đóng
                        </button>
                      </div>
                      <input
                        required
                        aria-label="Tên sản phẩm"
                        placeholder="Tên sản phẩm"
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        className="sm:col-span-2 rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        aria-label="Tỉ lệ"
                        placeholder="Tỉ lệ (vd: 1/7)"
                        value={editingProduct.scale}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, scale: e.target.value })
                        }
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <select
                        aria-label="Danh mục"
                        value={editingProduct.categoryId}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                        }
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      >
                        {data.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Hãng sản xuất"
                        value={editingProduct.brandId}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, brandId: e.target.value })
                        }
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      >
                        {data.brands.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Trạng thái"
                        value={editingProduct.status}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, status: e.target.value })
                        }
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      >
                        <option value="PRE_ORDER">PRE_ORDER</option>
                        <option value="IN_STOCK">IN_STOCK</option>
                        <option value="SOLD_OUT">SOLD_OUT</option>
                      </select>
                      <input
                        type="number"
                        min={0}
                        required
                        aria-label="Giá bán"
                        placeholder="Giá bán (VND)"
                        value={editingProduct.price}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, price: e.target.value })
                        }
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="number"
                        min={0}
                        required
                        aria-label="Tồn kho"
                        placeholder="Số lượng tồn"
                        value={editingProduct.stock}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, stock: e.target.value })
                        }
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="sm:col-span-2 rounded-xl bg-amber-400 py-2 text-xs font-bold text-slate-950 disabled:opacity-50"
                      >
                        {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
                      </button>
                    </form>
                  )}

                  {managingProductId && (() => {
                    const mp = data.products.find((x) => x.id === managingProductId);
                    if (!mp) return null;
                    const mpImages = [...(mp.product_images ?? [])].sort((a, b) =>
                      a.is_primary === b.is_primary
                        ? (a.sort_order ?? 0) - (b.sort_order ?? 0)
                        : a.is_primary
                          ? -1
                          : 1
                    );
                    return (
                      <div className="space-y-5 rounded-3xl border border-cyan-500/35 bg-[#121620] p-5 text-xs">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <div>
                            <h3 className="font-display text-sm font-bold text-cyan-300">
                              Quản lý Ảnh & Biến thể: {mp.name}
                            </h3>
                            <p className="text-[11px] text-slate-400">
                              {mpImages.length} ảnh trong DB • {mp.product_variants.length} phiên bản
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setManagingProductId(null)}
                            className="rounded-lg border border-white/10 px-3 py-1 text-slate-300 hover:text-white"
                          >
                            Đóng
                          </button>
                        </div>

                        <div className="space-y-3">
                          <h4 className="font-bold text-white">1. Thư viện ảnh sản phẩm</h4>
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {mpImages.map((img) => (
                              <div
                                key={img.id}
                                className={`space-y-2 overflow-hidden rounded-xl border bg-[#090B10] p-2 ${
                                  img.is_primary ? "border-cyan-400" : "border-white/10"
                                }`}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={img.image_url}
                                  alt={mp.name}
                                  className="aspect-[4/5] w-full rounded-lg object-cover"
                                />
                                <div className="flex items-center justify-between gap-1">
                                  {img.is_primary ? (
                                    <span className="inline-flex items-center gap-1 rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                                      <Star className="h-3 w-3 fill-current" /> Ảnh chính
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isSubmitting}
                                      onClick={() =>
                                        sendPatch({
                                          action: "SET_PRIMARY_IMAGE",
                                          productId: mp.id,
                                          imageId: img.id,
                                        })
                                      }
                                      className="rounded bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300 hover:text-cyan-300"
                                    >
                                      Đặt ảnh chính
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    aria-label="Xóa ảnh"
                                    disabled={isSubmitting}
                                    onClick={() => {
                                      if (confirm("Xóa ảnh này?")) {
                                        sendPatch({ action: "DELETE_PRODUCT_IMAGE", imageId: img.id });
                                      }
                                    }}
                                    className="rounded p-1 text-rose-400 hover:bg-rose-500/10"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#090B10] p-3">
                            <label className="flex items-center gap-1.5 text-[11px] text-slate-300">
                              <input
                                type="checkbox"
                                checked={uploadAsPrimary}
                                onChange={(e) => setUploadAsPrimary(e.target.checked)}
                              />
                              <span>Đặt làm ảnh chính</span>
                            </label>
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-cyan-300">
                              {uploadingId === mp.id ? "Đang tải..." : "Upload file ảnh"}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleUploadImage(mp.id, f, uploadAsPrimary);
                                }}
                              />
                            </label>
                            <input
                              value={galleryImageUrlInput}
                              onChange={(e) => setGalleryImageUrlInput(e.target.value)}
                              placeholder="Hoặc dán URL ảnh (/images/products/... hoặc https://...)"
                              className="flex-1 min-w-[200px] rounded-lg border border-white/10 bg-[#121620] px-3 py-1.5 text-white"
                            />
                            <button
                              type="button"
                              disabled={isSubmitting || !galleryImageUrlInput.trim()}
                              onClick={async () => {
                                const ok = await sendPatch({
                                  action: "SAVE_PRODUCT_IMAGE",
                                  productId: mp.id,
                                  imageUrl: galleryImageUrlInput.trim(),
                                  isPrimary: uploadAsPrimary || mpImages.length === 0,
                                });
                                if (ok) setGalleryImageUrlInput("");
                              }}
                              className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 font-bold text-cyan-300 disabled:opacity-40"
                            >
                              Thêm URL ảnh
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3 border-t border-white/10 pt-4">
                          <h4 className="font-bold text-white">2. Các phiên bản (Variants)</h4>
                          <div className="space-y-2">
                            {mp.product_variants.map((vr) => (
                              <div
                                key={vr.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#090B10] px-3 py-2.5"
                              >
                                <div>
                                  <span className="font-semibold text-white">
                                    {vr.variant_name ?? "Standard Edition"}
                                  </span>{" "}
                                  <span className="ml-2 rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-cyan-300">
                                    {vr.status}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 tabular-nums">
                                  <span className="text-slate-300">
                                    {formatVND(vr.price)} • Tồn: {vr.stock_quantity}
                                  </span>
                                  {mp.product_variants.length > 1 && (
                                    <button
                                      type="button"
                                      aria-label={`Xóa biến thể ${vr.variant_name ?? ""}`}
                                      onClick={() => {
                                        if (confirm(`Xóa phiên bản "${vr.variant_name}"?`)) {
                                          sendPatch({ action: "DELETE_VARIANT", variantId: vr.id });
                                        }
                                      }}
                                      className="text-rose-400 hover:text-rose-300"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>

                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const ok = await sendPatch({
                                action: "CREATE_VARIANT",
                                productId: mp.id,
                                variantName: newVarName,
                                status: newVarStatus,
                                price: Number(newVarPrice),
                                stock: Number(newVarStock),
                              });
                              if (ok) setNewVarName("");
                            }}
                            className="grid gap-2 rounded-xl border border-white/10 bg-[#090B10] p-3 sm:grid-cols-5"
                          >
                            <input
                              required
                              value={newVarName}
                              onChange={(e) => setNewVarName(e.target.value)}
                              placeholder="Tên bản (vd: Deluxe)"
                              className="rounded-lg border border-white/10 bg-[#121620] px-2.5 py-1.5 text-white sm:col-span-2"
                            />
                            <select
                              aria-label="Trạng thái biến thể mới"
                              value={newVarStatus}
                              onChange={(e) =>
                                setNewVarStatus(e.target.value as "IN_STOCK" | "PRE_ORDER")
                              }
                              className="rounded-lg border border-white/10 bg-[#121620] px-2.5 py-1.5 text-white"
                            >
                              <option value="IN_STOCK">IN_STOCK</option>
                              <option value="PRE_ORDER">PRE_ORDER</option>
                            </select>
                            <input
                              type="number"
                              min={0}
                              required
                              aria-label="Giá biến thể mới"
                              value={newVarPrice}
                              onChange={(e) => setNewVarPrice(e.target.value)}
                              placeholder="Giá"
                              className="rounded-lg border border-white/10 bg-[#121620] px-2.5 py-1.5 text-white"
                            />
                            <div className="flex gap-1.5">
                              <input
                                type="number"
                                min={0}
                                required
                                aria-label="Tồn kho biến thể mới"
                                value={newVarStock}
                                onChange={(e) => setNewVarStock(e.target.value)}
                                placeholder="SL"
                                className="w-16 rounded-lg border border-white/10 bg-[#121620] px-2 py-1.5 text-white"
                              />
                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex-1 rounded-lg bg-cyan-400 px-2.5 py-1.5 font-bold text-slate-950 disabled:opacity-50"
                              >
                                + Bản
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#121620]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-white/10 text-slate-400">
                        <tr>
                          <th className="p-4">Sản phẩm</th>
                          <th className="p-4">Tỉ lệ</th>
                          <th className="p-4">Trạng thái</th>
                          <th className="p-4">Giá / Cọc 30%</th>
                          <th className="p-4">Tồn / Slot</th>
                          <th className="p-4">Ảnh & Biến thể</th>
                          <th className="p-4 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {(() => {
                          const q = prodQuery.trim().toLowerCase();
                          const filtered = q
                            ? data.products.filter(
                                (p) =>
                                  p.name.toLowerCase().includes(q) ||
                                  p.scale.toLowerCase().includes(q)
                              )
                            : data.products;
                          const pageSize = 12;
                          const pageItems = filtered.slice(
                            (prodPage - 1) * pageSize,
                            prodPage * pageSize
                          );
                          return pageItems.map((p) => {
                            const v = p.product_variants[0];
                            const dbImgs = [...(p.product_images ?? [])].sort((a, b) =>
                              a.is_primary === b.is_primary ? 0 : a.is_primary ? -1 : 1
                            );
                            const thumbUrl =
                              dbImgs[0]?.image_url ??
                              ALL_MOCK_PRODUCTS.find((m) => m.slug === p.slug)?.imageUrl;
                            return (
                              <tr key={p.id} className="hover:bg-white/[0.02]">
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#090B10]">
                                      {thumbUrl ? (
                                        /* eslint-disable-next-line @next/next/no-img-element */
                                        <img
                                          src={thumbUrl}
                                          alt={p.name}
                                          className="h-full w-full object-cover"
                                        />
                                      ) : (
                                        <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-500">
                                          N/A
                                        </div>
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="line-clamp-1 font-semibold text-white">
                                        {p.name}
                                      </p>
                                      <p className="text-[11px] text-slate-400">
                                        {dbImgs.length} ảnh DB • {p.product_variants.length} phiên bản
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4 text-slate-300">{p.scale}</td>
                                <td className="p-4">
                                  <span
                                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                      v?.status === "IN_STOCK"
                                        ? "bg-emerald-500/20 text-emerald-300"
                                        : v?.status === "SOLD_OUT"
                                          ? "bg-rose-500/20 text-rose-300"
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
                                  <div className="flex items-center gap-1.5">
                                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/20">
                                      {uploadingId === p.id ? "Đang tải..." : "Upload"}
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                          const f = e.target.files?.[0];
                                          if (f) handleUploadImage(p.id, f, true);
                                        }}
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setManagingProductId(
                                          managingProductId === p.id ? null : p.id
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-400/40 hover:text-cyan-300"
                                      title="Quản lý ảnh & biến thể"
                                    >
                                      <Layers className="h-3 w-3" />
                                      <span>Chi tiết</span>
                                    </button>
                                  </div>
                                </td>
                                <td className="p-4 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      aria-label={`Sửa ${p.name}`}
                                      onClick={() =>
                                        setEditingProduct({
                                          productId: p.id,
                                          variantId: v?.id ?? "",
                                          name: p.name,
                                          scale: p.scale,
                                          categoryId: p.category_id ?? data.categories[0]?.id ?? "",
                                          brandId: p.brand_id ?? data.brands[0]?.id ?? "",
                                          status: v?.status ?? "IN_STOCK",
                                          price: String(v?.price ?? 0),
                                          stock: String(v?.stock_quantity ?? 0),
                                        })
                                      }
                                      className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:text-cyan-400"
                                      title="Sửa"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Xóa ${p.name}`}
                                      onClick={() => {
                                        if (confirm(`Xóa sản phẩm "${p.name}"?`)) {
                                          sendPatch({ action: "DELETE_PRODUCT", productId: p.id });
                                        }
                                      }}
                                      className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                                      title="Xóa"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>

                  {(() => {
                    const q = prodQuery.trim().toLowerCase();
                    const total = q
                      ? data.products.filter(
                          (p) =>
                            p.name.toLowerCase().includes(q) ||
                            p.scale.toLowerCase().includes(q)
                        ).length
                      : data.products.length;
                    const totalPages = Math.max(1, Math.ceil(total / 12));
                    if (totalPages <= 1) return null;
                    return (
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>
                          Trang {prodPage}/{totalPages} ({total} sản phẩm)
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={prodPage <= 1}
                            onClick={() => setProdPage((p) => Math.max(1, p - 1))}
                            className="rounded-lg border border-white/10 px-3 py-1 disabled:opacity-40"
                          >
                            Trước
                          </button>
                          <button
                            type="button"
                            disabled={prodPage >= totalPages}
                            onClick={() => setProdPage((p) => Math.min(totalPages, p + 1))}
                            className="rounded-lg border border-white/10 px-3 py-1 disabled:opacity-40"
                          >
                            Sau
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {activeTab === "ORDERS" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-bold text-white">
                      Quản Lý Đơn Hàng & Pre-order ({filteredOrders.length})
                    </h2>
                    {/* V25 Status Filter Pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { key: "ALL", label: "Tất cả" },
                        { key: "PENDING_PAYMENT", label: "Chờ TT" },
                        { key: "DEPOSIT_PAID", label: "Đã cọc 30%" },
                        { key: "PROCESSING", label: "Đang xử lý" },
                        { key: "ARRIVED_NOTIFY", label: "Hàng về (70%)" },
                        { key: "COMPLETED", label: "Hoàn tất" },
                        { key: "CANCELLED", label: "Đã hủy" },
                      ].map((pill) => (
                        <button
                          key={pill.key}
                          type="button"
                          onClick={() => setOrderStatusFilter(pill.key)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            orderStatusFilter === pill.key
                              ? "bg-cyan-400 text-slate-950"
                              : "border border-white/10 bg-[#121620] text-slate-300 hover:border-cyan-500/40"
                          }`}
                        >
                          {pill.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* V25 Master-Detail Split View */}
                  <div className="grid gap-5 lg:grid-cols-12">
                    <div className="space-y-2 rounded-3xl border border-white/10 bg-[#121620] p-4 lg:col-span-7">
                      {filteredOrders.length === 0 ? (
                        <p className="p-6 text-center text-xs text-slate-400">
                          Không có đơn hàng nào phù hợp.
                        </p>
                      ) : (
                        filteredOrders.map((o) => {
                          const isSel = selectedOrder?.id === o.id;
                          return (
                            <button
                              key={o.id}
                              type="button"
                              onClick={() => setSelectedOrderId(o.id)}
                              className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left text-xs transition ${
                                isSel
                                  ? "border-cyan-400 bg-cyan-500/15"
                                  : "border-white/[0.06] bg-[#090B10] hover:border-white/20"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-cyan-400">{o.order_code}</span>
                                  <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-300">
                                    {o.order_type}
                                  </span>
                                </div>
                                <p className="mt-1 truncate font-semibold text-white">
                                  {o.customer_name} • {o.customer_phone}
                                </p>
                              </div>
                              <div className="text-right tabular-nums">
                                <p className="font-bold text-white">{formatVND(o.total_amount)}</p>
                                <span className="text-[11px] text-amber-300">
                                  {ORDER_STATUS_LABELS[o.status] ?? o.status}
                                </span>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>

                    <div className="lg:col-span-5">{renderOrderDetailCard(selectedOrder)}</div>
                  </div>
                </div>
              )}

              {activeTab === "TAXONOMY" && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Danh Mục & Hãng ({data.categories.length} dòng • {data.brands.length} hãng)
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-3 rounded-3xl border border-white/10 bg-[#121620] p-5 text-xs">
                      <h3 className="font-bold text-cyan-400">Dòng mô hình</h3>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!newCategoryName.trim()) return;
                          const ok = await sendPatch({ action: "CREATE_CATEGORY", name: newCategoryName });
                          if (ok) setNewCategoryName("");
                        }}
                        className="flex gap-2"
                      >
                        <input
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          placeholder="Thêm dòng mới..."
                          className="flex-1 rounded-lg border border-white/10 bg-[#090B10] px-3 py-1.5 text-white"
                        />
                        <button type="submit" className="rounded-lg bg-cyan-400 px-3 py-1.5 font-bold text-slate-950">
                          Thêm
                        </button>
                      </form>
                      <div className="space-y-2">
                        {data.categories.map((c) => (
                          <div key={c.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#090B10] px-3 py-2">
                            {editingCat?.id === c.id ? (
                              <div className="flex flex-1 gap-1.5">
                                <input
                                  aria-label="Tên danh mục"
                                  value={editingCat.name}
                                  onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                                  className="flex-1 rounded border border-white/15 bg-[#121620] px-2 py-1 text-white"
                                />
                                <button
                                  type="button"
                                  aria-label="Lưu danh mục"
                                  onClick={async () => {
                                    const ok = await sendPatch({ action: "UPDATE_CATEGORY", id: c.id, name: editingCat.name });
                                    if (ok) setEditingCat(null);
                                  }}
                                  className="text-emerald-400"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button type="button" aria-label="Hủy sửa danh mục" onClick={() => setEditingCat(null)} className="text-slate-400">
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="text-slate-200">{c.name}</span>
                                <div className="flex gap-1.5">
                                  <button type="button" aria-label={`Sửa ${c.name}`} onClick={() => setEditingCat({ id: c.id, name: c.name })} className="text-slate-400 hover:text-cyan-400">
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Xóa ${c.name}`}
                                    onClick={() => {
                                      if (confirm(`Xóa danh mục "${c.name}"?`)) sendPatch({ action: "DELETE_CATEGORY", id: c.id });
                                    }}
                                    className="text-rose-400 hover:text-rose-300"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 rounded-3xl border border-white/10 bg-[#121620] p-5 text-xs">
                      <h3 className="font-bold text-cyan-400">Hãng sản xuất</h3>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!newBrandName.trim()) return;
                          const ok = await sendPatch({ action: "CREATE_BRAND", name: newBrandName });
                          if (ok) setNewBrandName("");
                        }}
                        className="flex gap-2"
                      >
                        <input
                          value={newBrandName}
                          onChange={(e) => setNewBrandName(e.target.value)}
                          placeholder="Thêm hãng mới..."
                          className="flex-1 rounded-lg border border-white/10 bg-[#090B10] px-3 py-1.5 text-white"
                        />
                        <button type="submit" className="rounded-lg bg-cyan-400 px-3 py-1.5 font-bold text-slate-950">
                          Thêm
                        </button>
                      </form>
                      <div className="space-y-2">
                        {data.brands.map((b) => (
                          <div key={b.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#090B10] px-3 py-2">
                            {editingBrand?.id === b.id ? (
                              <div className="flex flex-1 gap-1.5">
                                <input
                                  aria-label="Tên hãng"
                                  value={editingBrand.name}
                                  onChange={(e) => setEditingBrand({ ...editingBrand, name: e.target.value })}
                                  className="flex-1 rounded border border-white/15 bg-[#121620] px-2 py-1 text-white"
                                />
                                <button
                                  type="button"
                                  aria-label="Lưu hãng"
                                  onClick={async () => {
                                    const ok = await sendPatch({ action: "UPDATE_BRAND", id: b.id, name: editingBrand.name });
                                    if (ok) setEditingBrand(null);
                                  }}
                                  className="text-emerald-400"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button type="button" aria-label="Hủy sửa hãng" onClick={() => setEditingBrand(null)} className="text-slate-400">
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="text-slate-200">{b.name}</span>
                                <div className="flex gap-1.5">
                                  <button type="button" aria-label={`Sửa ${b.name}`} onClick={() => setEditingBrand({ id: b.id, name: b.name })} className="text-slate-400 hover:text-cyan-400">
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Xóa ${b.name}`}
                                    onClick={() => {
                                      if (confirm(`Xóa hãng "${b.name}"?`)) sendPatch({ action: "DELETE_BRAND", id: b.id });
                                    }}
                                    className="text-rose-400 hover:text-rose-300"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "USERS" && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Quản Lý Tài Khoản ({data.profiles.length})
                  </h2>
                  <div className="space-y-3 rounded-3xl border border-white/10 bg-[#121620] p-5 text-xs">
                    {data.profiles.map((u) => {
                      const isSelf = u.id === data.currentUserId;
                      return (
                        <div
                          key={u.id}
                          className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#090B10] p-4"
                        >
                          <div>
                            <p className="font-bold text-white">
                              {u.full_name}{" "}
                              {isSelf && (
                                <span className="ml-1 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] text-cyan-300">
                                  Bạn
                                </span>
                              )}
                            </p>
                            <p className="text-slate-400">Role: {u.role}</p>
                          </div>
                          <button
                            type="button"
                            disabled={isSelf || isSubmitting}
                            onClick={() =>
                              sendPatch({
                                action: "TOGGLE_USER_LOCK",
                                targetUserId: u.id,
                                isLocked: !u.is_locked,
                              })
                            }
                            className={`flex items-center gap-1 rounded-lg border px-3 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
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
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === "BANNERS" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-white">
                      Quản Lý Banner ({data.banners.length})
                    </h2>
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
                        const ok = await sendPatch({
                          action: "CREATE_BANNER",
                          title: newBannerTitle,
                          subtitle: newBannerSub,
                          imageUrl: newBannerImageUrl,
                          linkUrl: newBannerLink,
                          position: newBannerPosition,
                        });
                        if (ok) {
                          setNewBannerTitle("");
                          setNewBannerSub("");
                          setShowAddBanner(false);
                        }
                      }}
                      className="grid gap-3 rounded-3xl border border-cyan-500/30 bg-[#121620] p-5 sm:grid-cols-2"
                    >
                      <input
                        required
                        aria-label="Tiêu đề banner"
                        value={newBannerTitle}
                        onChange={(e) => setNewBannerTitle(e.target.value)}
                        placeholder="Tiêu đề banner"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        aria-label="Mô tả phụ banner"
                        value={newBannerSub}
                        onChange={(e) => setNewBannerSub(e.target.value)}
                        placeholder="Mô tả phụ / Khuyến mãi"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        aria-label="URL ảnh banner"
                        value={newBannerImageUrl}
                        onChange={(e) => setNewBannerImageUrl(e.target.value)}
                        placeholder="URL ảnh (/images/... hoặc https://...)"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        aria-label="Link đích banner"
                        value={newBannerLink}
                        onChange={(e) => setNewBannerLink(e.target.value)}
                        placeholder="Link đích (vd: /vouchers)"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <select
                        aria-label="Vị trí hiển thị banner"
                        value={newBannerPosition}
                        onChange={(e) =>
                          setNewBannerPosition(e.target.value as "PROMO_STRIP" | "HERO")
                        }
                        className="sm:col-span-2 rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      >
                        <option value="PROMO_STRIP">PROMO_STRIP (Dải banner ngang)</option>
                        <option value="HERO">HERO (Banner chính)</option>
                      </select>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="sm:col-span-2 rounded-xl bg-cyan-400 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-50"
                      >
                        {isSubmitting ? "Đang lưu..." : "Lưu Banner lên Supabase"}
                      </button>
                    </form>
                  )}

                  <div className="space-y-3 rounded-3xl border border-white/10 bg-[#121620] p-5 text-xs">
                    {data.banners.length === 0 ? (
                      <p className="text-slate-400">Chưa có banner tùy chỉnh trong DB.</p>
                    ) : (
                      data.banners.map((b) => (
                        <div
                          key={b.id}
                          className="flex flex-col gap-3 rounded-xl border border-white/[0.07] bg-[#090B10] p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          {editingBanner?.id === b.id ? (
                            <div className="grid flex-1 gap-2 sm:grid-cols-2">
                              <input
                                aria-label="Tiêu đề banner"
                                placeholder="Tiêu đề"
                                value={editingBanner.title}
                                onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })}
                                className="rounded-lg border border-white/15 bg-[#121620] px-2.5 py-1.5 text-white"
                              />
                              <input
                                aria-label="Mô tả phụ"
                                placeholder="Mô tả phụ"
                                value={editingBanner.subtitle}
                                onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })}
                                className="rounded-lg border border-white/15 bg-[#121620] px-2.5 py-1.5 text-white"
                              />
                              <input
                                aria-label="Link đích"
                                placeholder="Link đích"
                                value={editingBanner.linkUrl}
                                onChange={(e) => setEditingBanner({ ...editingBanner, linkUrl: e.target.value })}
                                className="rounded-lg border border-white/15 bg-[#121620] px-2.5 py-1.5 text-white"
                              />
                              <select
                                aria-label="Vị trí"
                                value={editingBanner.position}
                                onChange={(e) => setEditingBanner({ ...editingBanner, position: e.target.value })}
                                className="rounded-lg border border-white/15 bg-[#121620] px-2.5 py-1.5 text-white"
                              >
                                <option value="PROMO_STRIP">PROMO_STRIP</option>
                                <option value="HERO">HERO</option>
                              </select>
                              <div className="flex gap-2 sm:col-span-2">
                                <button
                                  type="button"
                                  disabled={isSubmitting}
                                  onClick={async () => {
                                    const ok = await sendPatch({
                                      action: "UPDATE_BANNER",
                                      bannerId: b.id,
                                      title: editingBanner.title,
                                      subtitle: editingBanner.subtitle,
                                      imageUrl: editingBanner.imageUrl,
                                      linkUrl: editingBanner.linkUrl,
                                      position: editingBanner.position,
                                    });
                                    if (ok) setEditingBanner(null);
                                  }}
                                  className="rounded-lg bg-emerald-400 px-3 py-1.5 font-bold text-slate-950 disabled:opacity-50"
                                >
                                  Lưu
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingBanner(null)}
                                  className="rounded-lg border border-white/10 px-2.5 py-1.5 text-slate-400"
                                >
                                  Hủy
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div>
                                <p className="font-bold text-white">{b.title}</p>
                                <p className="text-slate-400">
                                  Vị trí: {b.position} • Link: {b.link_url ?? "/products"}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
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
                                <button
                                  type="button"
                                  aria-label={`Sửa banner ${b.title}`}
                                  onClick={() =>
                                    setEditingBanner({
                                      id: b.id,
                                      title: b.title,
                                      subtitle: b.subtitle ?? "",
                                      imageUrl: "",
                                      linkUrl: b.link_url ?? "/products",
                                      position: b.position ?? "PROMO_STRIP",
                                    })
                                  }
                                  className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:text-cyan-400"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Xóa banner ${b.title}`}
                                  onClick={() => {
                                    if (confirm(`Xóa banner "${b.title}"?`)) {
                                      sendPatch({ action: "DELETE_BANNER", bannerId: b.id });
                                    }
                                  }}
                                  className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === "VOUCHERS" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-white">
                      Quản Lý Voucher ({data.vouchers.length})
                    </h2>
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
                      className="grid gap-3 rounded-3xl border border-cyan-500/30 bg-[#121620] p-5 sm:grid-cols-3"
                    >
                      <input
                        required
                        aria-label="Mã voucher"
                        value={newVoucherCode}
                        onChange={(e) => setNewVoucherCode(e.target.value)}
                        placeholder="Mã (vd: SALE150)"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        required
                        aria-label="Tiêu đề ưu đãi"
                        value={newVoucherTitle}
                        onChange={(e) => setNewVoucherTitle(e.target.value)}
                        placeholder="Tiêu đề ưu đãi"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <select
                        aria-label="Loại giảm giá"
                        value={newVoucherType}
                        onChange={(e) =>
                          setNewVoucherType(e.target.value as "FIXED" | "PERCENT")
                        }
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      >
                        <option value="FIXED">Giảm số tiền cố định (VND)</option>
                        <option value="PERCENT">Giảm theo phần trăm (%)</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        required
                        aria-label="Giá trị giảm"
                        value={newVoucherValue}
                        onChange={(e) => setNewVoucherValue(e.target.value)}
                        placeholder={newVoucherType === "PERCENT" ? "Phần trăm (vd: 10)" : "Số tiền giảm (VND)"}
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="number"
                        min={0}
                        aria-label="Đơn tối thiểu"
                        value={newVoucherMinOrder}
                        onChange={(e) => setNewVoucherMinOrder(e.target.value)}
                        placeholder="Đơn tối thiểu (VND)"
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      />
                      <select
                        aria-label="Phạm vi áp dụng"
                        value={newVoucherScope}
                        onChange={(e) =>
                          setNewVoucherScope(e.target.value as "ALL" | "IN_STOCK" | "PRE_ORDER")
                        }
                        className="rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white"
                      >
                        <option value="ALL">Áp dụng tất cả</option>
                        <option value="IN_STOCK">Chỉ Hàng có sẵn</option>
                        <option value="PRE_ORDER">Chỉ Pre-order</option>
                      </select>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="sm:col-span-3 rounded-xl bg-cyan-400 py-2.5 text-xs font-bold text-slate-950 disabled:opacity-50"
                      >
                        {isSubmitting ? "Đang tạo..." : "Tạo Voucher trên Supabase"}
                      </button>
                    </form>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    {data.vouchers.map((v) => (
                      <div
                        key={v.id}
                        className="space-y-2 rounded-3xl border border-white/10 bg-[#121620] p-4 text-xs"
                      >
                        {editingVoucher?.id === v.id ? (
                          <div className="space-y-2">
                            <input
                              aria-label="Tiêu đề voucher"
                              value={editingVoucher.title}
                              onChange={(e) => setEditingVoucher({ ...editingVoucher, title: e.target.value })}
                              className="w-full rounded-lg border border-white/15 bg-[#090B10] px-2.5 py-1.5 text-white"
                            />
                            <input
                              type="number"
                              aria-label="Giá trị giảm"
                              value={editingVoucher.discountValue}
                              onChange={(e) => setEditingVoucher({ ...editingVoucher, discountValue: e.target.value })}
                              className="w-full rounded-lg border border-white/15 bg-[#090B10] px-2.5 py-1.5 text-white"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  const ok = await sendPatch({
                                    action: "UPDATE_VOUCHER",
                                    voucherId: v.id,
                                    title: editingVoucher.title,
                                    discountValue: Number(editingVoucher.discountValue),
                                  });
                                  if (ok) setEditingVoucher(null);
                                }}
                                className="rounded-lg bg-emerald-400 px-3 py-1 font-bold text-slate-950"
                              >
                                Lưu
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingVoucher(null)}
                                className="rounded-lg border border-white/10 px-3 py-1 text-slate-400"
                              >
                                Hủy
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-cyan-400">{v.code}</span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    sendPatch({
                                      action: "UPDATE_VOUCHER",
                                      voucherId: v.id,
                                      isActive: !(v.is_active ?? true),
                                    })
                                  }
                                  className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                    v.is_active !== false
                                      ? "bg-emerald-500/20 text-emerald-300"
                                      : "bg-slate-700/40 text-slate-400"
                                  }`}
                                >
                                  {v.is_active !== false ? "Hoạt động" : "Tạm tắt"}
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Sửa voucher ${v.code}`}
                                  onClick={() =>
                                    setEditingVoucher({
                                      id: v.id,
                                      title: v.title,
                                      discountValue: String(v.discount_value ?? 100000),
                                    })
                                  }
                                  className="text-slate-400 hover:text-cyan-400"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Xóa voucher ${v.code}`}
                                  onClick={() => {
                                    if (confirm(`Xóa voucher "${v.code}"?`)) {
                                      sendPatch({ action: "DELETE_VOUCHER", voucherId: v.id });
                                    }
                                  }}
                                  className="text-rose-400 hover:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="font-semibold text-white">{v.title}</p>
                            <p className="text-slate-400">Áp dụng: {v.applicable_type}</p>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "REVIEWS" && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Quản Lý Đánh Giá & Bình Luận ({data.reviews.length})
                  </h2>
                  <div className="space-y-4 rounded-3xl border border-white/10 bg-[#121620] p-5 text-xs">
                    {data.reviews.length === 0 ? (
                      <p className="text-slate-400">Chưa có bình luận nào từ khách hàng.</p>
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
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    sendPatch({
                                      action: "TOGGLE_REVIEW_STATUS",
                                      reviewId: r.id,
                                      status: r.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED",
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
                                <button
                                  type="button"
                                  aria-label={`Xóa đánh giá ${r.id}`}
                                  onClick={() => {
                                    if (confirm("Xóa đánh giá này?")) {
                                      sendPatch({ action: "DELETE_REVIEW", reviewId: r.id });
                                    }
                                  }}
                                  className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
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
                                disabled={isSubmitting || !(replyDrafts[r.id]?.trim())}
                                onClick={async () => {
                                  const text = replyDrafts[r.id]?.trim();
                                  if (!text) return;
                                  const ok = await sendPatch({
                                    action: "REPLY_REVIEW",
                                    reviewId: r.id,
                                    reply: text,
                                  });
                                  if (ok) {
                                    setReplyDrafts((prev) => ({
                                      ...prev,
                                      [r.id]: "",
                                    }));
                                  }
                                }}
                                className="rounded-lg bg-cyan-400 px-3 py-1.5 font-bold text-slate-950 disabled:opacity-40"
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

          {/* V25 BOTTOM FLOATING QUICK-DOCK */}
          {data && (
            <div className="fixed bottom-4 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/15 bg-[#121620]/90 px-3 py-1.5 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:flex">
              {[
                { key: "DASHBOARD" as AdminTab, label: "Tổng quan" },
                { key: "PRODUCTS" as AdminTab, label: "Sản phẩm" },
                { key: "ORDERS" as AdminTab, label: "Đơn hàng" },
                { key: "USERS" as AdminTab, label: "Tài khoản" },
              ].map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setActiveTab(d.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeTab === d.key
                      ? "bg-white/15 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {d.label}
                </button>
              ))}

              <div className="relative ml-1">
                <button
                  type="button"
                  aria-label="Tạo nhanh"
                  onClick={() => setShowQuickCreate((q) => !q)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.5)] transition hover:bg-cyan-300"
                >
                  <Plus className="h-4 w-4" />
                </button>
                {showQuickCreate && (
                  <div className="absolute bottom-11 right-0 w-44 space-y-1 rounded-2xl border border-cyan-500/30 bg-[#121620] p-2 text-xs shadow-2xl">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("PRODUCTS");
                        setShowAddProduct(true);
                        setShowQuickCreate(false);
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-slate-200 hover:bg-white/10"
                    >
                      + Thêm sản phẩm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("VOUCHERS");
                        setShowAddVoucher(true);
                        setShowQuickCreate(false);
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-slate-200 hover:bg-white/10"
                    >
                      + Tạo Voucher
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("BANNERS");
                        setShowAddBanner(true);
                        setShowQuickCreate(false);
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-slate-200 hover:bg-white/10"
                    >
                      + Thêm Banner
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
