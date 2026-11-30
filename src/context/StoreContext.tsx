"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  ALL_MOCK_PRODUCTS,
  ProductItem,
  ProductVariant,
} from "@/data/mockProducts";
import { CartEntry } from "@/components/CartDrawer";
import { createClient } from "@/lib/supabase/client";
import { fetchCatalogProducts } from "@/lib/catalog";

export interface VoucherItem {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  minOrder: number;
  applicableType: "ALL" | "IN_STOCK" | "PRE_ORDER";
  expiresAt: string;
}

export const MOCK_VOUCHERS: VoucherItem[] = [
  {
    id: "vch-1",
    code: "ANIMODE100",
    title: "Giảm 100.000đ cho đơn từ 2.000.000đ",
    description: "Áp dụng cho tất cả mô hình có sẵn & Pre-order.",
    discountType: "FIXED",
    discountValue: 100000,
    minOrder: 2000000,
    applicableType: "ALL",
    expiresAt: "31/12/2026",
  },
  {
    id: "vch-2",
    code: "GUNPLA10",
    title: "Giảm 10% tối đa 350.000đ dòng Gunpla",
    description: "Chỉ áp dụng cho sản phẩm Có sẵn (In-stock).",
    discountType: "PERCENT",
    discountValue: 10,
    minOrder: 1500000,
    applicableType: "IN_STOCK",
    expiresAt: "15/12/2026",
  },
  {
    id: "vch-3",
    code: "PREORDER200",
    title: "Ưu đãi 200.000đ cho đơn Pre-order từ 5tr",
    description: "Trừ vào tổng giá trị đơn khi thanh toán phần còn lại.",
    discountType: "FIXED",
    discountValue: 200000,
    minOrder: 5000000,
    applicableType: "PRE_ORDER",
    expiresAt: "25/12/2026",
  },
];

interface StoreContextType {
  products: ProductItem[];
  catalogSource: "supabase" | "fallback";
  cart: CartEntry[];
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (product: ProductItem, variant: ProductVariant) => void;
  updateCartQty: (variantId: string, delta: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  vouchers: VoucherItem[];
  savedVouchers: string[];
  toggleSaveVoucher: (code: string) => void;
  appliedVoucherCode: string | null;
  setAppliedVoucherCode: (code: string | null) => void;
  isLoggedIn: boolean;
  userEmail: string;
  userId: string | null;
  logout: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient();

  const [products, setProducts] = useState<ProductItem[]>(ALL_MOCK_PRODUCTS);
  const [catalogSource, setCatalogSource] = useState<"supabase" | "fallback">(
    "fallback"
  );
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [vouchers, setVouchers] = useState<VoucherItem[]>(MOCK_VOUCHERS);
  const [savedVouchers, setSavedVouchers] = useState<string[]>(["ANIMODE100"]);
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string | null>(
    "ANIMODE100"
  );
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");

  // Hydrate cart & wishlist from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("animode_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem("animode_wishlist");
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // ignore invalid JSON
    } finally {
      setCartHydrated(true);
    }
  }, []);

  // Persist cart & wishlist to localStorage
  useEffect(() => {
    if (!cartHydrated) return;
    try {
      localStorage.setItem("animode_cart", JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart, cartHydrated]);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      localStorage.setItem("animode_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, cartHydrated]);

  useEffect(() => {
    // 1. Sync Auth session from Supabase
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        setUserEmail(data.user.email ?? "");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
      setUserEmail(session?.user?.email ?? "");
    });

    // 2. Load real active vouchers from Supabase
    supabase
      .from("vouchers")
      .select("*")
      .eq("is_active", true)
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setVouchers(
            data.map((v) => ({
              id: v.id,
              code: v.code,
              title: v.title,
              description: v.description ?? "",
              discountType: v.discount_type,
              discountValue: v.discount_value,
              minOrder: v.min_order_amount,
              applicableType: v.applicable_type,
              expiresAt: new Date(v.expires_at).toLocaleDateString("vi-VN"),
            }))
          );
        }
      });

    // 3. Load real products from Supabase (fallback to MOCK_PRODUCTS if not seeded yet)
    fetchCatalogProducts().then(({ products: dbProducts, source }) => {
      setProducts(dbProducts);
      setCatalogSource(source);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const addToCart = (product: ProductItem, variant: ProductVariant) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.variant.id === variant.id);
      if (existing) {
        return prev.map((i) =>
          i.variant.id === variant.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, variant, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateCartQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.variant.id === variantId
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((i) => i.variant.id !== variantId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const toggleSaveVoucher = (code: string) => {
    setSavedVouchers((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUserId(null);
    setUserEmail("");
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        catalogSource,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        vouchers,
        savedVouchers,
        toggleSaveVoucher,
        appliedVoucherCode,
        setAppliedVoucherCode,
        isLoggedIn: Boolean(userId),
        userEmail,
        userId,
        logout,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
