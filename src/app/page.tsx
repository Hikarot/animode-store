"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Clock,
  Truck,
  CheckCircle2,
} from "lucide-react";
import {
  CATEGORIES,
  BRANDS,
} from "@/data/mockProducts";
import { useStore } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";
import { AnimatedHudBanner } from "@/components/AnimatedHudBanner";

type TabFilter = "ALL" | "IN_STOCK" | "PRE_ORDER" | "CLOSING_SOON";

export default function HomePage() {
  const {
    products,
    banners,
    catalogSource,
    cart,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    wishlist,
    toggleWishlist,
  } = useStore();

  const [activeTab, setActiveTab] = useState<TabFilter>("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const mainStatus = p.variants[0].status;
      if (activeTab === "IN_STOCK" && mainStatus !== "IN_STOCK") return false;
      if (activeTab === "PRE_ORDER" && mainStatus !== "PRE_ORDER") return false;
      if (activeTab === "CLOSING_SOON" && !p.preorderDeadline) return false;
      if (selectedCategory !== "ALL" && p.category !== selectedCategory)
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.series.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [products, activeTab, selectedCategory, searchQuery]);

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#090B10]">
      <Navbar
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* ANIMATED DARK TECH-HUD HERO BANNER (Syncs with Supabase banners or fallback slides) */}
      <AnimatedHudBanner banners={banners} />

      {/* TRUST STRIP */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/[0.07] bg-[#121620]/70 p-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-cyan-400" />
            <div>
              <p className="text-xs font-bold text-white">100% Chính Hãng</p>
              <p className="text-[11px] text-slate-400">MISB nguyên seal từ hãng</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="text-xs font-bold text-white">Cọc 30% Giữ Slot</p>
              <p className="text-[11px] text-slate-400">Theo dõi tiến độ minh bạch</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="text-xs font-bold text-white">Đóng Gói Double-Box</p>
              <p className="text-[11px] text-slate-400">Chống sốc 2 lớp an toàn</p>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK CATEGORIES & BRANDS */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.name;
            const realCount = products.filter(
              (p) => p.category === cat.name
            ).length;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() =>
                  setSelectedCategory(active ? "ALL" : cat.name)
                }
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-cyan-400 bg-cyan-500/15 shadow-[0_0_20px_-6px_rgba(6,182,212,0.5)]"
                    : "border-white/[0.08] bg-[#121620] hover:border-white/20 hover:bg-[#161B28]"
                }`}
              >
                <span className="font-display text-sm font-bold text-white">
                  {cat.name}
                </span>
                <span className="mt-1 text-[11px] text-slate-400">{cat.tag}</span>
                <span className="mt-2 text-xs font-semibold text-cyan-400 tabular-nums">
                  {realCount} mẫu →
                </span>
              </button>
            );
          })}
        </div>

        {/* Brand Marquee Strip */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-y border-white/[0.06] py-4">
          <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Hãng phân phối:
          </span>
          {BRANDS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setSearchQuery(b === searchQuery ? "" : b)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                searchQuery === b
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
                  : "border-white/[0.07] bg-white/[0.03] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </section>

      {/* MAIN PRODUCT SHOWCASE */}
      <section id="showcase" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Kệ Trưng Bày <span className="text-cyan-400">AniMode</span>
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Chọn lọc những mẫu Figure, Gunpla và Resin đáng sưu tầm nhất
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 rounded-xl border border-white/10 bg-[#121620] p-1.5">
            {(
              [
                { key: "ALL", label: "Tất cả" },
                { key: "IN_STOCK", label: "Có sẵn (Giao ngay)" },
                { key: "PRE_ORDER", label: "Pre-order (Cọc 30%)" },
                { key: "CLOSING_SOON", label: "Sắp đóng cọc" },
              ] as { key: TabFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === tab.key
                    ? "bg-cyan-400 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#121620] p-12 text-center">
            <p className="text-sm text-slate-400">
              Không tìm thấy mô hình phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("ALL");
                setSelectedCategory("ALL");
                setSearchQuery("");
              }}
              className="mt-3 rounded-lg bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/30"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.slice(0, 16).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={toggleWishlist}
                  onQuickAdd={addToCart}
                />
              ))}
            </div>
            <div className="mt-8 flex justify-center">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-6 py-3 text-xs font-bold text-cyan-300 transition hover:bg-cyan-400 hover:text-slate-950 sm:text-sm"
              >
                <span>
                  Xem thêm tất cả mô hình ({filteredProducts.length} mẫu)
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* PRE-ORDER 30% EXPLAINER */}
      <section
        id="preorder-guide"
        className="border-y border-white/[0.08] bg-[#0D1017] py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              Quy trình minh bạch
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              Đặt Trước Pre-order Tại AniMode Chỉ 4 Bước
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Đặt cọc 30% giữ slot",
                desc: "Thanh toán nhanh qua mã VietQR tự động, xác nhận giữ hàng chính hãng ngay lập tức.",
              },
              {
                step: "02",
                title: "Theo dõi tiến độ phát hành",
                desc: "Cập nhật lịch release từ hãng ngay trong trang Tài khoản cá nhân của bạn.",
              },
              {
                step: "03",
                title: "Hàng về — Thanh toán 70%",
                desc: "Hệ thống gửi thông báo khi mô hình cập bến kho AniMode để bạn tất toán phần còn lại.",
              },
              {
                step: "04",
                title: "Giao hàng Double-Box",
                desc: "Bọc chống sốc nhiều lớp, bảo vệ nguyên vẹn hộp MISB đến tận tay bạn.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/[0.08] bg-[#121620] p-5"
              >
                <span className="font-display text-2xl font-bold text-cyan-400">
                  {item.step}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.06] bg-[#090B10] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-400 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-animode.png"
              alt="AniMode"
              className="h-5 w-5 object-contain"
            />
            <span className="font-display font-bold text-white">AniMode</span>
            <span>— Thế giới mô hình sưu tầm chính hãng</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/products" className="hover:text-cyan-400">
              Sản phẩm
            </Link>
            <Link href="/vouchers" className="hover:text-cyan-400">
              Kho Voucher
            </Link>
            <Link href="/wishlist" className="hover:text-cyan-400">
              Yêu thích
            </Link>
            <Link href="/account" className="hover:text-cyan-400">
              Tài khoản
            </Link>
            <span className="flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {catalogSource === "supabase"
                ? "Dữ liệu Live từ Supabase"
                : "Chế độ Demo (Chạy seed_products.sql để lên DB thật)"}
            </span>
          </div>
        </div>
      </footer>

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
