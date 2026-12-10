"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, ShieldCheck, UserCog } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function AdminAccountMenu() {
  const router = useRouter();
  const { userEmail, userId, logout } = useStore();
  const [open, setOpen] = useState(false);
  const [displayName, setDisplayName] = useState("Admin AniMode");
  const [avatarUrl, setAvatarUrl] = useState("/images/logo-animode.png");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userId) return;
    fetch("/api/account")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json?.profile) return;
        if (json.profile.full_name) {
          setDisplayName(json.profile.full_name);
        }
        const defAddr = json.profile.default_address as { avatarUrl?: string } | null;
        if (defAddr?.avatarUrl) {
          setAvatarUrl(defAddr.avatarUrl);
        }
      })
      .catch(() => {});
  }, [userId]);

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

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.push("/auth/login");
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-[#090B10] py-1.5 pl-1.5 pr-2.5 text-xs font-semibold text-slate-100 transition hover:border-cyan-400/60"
      >
        <div className="h-6 w-6 overflow-hidden rounded-lg border border-cyan-400/40 bg-[#121620]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
        </div>
        <span className="hidden max-w-[110px] truncate sm:inline">{displayName}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-cyan-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-11 z-40 w-64 rounded-2xl border border-cyan-500/30 bg-[#121620]/95 p-2 text-xs shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl"
        >
          <div className="border-b border-white/10 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-display text-sm font-bold text-white">
                {displayName}
              </p>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                <ShieldCheck className="h-3 w-3" />
                Admin
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              {userEmail || "admin@animode.vn"}
            </p>
          </div>

          <div className="py-1.5 space-y-1">
            <Link
              href="/admin/profile"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-semibold text-slate-200 transition hover:bg-cyan-500/15 hover:text-cyan-300"
            >
              <UserCog className="h-4 w-4 text-cyan-400" />
              <span>Hồ sơ cá nhân</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              role="menuitem"
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left font-semibold text-rose-300 transition hover:bg-rose-500/15"
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
