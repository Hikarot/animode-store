import type { MetadataRoute } from "next";
import { ALL_MOCK_PRODUCTS } from "@/data/mockProducts";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://animode.vn";

  const staticRoutes = [
    "",
    "/products",
    "/vouchers",
    "/wishlist",
    "/cart",
    "/auth/login",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const productRoutes = ALL_MOCK_PRODUCTS.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...productRoutes];
}
