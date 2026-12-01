"use client";

import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";

export default function WishlistPage() {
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
  } = useStore();

  const likedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="min-h-screen bg-[#090B10]">
      <Navbar
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
        wishlistCount={wishlist.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <Heart className="h-5 w-5 fill-current" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Bộ Sưu Tập Yêu Thích ({likedProducts.length})
            </h1>
            <p className="text-xs text-slate-400">
              Theo dõi giá bán và hạn đóng cọc của các mô hình bạn đang nhắm tới
            </p>
          </div>
        </div>

        {likedProducts.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#121620] p-12 text-center">
            <p className="text-sm text-slate-400">
              Bạn chưa lưu mô hình nào vào danh sách yêu thích.
            </p>
            <Link
              href="/products"
              className="mt-4 inline-flex rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Xem tất cả mô hình
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {likedProducts.map((product) => (
              <div key={product.id} className="max-w-sm">
                <ProductCard
                  product={product}
                  isWishlisted={true}
                  onToggleWishlist={toggleWishlist}
                  onQuickAdd={addToCart}
                />
              </div>
            ))}
          </div>
        )}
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
