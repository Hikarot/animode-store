"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ALL_MOCK_PRODUCTS,
  CATEGORIES,
  BRANDS,
  ProductItem,
  ProductVariant,
} from "@/data/mockProducts";
import { CartEntry } from "@/components/CartDrawer";
import { createClient } from "@/lib/supabase/client";
import { fetchCatalogProducts } from "@/lib/catalog";
import { ChatProductContext } from "@/lib/chatContext";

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

export interface BannerItem {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  position: "HERO" | "PROMO_STRIP" | "POPUP";
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (val: string) => UUID_REGEX.test(val);

interface StoreContextType {
  products: ProductItem[];
  categories: { name: string; tag: string }[];
  brands: string[];
  banners: BannerItem[];
  bannersLoaded: boolean;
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
  userRole: "CUSTOMER" | "ADMIN";
  logout: () => Promise<void>;
  chatOpen: boolean;
  setChatOpen: (v: boolean) => void;
  chatProductContext: ChatProductContext | null;
  setChatProductContext: (ctx: ChatProductContext | null) => void;
  openChatWithProduct: (ctx?: ChatProductContext | null) => void;
  refreshStorefrontData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const pathname = usePathname();

  const [products, setProducts] = useState<ProductItem[]>(ALL_MOCK_PRODUCTS);
  const [categories, setCategories] = useState<{ name: string; tag: string }[]>(
    CATEGORIES
  );
  const [brands, setBrands] = useState<string[]>(BRANDS);
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [bannersLoaded, setBannersLoaded] = useState(false);
  const [catalogSource, setCatalogSource] = useState<"supabase" | "fallback">(
    "fallback"
  );
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [vouchers, setVouchers] = useState<VoucherItem[]>(MOCK_VOUCHERS);
  const [savedVouchers, setSavedVouchers] = useState<string[]>([]);
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string | null>(
    null
  );
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [userRole, setUserRole] = useState<"CUSTOMER" | "ADMIN">("CUSTOMER");
  const [chatOpen, setChatOpen] = useState(false);
  const [chatProductContext, setChatProductContext] =
    useState<ChatProductContext | null>(null);

  const openChatWithProduct = (ctx?: ChatProductContext | null) => {
    if (ctx) {
      setChatProductContext(ctx);
    }
    setChatOpen(true);
  };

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

  const refreshStorefrontData = useCallback(async () => {
    // Load real active vouchers from Supabase
    supabase
      .from("vouchers")
      .select("*")
      .eq("is_active", true)
      .then(({ data, error }) => {
        if (!error && data) {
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

    // Load active categories, brands & products from Supabase
    Promise.all([
      supabase.from("categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("brands").select("*").order("name", { ascending: true }),
      fetchCatalogProducts(),
    ]).then(([catRes, brandRes, catalogRes]) => {
      let activeCatNames: Set<string> | null = null;
      if (!catRes.error && catRes.data && catRes.data.length > 0) {
        const activeCats = (catRes.data as { name: string; is_active?: boolean }[]).filter(
          (c) => c.is_active !== false
        );
        activeCatNames = new Set(activeCats.map((c) => c.name));
        setCategories(
          activeCats.map((c) => {
            const matched = CATEGORIES.find((mc) => mc.name === c.name);
            return { name: c.name, tag: matched?.tag ?? "Collector" };
          })
        );
      }

      let activeBrandNames: Set<string> | null = null;
      if (!brandRes.error && brandRes.data && brandRes.data.length > 0) {
        const activeBrands = (brandRes.data as { name: string; is_active?: boolean }[]).filter(
          (b) => b.is_active !== false
        );
        activeBrandNames = new Set(activeBrands.map((b) => b.name));
        setBrands(activeBrands.map((b) => b.name));
      }

      const filteredProducts = catalogRes.products.filter((p) => {
        if (activeCatNames && !activeCatNames.has(p.category)) return false;
        if (activeBrandNames && !activeBrandNames.has(p.brand)) return false;
        return true;
      });
      setProducts(filteredProducts);
      setCatalogSource(catalogRes.source);
    });

    // Load real active banners from Supabase
    supabase
      .from("banners")
      .select("id, title, subtitle, image_url, link_url, position")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) {
          setBanners(data as BannerItem[]);
        }
        setBannersLoaded(true);
      });
  }, [supabase]);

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
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUserId(session?.user?.id ?? null);
      setUserEmail(session?.user?.email ?? "");
      if (event === "SIGNED_OUT" || !session?.user) {
        setUserRole("CUSTOMER");
        setWishlist([]);
        setSavedVouchers([]);
        setAppliedVoucherCode(null);
      }
    });

    refreshStorefrontData();

    return () => subscription.unsubscribe();
  }, [supabase, refreshStorefrontData]);

  useEffect(() => {
    if (pathname === "/" || pathname === "/products" || pathname === "/vouchers") {
      refreshStorefrontData();
    }
  }, [pathname, refreshStorefrontData]);

  // 5. Sync profile role, wishlists & saved vouchers from Supabase when logged in
  useEffect(() => {
    if (!userId) {
      setUserRole("CUSTOMER");
      return;
    }

    supabase
      .from("profiles")
      .select("role, is_locked")
      .eq("id", userId)
      .single()
      .then(async ({ data }) => {
        if (data?.is_locked) {
          await supabase.auth.signOut();
          setUserId(null);
          setUserEmail("");
          setUserRole("CUSTOMER");
          return;
        }
        if (data?.role === "ADMIN") {
          setUserRole("ADMIN");
          setCart([]);
        } else {
          setUserRole("CUSTOMER");
        }
      });

    supabase
      .from("wishlists")
      .select("product_id")
      .eq("user_id", userId)
      .then(({ data, error }) => {
        if (!error && data) {
          const dbIds = data.map((r) => r.product_id);
          setWishlist((prev) => Array.from(new Set([...dbIds, ...prev])));
        }
      });

    supabase
      .from("user_vouchers")
      .select("vouchers ( code )")
      .eq("user_id", userId)
      .then(({ data, error }) => {
        if (!error && data) {
          const codes = data
            .map((r) => {
              const v = Array.isArray(r.vouchers) ? r.vouchers[0] : r.vouchers;
              return (v as { code?: string } | null)?.code;
            })
            .filter((c): c is string => Boolean(c));
          if (codes.length > 0) {
            setSavedVouchers((prev) => Array.from(new Set([...codes, ...prev])));
          }
        }
      });
  }, [userId, supabase]);

  const addToCart = (product: ProductItem, variant: ProductVariant) => {
    if (userRole === "ADMIN") return;
    if (variant.status === "SOLD_OUT" || variant.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.variant.id === variant.id);
      if (existing) {
        const nextQty = Math.min(variant.stock, existing.quantity + 1);
        return prev.map((i) =>
          i.variant.id === variant.id ? { ...i, quantity: nextQty } : i
        );
      }
      return [...prev, { product, variant, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const updateCartQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.variant.id !== variantId) return i;
          const maxQty = i.variant.stock > 0 ? i.variant.stock : 99;
          return { ...i, quantity: Math.min(maxQty, i.quantity + delta) };
        })
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((i) => i.variant.id !== variantId));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedVoucherCode(null);
  };

  const toggleWishlist = (productId: string) => {
    if (userRole === "ADMIN") return;
    const exists = wishlist.includes(productId);
    setWishlist((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    if (userId && isUuid(productId)) {
      if (exists) {
        supabase
          .from("wishlists")
          .delete()
          .eq("user_id", userId)
          .eq("product_id", productId)
          .then(() => {});
      } else {
        supabase
          .from("wishlists")
          .upsert(
            { user_id: userId, product_id: productId },
            { onConflict: "user_id,product_id" }
          )
          .then(() => {});
      }
    }
  };

  const toggleSaveVoucher = (code: string) => {
    if (userRole === "ADMIN") return;
    const exists = savedVouchers.includes(code);
    setSavedVouchers((prev) =>
      exists ? prev.filter((c) => c !== code) : [...prev, code]
    );
    const vObj = vouchers.find((v) => v.code === code);
    if (userId && vObj && isUuid(vObj.id)) {
      if (exists) {
        supabase
          .from("user_vouchers")
          .delete()
          .eq("user_id", userId)
          .eq("voucher_id", vObj.id)
          .then(() => {});
      } else {
        supabase
          .from("user_vouchers")
          .upsert(
            { user_id: userId, voucher_id: vObj.id },
            { onConflict: "user_id,voucher_id" }
          )
          .then(() => {});
      }
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUserId(null);
    setUserEmail("");
    setUserRole("CUSTOMER");
    setCart([]);
    setWishlist([]);
    setSavedVouchers([]);
    setAppliedVoucherCode(null);
    try {
      localStorage.removeItem("animode_cart");
      localStorage.removeItem("animode_wishlist");
    } catch {
      // ignore
    }
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        brands,
        banners,
        bannersLoaded,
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
        userRole,
        logout,
        chatOpen,
        setChatOpen,
        chatProductContext,
        setChatProductContext,
        openChatWithProduct,
        refreshStorefrontData,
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
