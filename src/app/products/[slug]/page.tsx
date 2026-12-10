"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  ZoomIn,
  ShieldCheck,
  Clock,
  Star,
  X,
  Check,
  MessageSquare,
  MessageCircle,
  Send,
} from "lucide-react";
import {
  calcDeposit30,
  formatVND,
} from "@/data/mockProducts";
import { useStore } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { FigureVisual } from "@/components/FigureVisual";
import { CartDrawer } from "@/components/CartDrawer";
import { createClient } from "@/lib/supabase/client";

interface DBReview {
  id: string;
  rating: number | null;
  comment: string;
  admin_reply: string | null;
  created_at: string;
  profiles?: { full_name: string } | { full_name: string }[] | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const {
    products,
    cart,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    wishlist,
    toggleWishlist,
    isLoggedIn,
    userId,
    userEmail,
    userRole,
    openChatWithProduct,
  } = useStore();
  const isAdmin = userRole === "ADMIN";

  const foundProduct = products.find((p) => p.slug === slug);
  const product = foundProduct ?? products[0];

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedGalleryIdx(0);
    setLightboxOpen(false);
  }, [slug]);

  const [reviews, setReviews] = useState<DBReview[]>([]);
  const [commentText, setCommentText] = useState("");
  const [ratingVal, setRatingVal] = useState<number>(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!UUID_REGEX.test(product.id)) return;
    const supabase = createClient();
    supabase
      .from("reviews")
      .select("id, rating, comment, admin_reply, created_at, profiles(full_name)")
      .eq("product_id", product.id)
      .eq("status", "PUBLISHED")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setReviews(data as DBReview[]);
      });
  }, [product.id]);

  const [reviewError, setReviewError] = useState<string | null>(null);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !commentText.trim() || !UUID_REGEX.test(product.id)) return;
    setSubmittingReview(true);
    setReviewError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: ratingVal,
          comment: commentText.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setReviewError(json.error ?? "Không thể gửi đánh giá.");
        return;
      }
      if (json.review) {
        setReviews((prev) => [
          {
            ...(json.review as DBReview),
            profiles: { full_name: userEmail.split("@")[0] },
          },
          ...prev,
        ]);
        setCommentText("");
      }
    } catch {
      setReviewError("Lỗi kết nối khi gửi đánh giá.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const isPreOrder = variant.status === "PRE_ORDER";
  const isSoldOut = variant.status === "SOLD_OUT";
  const deposit = calcDeposit30(variant.price);
  const wishlisted = wishlist.includes(product.id);

  const handleAddToCart = () => {
    addToCart(product, variant);
  };

  if (!foundProduct) {
    return (
      <div className="min-h-screen bg-[#090B10]">
        <Navbar
          cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
          wishlistCount={wishlist.length}
          onOpenCart={() => setCartOpen(true)}
        />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold text-white">
            Không tìm thấy mô hình
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Sản phẩm bạn tìm kiếm không tồn tại hoặc đã ngừng kinh doanh.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950"
          >
            Xem danh mục mô hình
          </Link>
        </main>
        <CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          onUpdateQty={updateCartQty}
          onRemove={removeFromCart}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090B10]">
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 sm:pt-8 lg:pb-10">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-xs text-slate-400">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-cyan-400 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Trang chủ
          </Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="truncate text-slate-200">{product.name}</span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          {/* LEFT: Gallery Showcase */}
          <div className="space-y-4 lg:col-span-6">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-[#121620]">
              <FigureVisual
                product={product}
                size="lg"
                galleryIndex={selectedGalleryIdx}
                label={product.galleryLabels[selectedGalleryIdx]}
                className="h-full w-full"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/65 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:border-cyan-400/60 hover:text-cyan-300"
              >
                <ZoomIn className="h-4 w-4" />
                Phóng to chi tiết
              </button>
            </div>

            {/* Thumbnails */}
            {(() => {
              const realCount =
                product.galleryImages && product.galleryImages.length > 1
                  ? product.galleryImages.length
                  : 1;
              const visibleLabels =
                realCount > 1
                  ? Array.from({ length: realCount }, (_, idx) =>
                      product.galleryLabels[idx] ?? `Góc ${idx + 1}`
                    )
                  : [product.galleryLabels[0] ?? "Góc chính diện"];
              return (
                <div className="grid grid-cols-4 gap-3">
                  {visibleLabels.map((label, idx) => (
                    <button
                      key={`${label}-${idx}`}
                      type="button"
                      onClick={() => setSelectedGalleryIdx(idx)}
                      className={`overflow-hidden rounded-xl border p-1.5 text-center transition ${
                        selectedGalleryIdx === idx
                          ? "border-cyan-400 bg-cyan-500/15 shadow-[0_0_16px_-4px_rgba(6,182,212,0.5)]"
                          : "border-white/10 bg-[#121620] hover:border-white/25"
                      }`}
                    >
                      <div className="mb-1.5 h-16 w-full overflow-hidden rounded-lg">
                        <FigureVisual
                          product={product}
                          size="sm"
                          galleryIndex={idx}
                          className="h-full w-full"
                        />
                      </div>
                      <span className="block truncate text-[11px] font-medium text-slate-300">
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* RIGHT: Info, Variants & Pre-order Box */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-400">
                  {product.brand}
                </span>
                <span className="text-xs text-slate-400">
                  Series: <strong className="text-slate-200">{product.series}</strong>
                </span>
              </div>

              <h1 className="mt-3 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                {product.name}
              </h1>

              <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1 font-semibold text-amber-400">
                  <Star className="h-4 w-4 fill-current" />
                  {product.rating} ({product.reviewCount} đánh giá)
                </span>
                <span>Tình trạng: {product.condition}</span>
                <span>Tỉ lệ: {product.scale}</span>
              </div>
            </div>

            {/* Price & Deposit Box */}
            <div className="rounded-2xl border border-white/10 bg-[#121620] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400">
                    {isPreOrder ? "Giá dự kiến" : "Giá bán"}
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-bold text-white tabular-nums">
                      {formatVND(variant.price)}
                    </span>
                    {variant.compareAtPrice && (
                      <span className="text-sm text-slate-500 line-through tabular-nums">
                        {formatVND(variant.compareAtPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={`rounded-lg px-3 py-1 text-xs font-bold uppercase ${
                    isSoldOut
                      ? "bg-rose-500/20 text-rose-300"
                      : isPreOrder
                        ? "bg-amber-400/20 text-amber-300"
                        : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {isSoldOut
                    ? "Hết hàng"
                    : isPreOrder
                      ? `Pre-order • Còn ${variant.stock} slot`
                      : `Có sẵn • Còn ${variant.stock} sp`}
                </span>
              </div>

              {isPreOrder && (
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-xs">
                  <div>
                    <span className="text-amber-200/80">Đặt cọc hôm nay (30%)</span>
                    <p className="mt-0.5 font-display text-lg font-bold text-amber-300 tabular-nums">
                      {formatVND(deposit)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-300">Còn lại khi hàng về (70%)</span>
                    <p className="mt-0.5 font-display text-lg font-bold text-white tabular-nums">
                      {formatVND(variant.price - deposit)}
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 border-t border-amber-400/20 pt-2 text-amber-200">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      Phát hành dự kiến: <strong>{product.releaseDate}</strong>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Variant Selector */}
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Chọn phiên bản ({product.variants.length})
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                      selectedVariantIdx === idx
                        ? "border-cyan-400 bg-cyan-500/15 text-white"
                        : "border-white/10 bg-[#121620] text-slate-300 hover:border-white/25"
                    }`}
                  >
                    {selectedVariantIdx === idx && (
                      <Check className="h-3.5 w-3.5 text-cyan-400" />
                    )}
                    <span>{v.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={isSoldOut || isAdmin}
                onClick={handleAddToCart}
                className={`flex min-w-[200px] flex-1 items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold uppercase tracking-wide transition ${
                  isSoldOut || isAdmin
                    ? "cursor-not-allowed bg-white/10 text-slate-500"
                    : isPreOrder
                      ? "bg-amber-400 text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.35)] hover:bg-amber-300"
                      : "bg-cyan-400 text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.4)] hover:bg-cyan-300"
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                {isAdmin
                  ? "Chế độ xem trước (Admin)"
                  : isSoldOut
                    ? "Tạm hết hàng"
                    : isPreOrder
                      ? `Đặt cọc 30% (${formatVND(deposit)})`
                      : "Thêm vào giỏ hàng"}
              </button>

              {!isAdmin && (
                <button
                  type="button"
                  onClick={() =>
                    openChatWithProduct({
                      slug: product.slug,
                      name: product.name,
                      image:
                        product.galleryImages?.[selectedGalleryIdx] ??
                        product.galleryImages?.[0] ??
                        product.imageUrl ??
                        undefined,
                      variantLabel: variant.name,
                      price: variant.price,
                    })
                  }
                  className="flex items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-4 text-xs font-bold uppercase tracking-wide text-cyan-300 transition hover:bg-cyan-500/20"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat hỏi Shop</span>
                </button>
              )}

              {!isAdmin && (
                <button
                  type="button"
                  aria-label={wishlisted ? "Bỏ khỏi yêu thích" : "Thêm vào yêu thích"}
                  onClick={() => toggleWishlist(product.id)}
                  className={`flex w-14 items-center justify-center rounded-xl border transition ${
                    wishlisted
                      ? "border-rose-500/50 bg-rose-500/15 text-rose-400"
                      : "border-white/15 bg-[#121620] text-slate-300 hover:border-rose-400/50 hover:text-rose-400"
                  }`}
                >
                  <Heart className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`} />
                </button>
              )}
            </div>

            {/* Description & Specs Table */}
            <div className="space-y-4 rounded-2xl border border-white/10 bg-[#121620] p-5">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Thông số kỹ thuật
              </h3>
              <p className="text-sm leading-relaxed text-slate-300">
                {product.description}
              </p>
              <div className="grid grid-cols-2 gap-y-2.5 border-t border-white/10 pt-3 text-xs">
                <span className="text-slate-400">Hãng sản xuất</span>
                <span className="font-medium text-white">{product.brand}</span>
                <span className="text-slate-400">Tỉ lệ (Scale)</span>
                <span className="font-medium text-white">{product.scale}</span>
                <span className="text-slate-400">Chất liệu</span>
                <span className="font-medium text-white">{product.material}</span>
                <span className="text-slate-400">Kích thước</span>
                <span className="font-medium text-white">{product.dimensions}</span>
                <span className="text-slate-400">Tình trạng</span>
                <span className="flex items-center gap-1 font-medium text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {product.condition} Chính hãng
                </span>
              </div>
            </div>

            {/* Real Reviews & Q&A */}
            <div className="rounded-2xl border border-white/10 bg-[#121620] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                  <MessageSquare className="h-4 w-4 text-cyan-400" />
                  Đánh giá & Hỏi đáp ({reviews.length})
                </h3>
              </div>

              {isLoggedIn && UUID_REGEX.test(product.id) ? (
                <form onSubmit={handleSubmitReview} className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span>Đánh giá:</span>
                    {[5, 4, 3, 2, 1].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRatingVal(s)}
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          ratingVal === s
                            ? "bg-amber-400 text-slate-950"
                            : "bg-white/5 text-slate-400 hover:text-white"
                        }`}
                      >
                        {s}★
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Viết đánh giá hoặc đặt câu hỏi về sản phẩm..."
                      className="flex-1 rounded-xl border border-white/10 bg-[#090B10] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submittingReview || !commentText.trim()}
                      className="flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Gửi
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-xs text-slate-400">
                  <Link href="/auth/login" className="text-cyan-400 hover:underline">
                    Đăng nhập tài khoản AniMode
                  </Link>{" "}
                  để gửi đánh giá hoặc câu hỏi cho shop.
                </p>
              )}

              <div className="space-y-3">
                {reviewError && (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                    {reviewError}
                  </p>
                )}
                {reviews.length === 0 ? (
                  <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs text-slate-400">
                    Chưa có đánh giá nào cho sản phẩm này — hãy là người đầu tiên chia sẻ cảm nhận!
                  </p>
                ) : (
                  reviews.map((rev) => {
                    const author =
                      (Array.isArray(rev.profiles)
                        ? rev.profiles[0]?.full_name
                        : rev.profiles?.full_name) ?? "Thành viên AniMode";
                    return (
                      <div
                        key={rev.id}
                        className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">{author}</span>
                          {rev.rating && (
                            <span className="text-amber-400">
                              {"★".repeat(rev.rating)}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-300">{rev.comment}</p>
                        {rev.admin_reply && (
                          <div className="rounded-lg border-l-2 border-cyan-400 bg-cyan-500/10 p-2.5 text-slate-200">
                            <strong className="text-cyan-400">AniMode Shop:</strong>{" "}
                            {rev.admin_reply}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            aria-label="Đóng phóng to ảnh"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="aspect-[4/5] w-full max-w-lg overflow-hidden rounded-3xl border border-cyan-500/40"
          >
            <FigureVisual
              product={product}
              size="lg"
              galleryIndex={selectedGalleryIdx}
              label={`Zoom: ${product.galleryLabels[selectedGalleryIdx]}`}
              className="h-full w-full"
            />
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Action Bar */}
      {!isAdmin && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-white/10 bg-[#090B10]/95 px-3 py-2.5 backdrop-blur-xl lg:hidden">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] text-slate-400">{variant.name}</p>
            <p className="font-display text-sm font-bold text-white tabular-nums">
              {formatVND(variant.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openChatWithProduct({
                slug: product.slug,
                name: product.name,
                image:
                  product.galleryImages?.[selectedGalleryIdx] ??
                  product.galleryImages?.[0] ??
                  product.imageUrl ??
                  undefined,
                variantLabel: variant.name,
                price: variant.price,
              })
            }
            className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 text-xs font-bold text-cyan-300"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Hỏi Shop</span>
          </button>
          <button
            type="button"
            disabled={isSoldOut}
            onClick={handleAddToCart}
            className={`flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold uppercase ${
              isSoldOut
                ? "cursor-not-allowed bg-white/10 text-slate-500"
                : isPreOrder
                  ? "bg-amber-400 text-slate-950"
                  : "bg-cyan-400 text-slate-950"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>
              {isSoldOut ? "Hết hàng" : isPreOrder ? "Cọc 30%" : "Thêm giỏ"}
            </span>
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
      />
    </div>
  );
}
