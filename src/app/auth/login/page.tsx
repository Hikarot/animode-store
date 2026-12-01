"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register") {
      setMode("REGISTER");
    }
    if (params.get("locked") === "1") {
      setMessage({
        type: "error",
        text: "Tài khoản của bạn đã bị khóa bởi Quản trị viên.",
      });
    }
  }, []);
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (mode === "LOGIN") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        if (data.user) {
          const { data: prof } = await supabase
            .from("profiles")
            .select("is_locked")
            .eq("id", data.user.id)
            .single();
          if (prof?.is_locked) {
            await supabase.auth.signOut();
            throw new Error("Tài khoản của bạn đã bị khóa bởi Quản trị viên.");
          }
        }
        const params = new URLSearchParams(window.location.search);
        const nextPath = params.get("next");
        router.push(nextPath && nextPath.startsWith("/") ? nextPath : "/account");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName || email.split("@")[0] },
          },
        });
        if (error) throw error;
        if (data.session) {
          router.push("/account");
          router.refresh();
        } else {
          setMessage({
            type: "success",
            text: "Đăng ký thành công! Vui lòng kiểm tra Email để xác nhận tài khoản.",
          });
        }
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Có lỗi xảy ra, vui lòng thử lại.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090B10] px-4">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121620] p-8 shadow-2xl">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-cyan-400/35 bg-[#090B10] p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-animode.png"
              alt="AniMode Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <span className="font-display text-2xl font-bold text-white">
            Ani<span className="text-cyan-400">Mode</span>
          </span>
        </Link>

        <h1 className="text-center font-display text-xl font-bold text-white">
          {mode === "LOGIN" ? "Đăng Nhập Thành Viên" : "Đăng Ký Tài Khoản Mới"}
        </h1>
        <p className="mt-1 text-center text-xs text-slate-400">
          {mode === "LOGIN"
            ? "Đăng nhập để đặt mua mô hình & theo dõi công nợ cọc 30%"
            : "Tạo tài khoản AniMode để nhận ưu đãi & đặt cọc Pre-order 30%"}
        </p>

        {message && (
          <div
            className={`mt-4 rounded-xl border p-3 text-xs ${
              message.type === "error"
                ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "REGISTER" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Họ và tên
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Minh Khôi"
                className="w-full rounded-xl border border-white/10 bg-[#090B10] px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/10 bg-[#090B10] px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Mật khẩu (tối thiểu 6 ký tự)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/10 bg-[#090B10] px-4 py-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.4)] hover:bg-cyan-300 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>{mode === "LOGIN" ? "Đăng nhập" : "Tạo tài khoản"}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          {mode === "LOGIN" ? (
            <>
              Chưa có tài khoản?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("REGISTER");
                  setMessage(null);
                  window.history.replaceState(null, "", "/auth/login?mode=register");
                }}
                className="font-semibold text-cyan-400 hover:underline"
              >
                Đăng ký ngay
              </button>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("LOGIN");
                  setMessage(null);
                  window.history.replaceState(null, "", "/auth/login");
                }}
                className="font-semibold text-cyan-400 hover:underline"
              >
                Đăng nhập
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
