-- ============================================================
-- AniMode Store — Seed 7 New Products (Bringing Live DB to 52/55 Models)
-- Safe to re-run (ON CONFLICT DO NOTHING)
-- ============================================================

-- 1. Insert 7 New Products
INSERT INTO public.products (
  name, slug, description, category_id, brand_id, series_id,
  scale, material, dimensions, condition, release_date_text,
  preorder_deadline, is_featured, is_active
)
VALUES
  (
    'Iron Man Mark LXXXV — Avengers Endgame 1/6 Die-cast',
    'iron-man-mark-85-hot-toys-diecast',
    'Iron Man Mark LXXXV chính hãng Hot Toys tỷ lệ 1/6, chất liệu Die-cast & đèn LED, tình trạng MISB nguyên seal.',
    (SELECT id FROM public.categories WHERE slug = 'resin-gk' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'hot-toys' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'supercars-collection' LIMIT 1),
    '1/6', 'Die-cast / LED', 'Cao 32.5 cm', 'MISB', 'Q2 / 2027',
    '2026-12-25T23:59:59+07:00', TRUE, TRUE
  ),
  (
    'Nendoroid 2B (YoRHa No.2 Type B) — NieR:Automata',
    'nendoroid-2b-nier-automata-gsc',
    'Nendoroid 2B chính hãng Good Smile Company (NieR:Automata), kèm Pod 042 và thanh kiếm Virtuous Contract, tình trạng MISB.',
    (SELECT id FROM public.categories WHERE slug = 'nendoroid' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'good-smile-company' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'nier-automata' LIMIT 1),
    'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho',
    NULL, FALSE, TRUE
  ),
  (
    'Nendoroid Monkey D. Luffy — Wano Country Ver.',
    'nendoroid-luffy-wano-ver',
    'Nendoroid Monkey D. Luffy phiên bản Wano Country chính hãng Good Smile Company (One Piece), tình trạng MISB.',
    (SELECT id FROM public.categories WHERE slug = 'nendoroid' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'good-smile-company' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'one-piece' LIMIT 1),
    'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho',
    NULL, FALSE, TRUE
  ),
  (
    'Porsche 911 GT3 RS (992) Weissach Package 1/18',
    'porsche-911-gt3-rs-weissach-1-18',
    'Mô hình xe Porsche 911 GT3 RS (992) Weissach Package tỉ lệ 1/18 chính hãng AUTOart, mâm vàng & cánh gió carbon.',
    (SELECT id FROM public.categories WHERE slug = 'die-cast' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'autoart' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'supercars-collection' LIMIT 1),
    '1/18', 'Composite / Die-cast', 'Dài 25 cm', 'MISB', 'Q2 / 2027',
    '2026-12-25T23:59:59+07:00', TRUE, TRUE
  ),
  (
    'Mazda RX-7 (FD3S) Spirit R Type A — Titanium Grey 1/18',
    'mazda-rx-7-fd3s-spirit-r-1-18',
    'Mô hình xe JDM huyền thoại Mazda RX-7 FD3S Spirit R tỉ lệ 1/18 chính hãng AUTOart, đèn mắt ếch mở được.',
    (SELECT id FROM public.categories WHERE slug = 'die-cast' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'autoart' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'jdm-legends' LIMIT 1),
    '1/18', 'Composite / Die-cast', 'Dài 24 cm', 'MISB', 'Có sẵn tại kho',
    NULL, FALSE, TRUE
  ),
  (
    'McLaren P1 GTR — Volcano Yellow & Carbon 1/18',
    'mclaren-p1-gtr-volcano-yellow-1-18',
    'Mô hình siêu xe đường đua McLaren P1 GTR Volcano Yellow tỉ lệ 1/18 chính hãng AUTOart, chi tiết carbon sắc nét.',
    (SELECT id FROM public.categories WHERE slug = 'die-cast' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'autoart' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'supercars-collection' LIMIT 1),
    '1/18', 'Composite / Die-cast', 'Dài 25.5 cm', 'MISB', 'Q3 / 2027',
    '2026-12-25T23:59:59+07:00', FALSE, TRUE
  ),
  (
    'Pagani Huayra R — Exposed Carbon & Gold 1/18',
    'pagani-huayra-r-carbon-autoart-1-18',
    'Mô hình hypercar Pagani Huayra R Exposed Carbon tỉ lệ 1/18 chính hãng AUTOart, mâm vàng & 4 ống xả trung tâm.',
    (SELECT id FROM public.categories WHERE slug = 'die-cast' LIMIT 1),
    (SELECT id FROM public.brands WHERE slug = 'autoart' LIMIT 1),
    (SELECT id FROM public.series WHERE slug = 'supercars-collection' LIMIT 1),
    '1/18', 'Composite / Die-cast', 'Dài 26 cm', 'MISB', 'Q3 / 2027',
    '2026-12-25T23:59:59+07:00', TRUE, TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 2. Insert Default Variants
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
  ('iron-man-mark-85-hot-toys-diecast', 'AM-MK85-01', 'PRE_ORDER', 11800000, 4),
  ('nendoroid-2b-nier-automata-gsc', 'AM-N2B-01', 'IN_STOCK', 1450000, 12),
  ('nendoroid-luffy-wano-ver', 'AM-NLF-01', 'IN_STOCK', 1380000, 15),
  ('porsche-911-gt3-rs-weissach-1-18', 'AM-P911-01', 'PRE_ORDER', 6950000, 5),
  ('mazda-rx-7-fd3s-spirit-r-1-18', 'AM-RX7-01', 'IN_STOCK', 5900000, 4),
  ('mclaren-p1-gtr-volcano-yellow-1-18', 'AM-P1G-01', 'PRE_ORDER', 7200000, 4),
  ('pagani-huayra-r-carbon-autoart-1-18', 'AM-PHR-01', 'PRE_ORDER', 8400000, 3)
) AS v(slug, sku, status, price, stock)
JOIN public.products p ON p.slug = v.slug
ON CONFLICT (sku) DO NOTHING;

-- 3. Insert Primary Images
INSERT INTO public.product_images (product_id, image_url, is_primary, sort_order)
SELECT p.id, v.img, TRUE, 0
FROM (VALUES
  ('iron-man-mark-85-hot-toys-diecast', '/images/products/iron-man-mark-85.jpg'),
  ('nendoroid-2b-nier-automata-gsc', '/images/products/nendoroid-2b.jpg'),
  ('nendoroid-luffy-wano-ver', '/images/products/nendoroid-luffy.jpg'),
  ('porsche-911-gt3-rs-weissach-1-18', '/images/products/porsche-911-gt3-rs.jpg'),
  ('mazda-rx-7-fd3s-spirit-r-1-18', '/images/products/mazda-rx7-fd3s.jpg'),
  ('mclaren-p1-gtr-volcano-yellow-1-18', '/images/products/mclaren-p1-gtr.jpg'),
  ('pagani-huayra-r-carbon-autoart-1-18', '/images/products/pagani-huayra-r.jpg')
) AS v(slug, img)
JOIN public.products p ON p.slug = v.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id
);
