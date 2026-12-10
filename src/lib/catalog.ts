import { createClient } from "@/lib/supabase/client";
import {
  ALL_MOCK_PRODUCTS,
  ProductItem,
  ProductStatus,
} from "@/data/mockProducts";

const CATEGORY_GRADIENTS: Record<string, string> = {
  "Scale Figure": "from-cyan-500/30 via-blue-600/20 to-slate-900",
  "Gunpla / Mecha": "from-amber-500/25 via-yellow-600/15 to-slate-900",
  "Resin / GK": "from-rose-500/30 via-red-700/20 to-slate-900",
  Nendoroid: "from-sky-400/25 via-indigo-500/20 to-slate-900",
  "Die-cast": "from-orange-500/25 via-slate-700/30 to-slate-900",
};

export async function fetchCatalogProducts(): Promise<{
  products: ProductItem[];
  source: "supabase" | "fallback";
}> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        id, slug, name, description, scale, material, dimensions, condition, release_date_text, preorder_deadline, is_featured,
        categories ( name ),
        brands ( name ),
        series ( name ),
        product_variants ( id, variant_name, price, compare_at_price, status, stock_quantity ),
        product_images ( image_url, is_primary, sort_order )
      `
      )
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (error || !data) {
      return { products: ALL_MOCK_PRODUCTS, source: "fallback" };
    }

    const mapped: ProductItem[] = data.map((row) => {
      const catName =
        (Array.isArray(row.categories)
          ? row.categories[0]?.name
          : (row.categories as { name?: string } | null)?.name) ?? "Scale Figure";
      const brandName =
        (Array.isArray(row.brands)
          ? row.brands[0]?.name
          : (row.brands as { name?: string } | null)?.name) ?? "AniMode";
      const seriesName =
        (Array.isArray(row.series)
          ? row.series[0]?.name
          : (row.series as { name?: string } | null)?.name) ?? "Original";

      const variants = (row.product_variants ?? []).map((v) => ({
        id: v.id,
        name: v.variant_name,
        price: v.price,
        compareAtPrice: v.compare_at_price ?? undefined,
        status: v.status as ProductStatus,
        stock: v.stock_quantity,
      }));

      const images = ((row.product_images ?? []) as {
        image_url: string;
        is_primary: boolean;
        sort_order: number;
      }[]).sort((a, b) => {
        if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
        return (a.sort_order ?? 0) - (b.sort_order ?? 0);
      });
      const mockMatch = ALL_MOCK_PRODUCTS.find((m) => m.slug === row.slug);
      const fallbackImage = mockMatch?.imageUrl;
      const primaryImg = images[0]?.image_url ?? fallbackImage;
      const galleryImages =
        images.length > 1
          ? images.map((im) => im.image_url)
          : mockMatch?.galleryImages && mockMatch.galleryImages.length > 1
            ? Array.from(
                new Set([
                  ...(primaryImg ? [primaryImg] : []),
                  ...mockMatch.galleryImages,
                ])
              )
            : primaryImg
              ? [primaryImg]
              : [];

      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        brand: brandName,
        series: seriesName,
        category: catName as ProductItem["category"],
        scale: row.scale ?? "Non-scale",
        material: row.material ?? "PVC / ABS",
        dimensions: row.dimensions ?? "Đang cập nhật",
        condition: (row.condition as "MISB" | "BIB") ?? "MISB",
        releaseDate: row.release_date_text ?? "Đang cập nhật",
        preorderDeadline: row.preorder_deadline ?? undefined,
        accentGradient:
          CATEGORY_GRADIENTS[catName] ??
          "from-cyan-500/30 via-blue-600/20 to-slate-900",
        imageUrl: primaryImg,
        galleryImages,
        rating: 4.9,
        reviewCount: 24,
        description: row.description ?? "",
        galleryLabels:
          galleryImages.length > 1
            ? galleryImages.map((_, idx) =>
                idx === 0 ? "Ảnh chính" : `Góc chụp ${idx + 1}`
              )
            : ["Góc chính diện", "Cận chi tiết", "Góc nghiêng", "Hộp nguyên seal"],
        variants:
          variants.length > 0
            ? variants
            : [
                {
                  id: `${row.id}-std`,
                  name: "Standard",
                  price: 0,
                  status: "SOLD_OUT",
                  stock: 0,
                },
              ],
      };
    });

    // Merge any extra catalog items not yet inserted into Supabase so all 55 models appear seamlessly
    const dbSlugs = new Set(mapped.map((m) => m.slug));
    const remainingExtras = ALL_MOCK_PRODUCTS.filter(
      (m) => !dbSlugs.has(m.slug)
    );
    return { products: [...mapped, ...remainingExtras], source: "supabase" };
  } catch {
    return { products: ALL_MOCK_PRODUCTS, source: "fallback" };
  }
}
