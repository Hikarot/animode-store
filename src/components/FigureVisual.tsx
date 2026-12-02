"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Box, Layers, ShieldCheck, Car } from "lucide-react";
import { ProductItem } from "@/data/mockProducts";

interface FigureVisualProps {
  product: ProductItem;
  label?: string;
  className?: string;
  size?: "sm" | "lg";
  galleryIndex?: number;
}

const VIEW_STYLES: Record<number, string> = {
  0: "object-center scale-100 group-hover:scale-105",
  1: "object-[50%_18%] scale-[1.6] group-hover:scale-[1.7]",
  2: "object-[50%_82%] scale-[1.4] group-hover:scale-[1.5]",
  3: "object-center scale-95 brightness-95 group-hover:scale-100",
};

export function FigureVisual({
  product,
  label,
  className = "",
  size = "sm",
  galleryIndex = 0,
}: FigureVisualProps) {
  const hasRealGallery = Boolean(product.galleryImages && product.galleryImages.length > 1);
  const activeSrc = hasRealGallery
    ? product.galleryImages?.[galleryIndex] ?? product.imageUrl
    : product.imageUrl;

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [activeSrc]);

  if (activeSrc && !imgError) {
    const imgTransform = hasRealGallery
      ? VIEW_STYLES[0]
      : VIEW_STYLES[galleryIndex] ?? VIEW_STYLES[0];
    return (
      <div
        className={`relative overflow-hidden bg-[#0D1017] ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeSrc}
          alt={label ? `${product.name} — ${label}` : product.name}
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-all duration-500 ${imgTransform}`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/70 via-transparent to-transparent" />

        {!hasRealGallery && galleryIndex === 3 && (
          <div className="pointer-events-none absolute inset-3 flex items-start justify-end rounded-xl border border-cyan-400/35">
            <span className="m-2 flex items-center gap-1 rounded-md bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950 shadow">
              <ShieldCheck className="h-3 w-3" />
              {product.condition} Seal Chính Hãng
            </span>
          </div>
        )}

        {label && (
          <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] text-slate-200 backdrop-blur-sm">
            {label}
          </span>
        )}
      </div>
    );
  }

  const Icon =
    product.category === "Gunpla / Mecha"
      ? Layers
      : product.category === "Resin / GK"
        ? ShieldCheck
        : product.category === "Die-cast"
          ? Car
          : product.category === "Nendoroid"
            ? Box
            : Sparkles;

  const shortTitle = product.name.split("—")[0].trim();

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${product.accentGradient} ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="pointer-events-none absolute -top-12 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-white/15 blur-3xl" />

      <div className="relative flex h-full w-full flex-col items-center justify-center p-5 text-center">
        <div
          className={`mb-3 flex items-center justify-center rounded-2xl border border-white/20 bg-black/40 backdrop-blur-md shadow-inner transition-transform duration-500 group-hover:scale-110 ${
            size === "lg" ? "h-28 w-28" : "h-16 w-16"
          }`}
        >
          <Icon
            className={`${
              size === "lg" ? "h-12 w-12" : "h-7 w-7"
            } text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.45)]`}
          />
        </div>

        <span className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200/90">
          {product.series}
        </span>
        <span
          className={`mt-1 line-clamp-2 font-display font-bold tracking-tight text-white ${
            size === "lg" ? "text-xl" : "text-sm"
          }`}
        >
          {shortTitle}
        </span>
        <span className="mt-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[10px] text-slate-300">
          {product.scale} • {product.material}
        </span>

        {label && (
          <span className="mt-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11px] text-slate-300 backdrop-blur-sm">
            {label}
          </span>
        )}

        <div className="mt-4 h-1.5 w-28 rounded-full bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent blur-[1px]" />
      </div>
    </div>
  );
}
