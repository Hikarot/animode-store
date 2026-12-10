"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  Save,
  KeyRound,
  LogOut,
  Loader2,
  Upload,
  Clock,
  Mail,
  UserCog,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { createClient } from "@/lib/supabase/client";
import { AdminAccountMenu } from "@/components/AdminAccountMenu";

const ADMIN_AVATAR_PRESETS = [
  { label: "AniMode", url: "/images/logo-animode.png" },
  { label: "Gojo 1/7", url: "/images/products/gojo-shibuya.jpg" },
  { label: "Strike Freedom", url: "/images/products/mgex-strike-freedom.jpg" },
  { label: "Malenia 1/4", url: "/images/products/malenia-resin.jpg" },
];

export default function AdminProfilePage() {
  const router = useRouter();
  const { isLoggedIn, userRole, userEmail, logout } = useStore();

  const [loading, setLoading] = useState(true);
  const [roleVerified, setRoleVerified] = useState(false);
  const [email, setEmail] = useState("");
  const [lastSignInAt, setLastSignInAt] = useState<string | null>(null);

  // Khối 1: Thông tin quản trị viên
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("/images/logo-animode.png");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Khối 2: Bảo mật tài khoản
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPass, setSavingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadAdminProfile = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth/login?next=/admin/profile");
        return;
      }

      setEmail(user.email ?? userEmail ?? "");
      setLastSignInAt(user.last_sign_in_at ?? null);

      const res = await fetch("/api/account");
      const json = await res.json();
      if (!res.ok || json.profile?.role !== "ADMIN") {
        setRoleVerified(false);
        return;
      }

      setRoleVerified(true);
      setFullName(json.profile.full_name ?? "Admin AniMode");
      setPhone(json.profile.phone ?? "");
      const defAddr = json.profile.default_address as { avatarUrl?: string } | null;
      if (defAddr?.avatarUrl) {
        setAvatarUrl(defAddr.avatarUrl);
      }
    } finally {
      setLoading(false);
    }
  }, [router, userEmail]);

  useEffect(() => {
    loadAdminProfile();
  }, [loadAdminProfile]);

  const handleUploadAvatar = async (file: File) => {
    setUploadingAvatar(true);
    setProfileMsg(null);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `admin-avatars/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, { upsert: true });

      if (uploadErr) {
        setProfileMsg({
          type: "error",
          text: `Upload ảnh thất bại: ${uploadErr.message}`,
        });
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(filePath);
      setAvatarUrl(publicUrl);
      setProfileMsg({
        type: "success",
        text: "Đã tải ảnh đại diện lên. Bấm 'Lưu thay đổi' để hoàn tất.",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          avatarUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setProfileMsg({
          type: "error",
          text: json.error ?? "Không thể cập nhật thông tin quản trị viên.",
        });
        return;
      }
      setProfileMsg({
        type: "success",
        text: "Đã lưu hồ sơ quản trị viên thành công!",
      });
    } catch {
      setProfileMsg({ type: "error", text: "Lỗi kết nối máy chủ." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    if (newPassword.length < 6) {
      setPassMsg({
        type: "error",
        text: "Mật khẩu mới phải có ít nhất 6 ký tự.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassMsg({
        type: "error",
        text: "Mật khẩu xác nhận không khớp.",
      });
      return;
    }

    setSavingPass(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPassMsg({ type: "error", text: error.message });
        return;
      }
      setPassMsg({
        type: "success",
        text: "Đổi mật khẩu quản trị viên thành công!",
      });
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPassMsg({ type: "error", text: "Lỗi kết nối khi đổi mật khẩu." });
    } finally {
      setSavingPass(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen bg-[#090B10] px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Admin Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/10 bg-[#121620]/90 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#090B10] text-slate-300 transition hover:border-cyan-400/50 hover:text-white"
              title="Quay lại Bảng điều khiển Admin"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-base font-bold text-white sm:text-lg">
                Hồ Sơ <span className="text-cyan-400">Quản Trị Viên</span>
              </h1>
              <p className="text-[11px] text-slate-400">
                AniMode Admin V25 • Tài khoản hệ thống
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="hidden rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white sm:inline-flex"
            >
              Storefront →
            </Link>
            <AdminAccountMenu />
          </div>
        </header>

        {loading ? (
          <div className="flex h-64 items-center justify-center rounded-3xl border border-white/10 bg-[#121620]">
            <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
          </div>
        ) : !isLoggedIn && !roleVerified ? (
          <div className="rounded-3xl border border-amber-400/30 bg-[#121620] p-8 text-center text-xs text-slate-300">
            Vui lòng đăng nhập bằng tài khoản Quản trị viên.
          </div>
        ) : !roleVerified && userRole !== "ADMIN" ? (
          <div className="rounded-3xl border border-rose-500/30 bg-[#121620] p-8 text-center space-y-3">
            <p className="text-sm font-bold text-rose-300">
              Bạn không có quyền truy cập trang Hồ sơ Admin.
            </p>
            <Link
              href="/"
              className="inline-flex rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950"
            >
              Về Trang chủ
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* KHỐI 1: THÔNG TIN QUẢN TRỊ VIÊN */}
            <form
              onSubmit={handleSaveProfile}
              className="space-y-5 rounded-3xl border border-white/10 bg-[#121620] p-6 lg:col-span-7"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <UserCog className="h-5 w-5 text-cyan-400" />
                  <div>
                    <h2 className="font-display text-base font-bold text-white">
                      Thông tin quản trị viên
                    </h2>
                    <p className="text-xs text-slate-400">
                      Cập nhật ảnh đại diện, tên hiển thị & số liên hệ nội bộ
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </span>
              </div>

              {/* Avatar & Upload */}
              <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-[#090B10] p-4 sm:flex-row sm:items-center">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#121620]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatarUrl}
                    alt={fullName || "Admin Avatar"}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-300">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingAvatar ? "Đang tải..." : "Tải ảnh mới"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingAvatar}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadAvatar(f);
                        }}
                      />
                    </label>
                    <span className="text-[11px] text-slate-400">
                      hoặc chọn nhanh:
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ADMIN_AVATAR_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setAvatarUrl(preset.url)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                          avatarUrl === preset.url
                            ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
                            : "border-white/10 bg-[#121620] text-slate-300 hover:border-white/25"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Read-only Email & Role */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <Mail className="h-3.5 w-3.5 text-cyan-400" />
                    Email đăng nhập (Chỉ đọc)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={email}
                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-[#090B10]/70 px-3.5 py-2.5 text-xs text-slate-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                    Vai trò hệ thống (Chỉ đọc)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="Quản trị viên (Admin)"
                    className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-[#090B10]/70 px-3.5 py-2.5 text-xs font-semibold text-cyan-300"
                  />
                </div>
              </div>

              {/* Editable Name & Internal Phone */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-fullname"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Tên hiển thị *
                  </label>
                  <input
                    id="admin-fullname"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Admin AniMode"
                    className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-phone"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Số điện thoại liên hệ nội bộ
                  </label>
                  <input
                    id="admin-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0909123456"
                    className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              {profileMsg && (
                <div
                  className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
                    profileMsg.type === "success"
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/35 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {profileMsg.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
              >
                {savingProfile ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>{savingProfile ? "Đang lưu..." : "Lưu thay đổi"}</span>
              </button>
            </form>

            {/* KHỐI 2: BẢO MẬT TÀI KHOẢN */}
            <div className="space-y-5 lg:col-span-5">
              <form
                onSubmit={handleChangePassword}
                className="space-y-4 rounded-3xl border border-white/10 bg-[#121620] p-6"
              >
                <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
                  <KeyRound className="h-5 w-5 text-cyan-400" />
                  <div>
                    <h2 className="font-display text-base font-bold text-white">
                      Bảo mật tài khoản
                    </h2>
                    <p className="text-xs text-slate-400">
                      Đổi mật khẩu đăng nhập quản trị
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-new-pass"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Mật khẩu mới *
                  </label>
                  <input
                    id="admin-new-pass"
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-confirm-pass"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Xác nhận mật khẩu mới *
                  </label>
                  <input
                    id="admin-confirm-pass"
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    className="w-full rounded-xl border border-white/10 bg-[#090B10] px-3.5 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {passMsg && (
                  <div
                    className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
                      passMsg.type === "success"
                        ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                        : "border-rose-500/35 bg-rose-500/10 text-rose-300"
                    }`}
                  >
                    {passMsg.type === "success" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{passMsg.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingPass}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2.5 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/25 disabled:opacity-50"
                >
                  {savingPass ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <KeyRound className="h-4 w-4" />
                  )}
                  <span>{savingPass ? "Đang cập nhật..." : "Cập nhật mật khẩu"}</span>
                </button>
              </form>

              {/* Phiên đăng nhập & Đăng xuất */}
              <div className="space-y-4 rounded-3xl border border-white/10 bg-[#121620] p-6 text-xs">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <div>
                    <p className="font-semibold text-white">Đăng nhập gần nhất</p>
                    <p className="mt-0.5 text-slate-400">
                      {lastSignInAt
                        ? new Date(lastSignInAt).toLocaleString("vi-VN")
                        : "Không có dữ liệu phiên"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 py-2.5 font-bold text-rose-300 transition hover:bg-rose-500/20"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Đăng xuất khỏi hệ thống</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
