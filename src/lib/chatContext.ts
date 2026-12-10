export interface ChatProductContext {
  slug: string;
  name: string;
  image?: string;
  variantLabel?: string;
  price?: number;
}

/**
 * Sanitizes untrusted client payload into a bounded ChatProductContext object.
 */
export function sanitizeProductContext(raw: unknown): ChatProductContext | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const slug = String(obj.slug ?? "").trim().slice(0, 200);
  const name = String(obj.name ?? "").trim().slice(0, 200);
  if (!slug || !name) return null;

  const image = obj.image ? String(obj.image).trim().slice(0, 500) : undefined;
  const variantLabel = obj.variantLabel
    ? String(obj.variantLabel).trim().slice(0, 120)
    : undefined;
  const parsedPrice = Number(obj.price);
  const price =
    Number.isFinite(parsedPrice) && parsedPrice > 0 ? Math.round(parsedPrice) : undefined;

  return {
    slug,
    name,
    ...(image ? { image } : {}),
    ...(variantLabel ? { variantLabel } : {}),
    ...(price !== undefined ? { price } : {}),
  };
}
