"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { BannerItem } from "@/context/StoreContext";

const FALLBACK_HUD_BANNERS: BannerItem[] = [
  {
    id: "hud-1",
    title: "GOJO SATORU — SHIBUYA INCIDENT 1/7",
    subtitle: "PRE-ORDER NỔI BẬT • CỌC ĐỒNG NHẤT 30% GIỮ SLOT CHÍNH HÃNG",
    image_url: "/images/products/gojo-shibuya.jpg",
    link_url: "/products/gojo-satoru-shibuya-scramble-1-7",
    position: "HERO",
  },
  {
    id: "hud-2",
    title: "MGEX 1/100 STRIKE FREEDOM GUNDAM",
    subtitle: "CÓ SẴN TẠI KHO • ĐÓNG GÓI DOUBLE-BOX CHỐNG SỐC",
    image_url: "/images/products/mgex-strike-freedom.jpg",
    link_url: "/products/mgex-strike-freedom-gundam-bandai",
    position: "HERO",
  },
  {
    id: "hud-3",
    title: "ƯU ĐÃI COLLECTOR • MÃ ANIMODE100",
    subtitle: "GIẢM NGAY 100.000Đ CHO ĐƠN MÔ HÌNH TỪ 2.000.000Đ",
    image_url: "/images/products/miku-15th.jpg",
    link_url: "/vouchers",
    position: "PROMO_STRIP",
  },
];

interface AnimatedHudBannerProps {
  banners: BannerItem[];
  bannersLoaded?: boolean;
}

export function AnimatedHudBanner({ banners, bannersLoaded = true }: AnimatedHudBannerProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = banners.length > 0 ? banners : bannersLoaded ? [] : FALLBACK_HUD_BANNERS;
  const safeIdx = slides.length > 0 ? activeIdx % slides.length : 0;
  const current = slides[safeIdx];

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (slides.length === 0 || !current) {
    return null;
  }

  const goPrev = () => {
    setActiveIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIdx((prev) => (prev + 1) % slides.length);
  };

  const pad2 = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      className="mx-auto max-w-7xl px-3 pt-3 sm:px-6 sm:pt-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Hero Banner Showcase động"
    >
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#0D1017] shadow-[0_24px_70px_-20px_rgba(6,182,212,0.4)] sm:rounded-3xl">
        {/* Diagonal brushed tech texture + scanlines */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 10px)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(6,182,212,0.08) 1px, transparent 1px)",
            backgroundSize: "100% 4px",
          }}
        />

        {/* Animated Sweeping Light Beam */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent animate-hud-sweep motion-reduce:animate-none" />

        {/* Concentric Rotating Radar HUD Rings (Right Side) */}
        <div className="pointer-events-none absolute -right-16 top-1/2 hidden -translate-y-1/2 opacity-25 sm:right-12 sm:block">
          <div className="relative flex h-80 w-80 items-center justify-center rounded-full border border-dashed border-cyan-400/50 animate-hud-spin-slow motion-reduce:animate-none">
            <div className="h-56 w-56 rounded-full border border-rose-500/40" />
            <div className="absolute h-32 w-32 rounded-full border border-cyan-300/60" />
          </div>
        </div>

        {/* 4 Corner HUD L-Brackets */}
        <span className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 border-l-2 border-t-2 border-cyan-400/80" />
        <span className="pointer-events-none absolute right-3.5 top-3.5 h-5 w-5 border-r-2 border-t-2 border-rose-500/80" />
        <span className="pointer-events-none absolute bottom-3.5 left-3.5 h-5 w-5 border-b-2 border-l-2 border-rose-500/80" />
        <span className="pointer-events-none absolute bottom-3.5 right-3.5 h-5 w-5 border-b-2 border-r-2 border-cyan-400/80" />

        {/* Slide Content */}
        <div
          key={current.id}
          className="relative z-10 grid items-center gap-4 px-4 py-5 sm:gap-8 sm:px-10 sm:py-12 lg:grid-cols-12 lg:px-12 lg:py-14"
        >
          {/* Left: Tech HUD Typography & CTA */}
          <div className="space-y-3 sm:space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 sm:text-[11px] sm:tracking-[0.2em]">
              <span className="inline-flex items-center gap-1.5 text-cyan-400">
                <Sparkles className="h-3.5 w-3.5" />
                ANIMODE SHOWCASE • {current.position}
              </span>
              <span className="rounded border border-white/15 bg-black/50 px-2 py-0.5 text-white tabular-nums sm:px-2.5">
                {pad2(safeIdx + 1)} / {pad2(slides.length)}
              </span>
            </div>

            <div className="border-y border-rose-500/50 py-2.5 sm:py-4">
              <h1 className="font-display text-xl font-bold italic leading-[1.15] tracking-wide text-white sm:text-4xl lg:text-[42px]">
                {current.title}
              </h1>
            </div>

            {current.subtitle && (
              <p className="line-clamp-2 max-w-xl text-xs font-medium leading-relaxed tracking-wide text-slate-300 sm:line-clamp-none sm:text-base">
                {current.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-0.5 sm:gap-3 sm:pt-1">
              <Link
                href={current.link_url ?? "/products"}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.45)] transition hover:bg-cyan-300 sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
              >
                <span>Khám phá ngay</span>
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
              <a
                href="#showcase"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:border-cyan-400/50 hover:bg-white/[0.08] sm:px-5 sm:py-3 sm:text-sm"
              >
                <span>Kệ Trưng Bày</span>
              </a>

              {slides.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Banner trước"
                    onClick={goPrev}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/50 text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-300"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Banner tiếp theo"
                    onClick={goNext}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/50 text-slate-200 transition hover:border-cyan-400/60 hover:text-cyan-300"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: 4:5 Uncropped Product Visual (object-contain prevents cutting heads/bases) */}
          <Link
            href={current.link_url ?? "/products"}
            className="group relative mx-auto aspect-[4/5] w-full max-w-[180px] overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#090B10] shadow-2xl sm:max-w-[330px] lg:col-span-5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.image_url}
              alt={current.title}
              className="h-full w-full object-contain p-2 animate-hud-kenburns motion-reduce:animate-none"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090B10]/70 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 rounded-md border border-white/15 bg-black/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cyan-300 backdrop-blur-sm">
              AniMode 2026 • Full View
            </span>
          </Link>
        </div>

        {/* Bottom Progress & Dots */}
        {slides.length > 1 && (
          <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/[0.06] bg-black/40 px-6 py-2">
            <div className="flex items-center gap-1.5">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Chọn banner ${idx + 1}`}
                  onClick={() => setActiveIdx(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIdx
                      ? "w-6 bg-cyan-400"
                      : "w-2 bg-white/25 hover:bg-white/50"
                  }`}
                />
              ))}
            </div>
            <div className="h-1 flex-1 max-w-[160px] overflow-hidden rounded-full bg-white/10">
              {!paused && (
                <div
                  key={`prog-${safeIdx}`}
                  className="h-full bg-gradient-to-r from-cyan-400 to-rose-500 animate-hud-progress motion-reduce:animate-none"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
