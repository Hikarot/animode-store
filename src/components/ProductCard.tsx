"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Clock, Star } from "lucide-react";
import {
  ProductItem,
  ProductVariant,
  calcDeposit30,
  formatVND,
} from "@/data/mockProducts";
import { FigureVisual } from "./FigureVisual";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: ProductItem;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: ProductItem, variant: ProductVariant) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
}: ProductCardProps) {
  const { userRole } = useStore();
  const isAdmin = userRole === "ADMIN";
  const defaultVariant =
    product.variants.find((v) => v.status !== "SOLD_OUT") ?? product.variants[0];
  const isPreOrder = defaultVariant.status === "PRE_ORDER";
  const isSoldOut = defaultVariant.status === "SOLD_OUT";
  const deposit = calcDeposit30(defaultVariant.price);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121620] transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:bg-[#161B28] hover:shadow-[0_12px_35px_-12px_rgba(6,182,212,0.28)]">
      {/* Image Showcase Area (4:5 aspect) */}
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/5] w-full overflow-hidden">
        <FigureVisual product={product} className="h-full w-full" />

        {/* Top Left Status Badge */}
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {defaultVariant.status === "IN_STOCK" && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950 shadow-sm sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-[11px]">
              Có sẵn
            </span>
          )}
          {isPreOrder && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-400/95 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950 shadow-sm sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-[11px]">
              <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              Pre-order
            </span>
          )}
          {isSoldOut && (
            <span className="inline-flex items-center rounded-md bg-rose-500/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-[11px]">
              Hết hàng
            </span>
          )}
        </div>

        {/* Top Right Scale & Wishlist */}
        <div className="absolute right-2 top-2 flex items-center gap-1.5 sm:right-3 sm:top-3">
          <span className="rounded-md border border-white/15 bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200 backdrop-blur-md sm:rounded-lg sm:px-2 sm:py-1 sm:text-[11px]">
            {product.scale}
          </span>
        </div>
      </Link>

      {/* Wishlist Floating Button */}
      {!isAdmin && (
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label="Yêu thích"
          className={`absolute right-2 top-9 z-10 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition sm:right-3 sm:top-12 sm:h-8 sm:w-8 ${
            isWishlisted
              ? "border-rose-500/50 bg-rose-500/20 text-rose-400"
              : "border-white/15 bg-black/50 text-slate-300 hover:border-rose-400/50 hover:text-rose-400"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>
      )}

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-cyan-400 sm:text-[11px]">
            {product.brand}
          </span>
          <span className="flex shrink-0 items-center gap-0.5 text-[11px] text-amber-400 tabular-nums sm:gap-1 sm:text-xs">
            <Star className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" />
            {product.rating}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1 line-clamp-2 font-display text-xs font-semibold leading-snug text-slate-100 transition group-hover:text-cyan-300 sm:mt-1.5 sm:text-sm"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-2 sm:pt-3">
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="font-display text-sm font-bold text-white tabular-nums sm:text-lg">
              {formatVND(defaultVariant.price)}
            </span>
            {defaultVariant.compareAtPrice && (
              <span className="text-[10px] text-slate-500 line-through tabular-nums sm:text-xs">
                {formatVND(defaultVariant.compareAtPrice)}
              </span>
            )}
          </div>

          {isPreOrder ? (
            <p className="mt-0.5 truncate text-[10px] text-amber-300/90 tabular-nums sm:text-xs">
              Cọc 30%:{" "}
              <strong className="font-semibold text-amber-300">
                {formatVND(deposit)}
              </strong>
            </p>
          ) : (
            <p className="mt-0.5 truncate text-[10px] text-slate-400 sm:text-xs">
              {product.condition} <span className="hidden sm:inline">• Giao 1–3 ngày</span>
            </p>
          )}

          <button
            type="button"
            disabled={isSoldOut || isAdmin}
            onClick={() => onQuickAdd(product, defaultVariant)}
            className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold uppercase tracking-wide transition sm:mt-3.5 sm:gap-2 sm:py-2.5 sm:text-xs ${
              isSoldOut || isAdmin
                ? "cursor-not-allowed bg-white/5 text-slate-500"
                : isPreOrder
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30 hover:bg-amber-400 hover:text-slate-950"
                  : "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-400 hover:text-slate-950"
            }`}
          >
            <ShoppingBag className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span className="truncate">
              {isAdmin
                ? "Chế độ xem trước (Admin)"
                : isSoldOut
                  ? "Hết hàng"
                  : isPreOrder
                    ? "Cọc 30%"
                    : "Thêm giỏ"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
