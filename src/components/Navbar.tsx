"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  Ticket,
  User,
  LayoutDashboard,
  LogIn,
  Menu,
  X,
  LayoutGrid,
  ChevronDown,
  UserCog,
  LogOut,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export function Navbar({
  cartCount,
  wishlistCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
}: NavbarProps) {
  const router = useRouter();
  const { isLoggedIn, userEmail, userRole, logout } = useStore();
  const displayName = userEmail ? userEmail.split("@")[0] : "Tài khoản";
  const [localSearch, setLocalSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const adminMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!adminMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!adminMenuRef.current?.contains(e.target as Node)) {
        setAdminMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAdminMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [adminMenuOpen]);

  const handleAdminLogout = async () => {
    setAdminMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    router.push("/auth/login");
  };

  const effectiveQuery = onSearchChange ? (searchQuery ?? "") : localSearch;
  const handleInputChange = (val: string) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setLocalSearch(val);
    }
  };
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = effectiveQuery.trim();
    if (!onSearchChange || window.location.pathname !== "/products") {
      router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#090B10]/85 backdrop-blur-xl">
      {/* Top Announcement Strip */}
      <div className="truncate border-b border-white/[0.05] bg-gradient-to-r from-cyan-500/10 via-transparent to-amber-500/10 px-3 py-1 text-center text-[11px] text-slate-300 sm:whitespace-normal sm:px-4 sm:py-1.5 sm:text-xs">
        <span className="font-medium text-cyan-400">AniMode Pre-order:</span>{" "}
        Cọc <strong className="text-white">30%</strong> giữ slot chính hãng • Freeship từ 2tr
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-3.5">
        {/* Brand Logo */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-cyan-400/35 bg-[#121620] p-1 shadow-[0_0_20px_rgba(6,182,212,0.35)] transition-transform group-hover:scale-105">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-animode.png"
              alt="AniMode Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Ani<span className="text-cyan-400">Mode</span>
            </span>
            <p className="hidden text-[10px] uppercase tracking-[0.18em] text-slate-400 sm:block">
              Collector Showcase
            </p>
          </div>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative hidden max-w-md flex-1 md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={effectiveQuery}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Tìm Gojo, Gundam MGEX, Resin 1/4, Good Smile..."
            className="w-full rounded-xl border border-white/10 bg-[#121620] py-2 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
          />
        </form>

        {/* Navigation Actions */}
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/products"
            className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-[#121620] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-300 lg:flex"
          >
            <LayoutGrid className="h-4 w-4 text-cyan-400" />
            <span>Sản phẩm</span>
          </Link>

          {userRole === "ADMIN" && (
            <Link
              href="/admin"
              className="flex items-center gap-1 rounded-xl border border-purple-500/30 bg-purple-500/10 px-2.5 py-2 text-xs font-semibold text-purple-300 transition hover:bg-purple-500/20 sm:px-3"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quản trị</span>
            </Link>
          )}

          {userRole !== "ADMIN" && (
            <Link
              href="/vouchers"
              title="Kho Voucher"
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-[#121620] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-300 sm:flex"
            >
              <Ticket className="h-4 w-4 text-cyan-400" />
              <span>Voucher</span>
            </Link>
          )}

          {userRole !== "ADMIN" && (
            <Link
              href="/wishlist"
              title="Yêu thích"
              className="relative hidden h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#121620] text-slate-200 transition hover:border-rose-500/40 hover:text-rose-400 sm:flex"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>
          )}

          {userRole !== "ADMIN" && (
            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-500/20 sm:gap-2 sm:px-3.5"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Giỏ hàng</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-400 px-1.5 text-xs font-bold text-slate-950 tabular-nums">
                {cartCount}
              </span>
            </button>
          )}

          {isLoggedIn ? (
            userRole === "ADMIN" ? (
              <div ref={adminMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAdminMenuOpen((o) => !o)}
                  aria-expanded={adminMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-[#121620] px-2.5 py-2 text-xs font-semibold text-cyan-300 transition hover:border-cyan-400 sm:px-3"
                >
                  <UserCog className="h-4 w-4" />
                  <span className="hidden max-w-[90px] truncate sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      adminMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {adminMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-12 z-50 w-52 rounded-2xl border border-cyan-500/30 bg-[#121620]/95 p-1.5 text-xs shadow-2xl backdrop-blur-xl"
                  >
                    <Link
                      href="/admin"
                      onClick={() => setAdminMenuOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-slate-200 hover:bg-cyan-500/15 hover:text-cyan-300"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Trang quản trị</span>
                    </Link>
                    <Link
                      href="/admin/profile"
                      onClick={() => setAdminMenuOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 font-semibold text-slate-200 hover:bg-cyan-500/15 hover:text-cyan-300"
                    >
                      <UserCog className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Hồ sơ Admin</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleAdminLogout}
                      role="menuitem"
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-semibold text-rose-300 hover:bg-rose-500/15"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/account"
                title="Tài khoản của bạn"
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#121620] px-2.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-cyan-500/40 hover:text-cyan-300 sm:px-3"
              >
                <User className="h-4 w-4 text-cyan-400" />
                <span className="hidden max-w-[90px] truncate sm:inline">
                  {displayName}
                </span>
              </Link>
            )
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/auth/login"
                className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#121620] px-2.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/40 hover:text-white sm:px-3"
              >
                <LogIn className="h-3.5 w-3.5 text-cyan-400 sm:hidden" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                href="/auth/login?mode=register"
                className="hidden rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-300 sm:inline-flex"
              >
                Đăng ký
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu"}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#121620] text-slate-200 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.08] bg-[#0D1017] px-4 py-4 space-y-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={effectiveQuery}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="Tìm mô hình..."
              className="w-full rounded-xl border border-white/10 bg-[#121620] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500"
            />
          </form>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-white/10 bg-[#121620] px-3 py-2.5 text-slate-200"
            >
              Sản phẩm
            </Link>
            {userRole !== "ADMIN" && (
              <>
                <Link
                  href="/vouchers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#121620] px-3 py-2.5 text-cyan-300"
                >
                  Kho Voucher
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#121620] px-3 py-2.5 text-slate-200"
                >
                  Yêu thích ({wishlistCount})
                </Link>
              </>
            )}
            {isLoggedIn ? (
              userRole === "ADMIN" ? (
                <>
                  <Link
                    href="/admin/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2.5 text-cyan-300"
                  >
                    Hồ sơ Admin
                  </Link>
                  <button
                    type="button"
                    onClick={handleAdminLogout}
                    className="col-span-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-center text-rose-300"
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#121620] px-3 py-2.5 text-slate-200"
                >
                  Tài khoản
                </Link>
              )
            ) : (
              <Link
                href="/auth/login?mode=register"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-cyan-400 px-3 py-2.5 text-center font-bold text-slate-950"
              >
                Đăng ký
              </Link>
            )}
            {userRole === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2.5 text-center text-purple-300"
              >
                Trang Quản Trị (Admin)
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
