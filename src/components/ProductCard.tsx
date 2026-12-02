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
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {defaultVariant.status === "IN_STOCK" && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-950 shadow-sm">
              Có sẵn
            </span>
          )}
          {isPreOrder && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-950 shadow-sm">
              <Clock className="h-3 w-3" />
              Pre-order
            </span>
          )}
          {isSoldOut && (
            <span className="inline-flex items-center rounded-lg bg-rose-500/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              Hết hàng
            </span>
          )}
        </div>

        {/* Top Right Scale & Wishlist */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <span className="rounded-lg border border-white/15 bg-black/60 px-2 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-md">
            {product.scale}
          </span>
        </div>
      </Link>

      {/* Wishlist Floating Button */}
      <button
        type="button"
        onClick={() => onToggleWishlist(product.id)}
        aria-label="Yêu thích"
        className={`absolute right-3 top-12 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
          isWishlisted
            ? "border-rose-500/50 bg-rose-500/20 text-rose-400"
            : "border-white/15 bg-black/50 text-slate-300 hover:border-rose-400/50 hover:text-rose-400"
        }`}
      >
        <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
            {product.brand}
          </span>
          <span className="flex items-center gap-1 text-xs text-amber-400 tabular-nums">
            <Star className="h-3 w-3 fill-current" />
            {product.rating}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 font-display text-sm font-semibold leading-snug text-slate-100 transition group-hover:text-cyan-300"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold text-white tabular-nums">
              {formatVND(defaultVariant.price)}
            </span>
            {defaultVariant.compareAtPrice && (
              <span className="text-xs text-slate-500 line-through tabular-nums">
                {formatVND(defaultVariant.compareAtPrice)}
              </span>
            )}
          </div>

          {isPreOrder ? (
            <p className="mt-0.5 text-xs text-amber-300/90 tabular-nums">
              Cọc trước 30%:{" "}
              <strong className="font-semibold text-amber-300">
                {formatVND(deposit)}
              </strong>
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-slate-400">
              {product.condition} • Giao trong 1–3 ngày
            </p>
          )}

          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => onQuickAdd(product, defaultVariant)}
            className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold uppercase tracking-wide transition ${
              isSoldOut
                ? "cursor-not-allowed bg-white/5 text-slate-500"
                : isPreOrder
                  ? "bg-amber-400/15 text-amber-300 border border-amber-400/30 hover:bg-amber-400 hover:text-slate-950"
                  : "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-400 hover:text-slate-950"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {isSoldOut
              ? "Hết hàng"
              : isPreOrder
                ? "Đặt cọc 30% ngay"
                : "Thêm vào giỏ"}
          </button>
        </div>
      </div>
    </div>
  );
}
