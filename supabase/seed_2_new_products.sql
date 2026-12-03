-- ============================================================
-- AniMode Store — Seed 2 New Products (Levi Resin 1/6 & Yor Scale 1/7)
-- Safe to re-run (ON CONFLICT DO NOTHING)
-- ============================================================

-- 1. Ensure Attack on Titan series exists
INSERT INTO public.series (name, slug)
VALUES ('Attack on Titan', 'attack-on-titan')
ON CONFLICT (slug) DO NOTHING;

-- 2. Insert 2 New Products
INSERT INTO public.products (
  name, slug, description, category_id, brand_id, series_id,
  scale, material, dimensions, condition, release_date_text,
  preorder_deadline, is_featured, is_active
)
VALUES
  (
    'Levi Ackerman — Survey Corps Smoke Slash 1/6 Resin',
    'levi-ackerman-beast-titan-slash-resin-1-6',
    'Tượng Resin cao cấp Levi Ackerman tỉ lệ 1/6 chính hãng Prime 1 Studio (Attack on Titan), hiệu ứng khói động cơ 3D & đế đá đổ nát.',
    (SELECT id FROM public.categories WHERE slug = 'resin-gk' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'prime-1-studio' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'attack-on-titan' LIMIT 1),
    '1/6', 'Polystone / Resin', 'Cao 38 cm', 'MISB', 'Q3 / 2027',
    '2026-12-25T23:59:59+07:00', TRUE, TRUE
  ),
  (
    'Yor Forger — Thorn Princess Evening Dress 1/7 Scale',
    'yor-forger-thorn-princess-scale-1-7',
    'Mô hình Scale Figure Yor Forger (Thorn Princess) tỉ lệ 1/7 chính hãng Aniplex (SPY x FAMILY), váy dạ hội đen & đế hoa hồng đỏ.',
    (SELECT id FROM public.categories WHERE slug = 'scale-figure' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'aniplex' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'spy-x-family' LIMIT 1),
    '1/7', 'PVC / ABS', 'Cao 24 cm', 'MISB', 'Có sẵn tại kho',
    NULL, TRUE, TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 3. Insert Default Variants
INSERT INTO public.product_variants (product_id, sku, variant_name, status, price, deposit_type, deposit_value, stock_quantity)
SELECT
  p.id,
  v.sku,
  'Standard Edition',
  v.status,
  v.price,
  'PERCENT',
  30,
  v.stock
FROM (VALUES
  ('levi-ackerman-beast-titan-slash-resin-1-6', 'AM-LEVI-01', 'PRE_ORDER', 12900000, 4),
  ('yor-forger-thorn-princess-scale-1-7', 'AM-YOR-01', 'IN_STOCK', 4650000, 7)
) AS v(slug, sku, status, price, stock)
JOIN public.products p ON p.slug = v.slug
ON CONFLICT (sku) DO NOTHING;

-- 4. Insert Primary Images
INSERT INTO public.product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, v.img, TRUE, 0
FROM (VALUES
  ('levi-ackerman-beast-titan-slash-resin-1-6', '/images/products/levi-ackerman-resin.jpg'),
  ('yor-forger-thorn-princess-scale-1-7', '/images/products/yor-thorn-scale.jpg')
) AS v(slug, img)
JOIN public.products p ON p.slug = v.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id
);
