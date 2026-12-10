"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  PackagePlus,
  Search,
  Heart,
  ExternalLink,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ChatProductContext } from "@/lib/chatContext";
import { formatVND, ProductItem } from "@/data/mockProducts";

interface ChatMessage {
  id: string;
  sender_role: "CUSTOMER" | "ADMIN";
  message: string;
  product_context?: ChatProductContext | null;
  created_at: string;
}

const QUICK_PROMPTS = [
  "Mẫu này còn hàng / còn slot không shop?",
  "Đặt cọc 30% thì bao lâu hàng về?",
  "Tư vấn chi tiết giúp mình mẫu này nhé!",
];

function toProductContext(product: ProductItem): ChatProductContext {
  const firstVariant = product.variants[0];
  return {
    slug: product.slug,
    name: product.name,
    image: product.galleryImages?.[0] ?? product.imageUrl ?? undefined,
    variantLabel: firstVariant?.name,
    price: firstVariant?.price,
  };
}

export function SupportChatWidget() {
  const pathname = usePathname();
  const {
    isLoggedIn,
    userRole,
    products,
    wishlist,
    chatOpen,
    setChatOpen,
    chatProductContext,
    setChatProductContext,
  } = useStore();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const currentPageProduct = useMemo(() => {
    if (!pathname?.startsWith("/products/")) return null;
    const slug = pathname.replace("/products/", "").split("/")[0];
    return products.find((p) => p.slug === slug) ?? null;
  }, [pathname, products]);

  const pickerProducts = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    const list = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        )
      : products;

    // Prioritize wishlist items at the top when not searching
    const wishSet = new Set(wishlist);
    return [...list]
      .sort((a, b) => Number(wishSet.has(b.id)) - Number(wishSet.has(a.id)))
      .slice(0, 12);
  }, [products, wishlist, pickerSearch]);

  const loadMessages = useCallback(async () => {
    if (!isLoggedIn || userRole === "ADMIN") return;
    try {
      const res = await fetch("/api/chat");
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.messages)) {
        setMessages(json.messages);
      }
    } catch {
      // ignore transient poll error
    }
  }, [isLoggedIn, userRole]);

  useEffect(() => {
    if (!chatOpen || !isLoggedIn || userRole === "ADMIN") return;
    loadMessages();
    const timer = setInterval(loadMessages, 5000);
    return () => clearInterval(timer);
  }, [chatOpen, isLoggedIn, userRole, loadMessages]);

  useEffect(() => {
    if (chatOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, chatOpen, chatProductContext]);

  if (pathname?.startsWith("/admin") || userRole === "ADMIN") {
    return null;
  }

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? draft).trim();
    if (!text || sending) return;
    setSending(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          productContext: chatProductContext,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error ?? "Không thể gửi tin nhắn.");
        return;
      }
      if (json.message) {
        setMessages((prev) => [...prev, json.message as ChatMessage]);
      }
      if (!textOverride) {
        setDraft("");
      }
      setChatProductContext(null);
    } catch {
      setErrorMsg("Lỗi kết nối khi gửi tin nhắn.");
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  const isProductDetail = Boolean(pathname?.startsWith("/products/"));

  return (
    <div
      className={`fixed right-4 z-40 sm:right-6 ${
        isProductDetail && !chatOpen ? "bottom-16 lg:bottom-6" : "bottom-4 sm:bottom-6"
      }`}
    >
      {chatOpen ? (
        <div
          role="dialog"
          aria-label="Chat với AniMode Shop"
          className="relative flex h-[480px] max-h-[72dvh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-cyan-500/35 bg-[#121620]/95 shadow-[0_24px_60px_-15px_rgba(6,182,212,0.45)] backdrop-blur-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0D1017] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <div>
                <p className="font-display text-sm font-bold text-white">
                  Chat Với <span className="text-cyan-400">AniMode</span>
                </p>
                <p className="text-[10px] text-slate-400">
                  Hỏi Pre-order, tình trạng hàng & cọc 30%
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Đóng chat"
              onClick={() => {
                setPickerOpen(false);
                setChatOpen(false);
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          {!isLoggedIn ? (
            <div className="flex flex-1 flex-col items-center justify-center space-y-3 p-6 text-center">
              <MessageCircle className="h-10 w-10 text-cyan-400" />
              {chatProductContext && (
                <div className="flex w-full items-center gap-2.5 rounded-2xl border border-cyan-500/30 bg-[#090B10] p-2.5 text-left">
                  {chatProductContext.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={chatProductContext.image}
                      alt={chatProductContext.name}
                      className="h-11 w-11 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-white">
                      {chatProductContext.name}
                    </p>
                    {chatProductContext.price !== undefined && (
                      <p className="text-[11px] font-bold text-cyan-400">
                        {formatVND(chatProductContext.price)}
                      </p>
                    )}
                  </div>
                </div>
              )}
              <p className="text-xs text-slate-300">
                Đăng nhập tài khoản AniMode để nhắn tin hỏi Shop về sản phẩm và lưu lịch sử hỗ trợ.
              </p>
              <Link
                href={
                  pathname
                    ? `/auth/login?next=${encodeURIComponent(pathname)}`
                    : "/auth/login"
                }
                onClick={() => setChatOpen(false)}
                className="rounded-xl bg-cyan-400 px-5 py-2 text-xs font-bold text-slate-950"
              >
                Đăng nhập ngay →
              </Link>
            </div>
          ) : (
            <>
              {/* Product Picker Overlay */}
              {pickerOpen && (
                <div className="absolute inset-x-0 bottom-[60px] top-[57px] z-20 flex flex-col bg-[#0D1017]/98 backdrop-blur-xl">
                  <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2.5">
                    <span className="text-xs font-bold text-cyan-300">
                      Chọn sản phẩm để hỏi Shop
                    </span>
                    <button
                      type="button"
                      onClick={() => setPickerOpen(false)}
                      className="rounded-md p-1 text-slate-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="border-b border-white/10 p-2.5">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={pickerSearch}
                        onChange={(e) => setPickerSearch(e.target.value)}
                        placeholder="Tìm theo tên, hãng..."
                        className="w-full rounded-xl border border-white/10 bg-[#121620] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
                    {pickerProducts.map((p) => {
                      const isWish = wishlist.includes(p.id);
                      const img = p.galleryImages?.[0] ?? p.imageUrl;
                      const price = p.variants[0]?.price;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setChatProductContext(toProductContext(p));
                            setPickerOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl border border-white/[0.06] bg-[#121620] p-2 text-left transition hover:border-cyan-400/50"
                        >
                          {img ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={img}
                              alt={p.name}
                              className="h-10 w-10 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-10 w-10 shrink-0 rounded-lg bg-white/5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              {isWish && (
                                <Heart className="h-3 w-3 shrink-0 fill-rose-500 text-rose-500" />
                              )}
                              <p className="truncate text-xs font-semibold text-white">
                                {p.name}
                              </p>
                            </div>
                            <p className="text-[11px] text-cyan-400">
                              {price ? formatVND(price) : p.brand}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Messages */}
              <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto p-4 text-xs">
                {messages.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#090B10] p-3 text-slate-400">
                    Xin chào! Bạn cần tư vấn mẫu mô hình nào hoặc kiểm tra lịch Pre-order? Nhắn hoặc đính kèm sản phẩm cho AniMode nhé!
                  </div>
                ) : (
                  messages.map((m) => {
                    const isCustomer = m.sender_role === "CUSTOMER";
                    const ctx = m.product_context;
                    return (
                      <div
                        key={m.id}
                        className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[84%] space-y-2 rounded-2xl px-3.5 py-2 leading-relaxed ${
                            isCustomer
                              ? "bg-cyan-400 font-medium text-slate-950"
                              : "border border-white/10 bg-[#090B10] text-slate-200"
                          }`}
                        >
                          {!isCustomer && (
                            <span className="block text-[10px] font-bold text-cyan-400">
                              AniMode Shop
                            </span>
                          )}
                          {ctx && (
                            <Link
                              href={`/products/${ctx.slug}`}
                              className={`flex items-center gap-2 rounded-xl border p-2 transition ${
                                isCustomer
                                  ? "border-slate-950/15 bg-slate-950/10 hover:bg-slate-950/15"
                                  : "border-white/10 bg-[#121620] hover:border-cyan-400/40"
                              }`}
                            >
                              {ctx.image && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={ctx.image}
                                  alt={ctx.name}
                                  className="h-10 w-10 shrink-0 rounded-lg object-cover"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-bold">
                                  {ctx.name}
                                </p>
                                <div className="flex items-center gap-1.5 text-[10px] opacity-85">
                                  {ctx.variantLabel && (
                                    <span className="truncate">{ctx.variantLabel}</span>
                                  )}
                                  {ctx.price !== undefined && (
                                    <span className="font-bold">
                                      {formatVND(ctx.price)}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                            </Link>
                          )}
                          <p className="break-words whitespace-pre-wrap">{m.message}</p>
                        </div>
                      </div>
                    );
                  })
                )}
                {errorMsg && (
                  <p className="rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-[11px] text-rose-300">
                    {errorMsg}
                  </p>
                )}
              </div>

              {/* Attached Product Preview OR Quick Attach current PDP */}
              {chatProductContext ? (
                <div className="border-t border-white/10 bg-[#0B0E14] px-3 py-2 space-y-1.5">
                  <div className="flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-[#121620] p-2">
                    {chatProductContext.image && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={chatProductContext.image}
                        alt={chatProductContext.name}
                        className="h-9 w-9 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-white">
                        {chatProductContext.name}
                      </p>
                      <p className="truncate text-[10px] text-cyan-300">
                        {chatProductContext.variantLabel
                          ? `${chatProductContext.variantLabel} • `
                          : ""}
                        {chatProductContext.price !== undefined
                          ? formatVND(chatProductContext.price)
                          : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Bỏ đính kèm sản phẩm"
                      onClick={() => setChatProductContext(null)}
                      className="rounded-md p-1 text-slate-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={sending}
                        onClick={() => sendMessage(q)}
                        className="shrink-0 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-medium text-cyan-300 hover:bg-cyan-500/20"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                currentPageProduct && (
                  <div className="border-t border-white/10 bg-[#0B0E14] px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setChatProductContext(toProductContext(currentPageProduct))
                      }
                      className="flex w-full items-center justify-between rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
                    >
                      <span className="truncate">
                        + Đính kèm mẫu đang xem: {currentPageProduct.name}
                      </span>
                    </button>
                  </div>
                )
              )}

              {/* Input Bar */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-1.5 border-t border-white/10 bg-[#0D1017] p-2.5"
              >
                <button
                  type="button"
                  title="Đính kèm sản phẩm"
                  aria-label="Chọn sản phẩm để hỏi"
                  onClick={() => setPickerOpen((v) => !v)}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                    pickerOpen
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
                      : "border-white/10 bg-[#121620] text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300"
                  }`}
                >
                  <PackagePlus className="h-4 w-4" />
                </button>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Nhập tin nhắn gửi Shop..."
                  className="flex-1 rounded-xl border border-white/10 bg-[#121620] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Gửi tin nhắn"
                  disabled={sending || !draft.trim()}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400 text-slate-950 transition hover:bg-cyan-300 disabled:opacity-40"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label="Mở chat với Shop"
          className="flex items-center gap-2 rounded-full border border-cyan-400/50 bg-[#121620]/95 px-4 py-3 text-xs font-bold text-cyan-300 shadow-[0_12px_35px_-8px_rgba(6,182,212,0.55)] backdrop-blur-xl transition hover:scale-105 hover:bg-cyan-400 hover:text-slate-950"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Chat với Shop</span>
        </button>
      )}
    </div>
  );
}
