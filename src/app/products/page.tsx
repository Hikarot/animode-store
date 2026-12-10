"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, RotateCcw, ChevronDown, Check } from "lucide-react";
import { ProductStatus } from "@/data/mockProducts";
import { useStore } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";

interface SelectOption {
  value: string;
  label: string;
}

function DarkGlassSelect({
  value,
  onChange,
  options,
  ariaLabel,
  className = "",
}: {
  value: string;
  onChange: (val: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
          open
            ? "border-cyan-400 bg-[#161B28] text-white shadow-[0_0_20px_-6px_rgba(6,182,212,0.5)]"
            : "border-white/10 bg-[#121620] text-slate-200 hover:border-cyan-500/40 hover:text-white"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-cyan-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 z-30 mt-1.5 max-h-64 w-full min-w-[200px] overflow-y-auto rounded-xl border border-cyan-500/30 bg-[#121620]/95 p-1.5 shadow-[0_18px_45px_-10px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:left-auto sm:right-0"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                    active
                      ? "bg-cyan-500/20 font-semibold text-cyan-300"
                      : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-cyan-400" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function ProductsCatalogPage() {
  const router = useRouter();
  const {
    products,
    categories,
    brands,
    cart,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    wishlist,
    toggleWishlist,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setSearchQuery(q);
  }, []);
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "ALL">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [brandFilter, setBrandFilter] = useState<string>("ALL");
  const [scaleFilter, setScaleFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"NEWEST" | "PRICE_ASC" | "PRICE_DESC">(
    "NEWEST"
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const scales = ["ALL", "1/4", "1/6", "1/7", "1/8", "MGEX 1/100", "MG 1/100", "RG 1/144", "HG 1/144", "PG 1/60", "1/18", "Non-scale"];

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      if (
        statusFilter !== "ALL" &&
        !p.variants.some((v) => v.status === statusFilter)
      ) {
        return false;
      }
      if (categoryFilter !== "ALL" && p.category !== categoryFilter) return false;
      if (brandFilter !== "ALL" && !p.brand.includes(brandFilter)) return false;
      if (scaleFilter !== "ALL") {
        const scaleMatches =
          p.scale === scaleFilter ||
          p.scale
            .split(/[\s,/]+/)
            .some((tok) => tok === scaleFilter) ||
          p.scale.split(/\s+/).includes(scaleFilter);
        if (!scaleMatches && p.scale !== scaleFilter) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.series.toLowerCase().includes(q) &&
          !p.brand.toLowerCase().includes(q) &&
          !p.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    if (sortBy === "PRICE_ASC") {
      return [...list].sort((a, b) => a.variants[0].price - b.variants[0].price);
    }
    if (sortBy === "PRICE_DESC") {
      return [...list].sort((a, b) => b.variants[0].price - a.variants[0].price);
    }
    return list;
  }, [products, statusFilter, categoryFilter, brandFilter, scaleFilter, searchQuery, sortBy]);

  const resetFilters = () => {
    setStatusFilter("ALL");
    setCategoryFilter("ALL");
    setBrandFilter("ALL");
    setScaleFilter("ALL");
    setSearchQuery("");
    router.replace("/products");
  };

  return (
    <div className="min-h-screen bg-[#090B10]">
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Danh Mục Mô Hình <span className="text-cyan-400">AniMode</span>
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Hiển thị {filtered.length} mô hình phù hợp
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#121620] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-300 lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
              <span>{mobileFiltersOpen ? "Ẩn bộ lọc" : "Bộ lọc"}</span>
            </button>
            <DarkGlassSelect
              ariaLabel="Sắp xếp sản phẩm"
              value={sortBy}
              onChange={(val) =>
                setSortBy(val as "NEWEST" | "PRICE_ASC" | "PRICE_DESC")
              }
              options={[
                { value: "NEWEST", label: "Sắp xếp: Nổi bật nhất" },
                { value: "PRICE_ASC", label: "Giá: Thấp → Cao" },
                { value: "PRICE_DESC", label: "Giá: Cao → Thấp" },
              ]}
              className="min-w-[190px] flex-1 sm:min-w-[210px] sm:flex-none"
            />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sidebar Filter */}
          <aside
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } space-y-6 rounded-2xl border border-white/[0.08] bg-[#121620] p-5 lg:sticky lg:top-28 lg:col-span-3 lg:block lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto`}
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-display text-sm font-bold text-white">
                <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
                Bộ lọc nâng cao
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-400"
              >
                <RotateCcw className="h-3 w-3" />
                Đặt lại
              </button>
            </div>

            {/* Trạng thái */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Trạng thái hàng
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { k: "ALL", l: "Tất cả" },
                  { k: "IN_STOCK", l: "Có sẵn" },
                  { k: "PRE_ORDER", l: "Pre-order 30%" },
                  { k: "SOLD_OUT", l: "Hết hàng" },
                ].map((item) => (
                  <button
                    key={item.k}
                    type="button"
                    onClick={() =>
                      setStatusFilter(item.k as ProductStatus | "ALL")
                    }
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      statusFilter === item.k
                        ? "bg-cyan-400 text-slate-950 font-bold"
                        : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {item.l}
                  </button>
                ))}
              </div>
            </div>

            {/* Dòng sản phẩm */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Dòng mô hình
              </p>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setCategoryFilter("ALL")}
                  className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs ${
                    categoryFilter === "ALL"
                      ? "bg-cyan-500/15 font-semibold text-cyan-300"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  Tất cả dòng mô hình
                </button>
                {categories.map((c) => {
                  const realCount = products.filter(
                    (p) => p.category === c.name
                  ).length;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setCategoryFilter(c.name)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs ${
                        categoryFilter === c.name
                          ? "bg-cyan-500/15 font-semibold text-cyan-300"
                          : "text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      <span>{c.name}</span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {realCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tỉ lệ */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Tỉ lệ (Scale)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {scales.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScaleFilter(s)}
                    className={`rounded-lg border px-2.5 py-1 text-xs ${
                      scaleFilter === s
                        ? "border-cyan-400 bg-cyan-500/15 text-cyan-300"
                        : "border-white/10 text-slate-300 hover:border-white/25"
                    }`}
                  >
                    {s === "ALL" ? "Tất cả" : s}
                  </button>
                ))}
              </div>
            </div>

            {/* Hãng */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Hãng sản xuất
              </p>
              <DarkGlassSelect
                ariaLabel="Lọc theo hãng sản xuất"
                value={brandFilter}
                onChange={setBrandFilter}
                options={[
                  { value: "ALL", label: "Tất cả các hãng" },
                  ...brands.map((b) => ({ value: b, label: b })),
                ]}
              />
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#121620] p-12 text-center">
                <p className="text-sm text-slate-400">
                  Không có mô hình nào khớp với bộ lọc hiện tại.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-3 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950"
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-3">
                {filtered.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={toggleWishlist}
                    onQuickAdd={addToCart}
                  />
                ))}
              </div>
            )}
          </div>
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
