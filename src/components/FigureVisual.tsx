import React from "react";
import { Sparkles, Box, Layers, ShieldCheck, Car } from "lucide-react";
import { ProductItem } from "@/data/mockProducts";

interface FigureVisualProps {
  product: ProductItem;
  label?: string;
  className?: string;
  size?: "sm" | "lg";
}

export function FigureVisual({
  product,
  label,
  className = "",
  size = "sm",
}: FigureVisualProps) {
  if (product.imageUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-[#0D1017] ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/70 via-transparent to-transparent" />
        {label && (
          <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[11px] text-slate-200 backdrop-blur-sm">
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
      {/* Display case grid & radial spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="pointer-events-none absolute -top-12 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-white/15 blur-3xl" />

      {/* Center Pedestal & Character Nameplate */}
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

        {/* Illuminated Display Pedestal */}
        <div className="mt-4 h-1.5 w-28 rounded-full bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent blur-[1px]" />
      </div>
    </div>
  );
}
