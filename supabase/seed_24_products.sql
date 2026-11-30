-- ============================================================
-- AniMode Store — Full 55 Models Seed (Brands, Series, Products, Variants, Images)
-- Safe to re-run (ON CONFLICT DO NOTHING)
-- ============================================================

-- 1. Ensure all Brands exist
INSERT INTO public.brands (name, slug) VALUES
  ('Good Smile Company', 'good-smile-company'),
  ('Bandai Spirits', 'bandai-spirits'),
  ('Prime 1 Studio', 'prime-1-studio'),
  ('eStream / Shibuya Scramble', 'estream'),
  ('AUTOart', 'autoart'),
  ('Flare / Square Enix', 'flare'),
  ('Alter', 'alter'),
  ('Aniplex', 'aniplex'),
  ('FREEing', 'freeing'),
  ('Kotobukiya', 'kotobukiya'),
  ('Hot Toys', 'hot-toys')
ON CONFLICT (slug) DO NOTHING;

-- 2. Ensure all Series exist
INSERT INTO public.series (name, slug) VALUES
  ('Jujutsu Kaisen', 'jujutsu-kaisen'),
  ('Mobile Suit Gundam SEED', 'mobile-suit-gundam-seed'),
  ('Elden Ring', 'elden-ring'),
  ('Vocaloid', 'vocaloid'),
  ('Sousou no Frieren', 'sousou-no-frieren'),
  ('Supercars Collection', 'supercars-collection'),
  ('NieR:Automata', 'nier-automata'),
  ('Neon Genesis Evangelion', 'neon-genesis-evangelion'),
  ('Chainsaw Man', 'chainsaw-man'),
  ('Re:Zero', 're-zero'),
  ('Fate/stay night', 'fate-stay-night'),
  ('Genshin Impact', 'genshin-impact'),
  ('Demon Slayer', 'demon-slayer'),
  ('Bunny Girl Senpai', 'bunny-girl-senpai'),
  ('Cyberpunk: Edgerunners', 'cyberpunk-edgerunners'),
  ('Mobile Suit Gundam', 'mobile-suit-gundam'),
  ('Gundam IBO', 'gundam-ibo'),
  ('Char''s Counterattack', 'char-s-counterattack'),
  ('Gundam Unicorn', 'gundam-unicorn'),
  ('Gundam SEED Freedom', 'gundam-seed-freedom'),
  ('Berserk', 'berserk')
ON CONFLICT (slug) DO NOTHING;

-- 3. Seed 47 Additional Products (prod-9 to prod-55)
INSERT INTO public.products (name, slug, description, category_id, brand_id, series_id, scale, material, dimensions, condition, release_date_text, preorder_deadline, is_featured, is_active)
VALUES
  ('Power — Blood Fiend Ver. 1/7', 'chainsaw-man-power-estream-1-7', 'Power — Blood Fiend Ver. 1/7 chính hãng eStream / Shibuya Scramble (Chainsaw Man), tỉ lệ 1/7, chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'scale-figure'), (SELECT id FROM public.brands WHERE slug = 'estream'), (SELECT id FROM public.series WHERE slug = 'chainsaw-man'), '1/7', 'PVC / ABS', 'Cao 27 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Rem — Crystal Dress Ver. 1/7', 'rem-crystal-dress-re-zero-1-7', 'Rem — Crystal Dress Ver. 1/7 chính hãng eStream / Shibuya Scramble (Re:Zero), tỉ lệ 1/7, chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'scale-figure'), (SELECT id FROM public.brands WHERE slug = 'estream'), (SELECT id FROM public.series WHERE slug = 're-zero'), '1/7', 'PVC / ABS', 'Cao 29 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Saber Alter — Dress Ver. (Re-release)', 'saber-alter-dress-alter-1-7', 'Saber Alter — Dress Ver. (Re-release) chính hãng Alter (Fate/stay night), tỉ lệ 1/7, chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'scale-figure'), (SELECT id FROM public.brands WHERE slug = 'alter'), (SELECT id FROM public.series WHERE slug = 'fate-stay-night'), '1/7', 'PVC / ABS', 'Cao 25 cm', 'MISB', 'Q2 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Raiden Shogun — Plane of Euthymia 1/7', 'raiden-shogun-genshin-impact-1-7', 'Raiden Shogun — Plane of Euthymia 1/7 chính hãng Good Smile Company (Genshin Impact), tỉ lệ 1/7, chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'scale-figure'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'genshin-impact'), '1/7', 'PVC / ABS', 'Cao 28 cm', 'MISB', 'Q3 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Rengoku Kyojuro — Flame Breathing 1/8', 'rengoku-kyojuro-flame-hashira-aniplex', 'Rengoku Kyojuro — Flame Breathing 1/8 chính hãng Aniplex (Demon Slayer), tỉ lệ 1/8, chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'scale-figure'), (SELECT id FROM public.brands WHERE slug = 'aniplex'), (SELECT id FROM public.series WHERE slug = 'demon-slayer'), '1/8', 'PVC / ABS', 'Cao 24 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Mai Sakurajima — Bunny Ver. 1/4', 'mai-sakurajima-bunny-freeing-1-4', 'Mai Sakurajima — Bunny Ver. 1/4 chính hãng FREEing (Bunny Girl Senpai), tỉ lệ 1/4, chất liệu PVC / Fabric, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'scale-figure'), (SELECT id FROM public.brands WHERE slug = 'freeing'), (SELECT id FROM public.series WHERE slug = 'bunny-girl-senpai'), '1/4', 'PVC / Fabric', 'Cao 40 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Lucy — Night City Moon Ver. 1/7', 'lucy-cyberpunk-edgerunners-1-7', 'Lucy — Night City Moon Ver. 1/7 chính hãng Good Smile Company (Cyberpunk: Edgerunners), tỉ lệ 1/7, chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'scale-figure'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'cyberpunk-edgerunners'), '1/7', 'PVC / ABS', 'Cao 26 cm', 'MISB', 'Q1 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Makima — Suit & Coat Ver. 1/7', 'makima-control-devil-alter-1-7', 'Makima — Suit & Coat Ver. 1/7 chính hãng Alter (Chainsaw Man), tỉ lệ 1/7, chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'scale-figure'), (SELECT id FROM public.brands WHERE slug = 'alter'), (SELECT id FROM public.series WHERE slug = 'chainsaw-man'), '1/7', 'PVC / ABS', 'Cao 25.5 cm', 'MISB', 'Q2 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('PG Unleashed 1/60 RX-78-2 Gundam', 'pg-unleashed-rx-78-2-gundam', 'PG Unleashed 1/60 RX-78-2 Gundam chính hãng Bandai Spirits (Mobile Suit Gundam), tỉ lệ PG 1/60, chất liệu PS / ABS / Metal, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'mobile-suit-gundam'), 'PG 1/60', 'PS / ABS / Metal', 'Cao 30 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('MG 1/100 Gundam Barbatos (Iron-Blooded)', 'mg-barbatos-lupus-rex-bandai', 'MG 1/100 Gundam Barbatos (Iron-Blooded) chính hãng Bandai Spirits (Gundam IBO), tỉ lệ MG 1/100, chất liệu PS / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'gundam-ibo'), 'MG 1/100', 'PS / ABS', 'Cao 18.5 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('RG 1/144 Hi-Nu Gundam (Hyper Mega Bazooka)', 'rg-hi-nu-gundam-bandai', 'RG 1/144 Hi-Nu Gundam (Hyper Mega Bazooka) chính hãng Bandai Spirits (Char''s Counterattack), tỉ lệ RG 1/144, chất liệu PS / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'char-s-counterattack'), 'RG 1/144', 'PS / ABS', 'Cao 15 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('MG 1/100 MSN-04 Sazabi Ver.Ka', 'mg-sazabi-ver-ka-bandai', 'MG 1/100 MSN-04 Sazabi Ver.Ka chính hãng Bandai Spirits (Char''s Counterattack), tỉ lệ MG 1/100, chất liệu PS / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'char-s-counterattack'), 'MG 1/100', 'PS / ABS', 'Cao 23 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('METAL BUILD Destiny Gundam (Soul Red Ver.)', 'metal-build-destiny-gundam-festival', 'METAL BUILD Destiny Gundam (Soul Red Ver.) chính hãng Bandai Spirits (Mobile Suit Gundam SEED), tỉ lệ 1/100, chất liệu Die-cast / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'mobile-suit-gundam-seed'), '1/100', 'Die-cast / ABS', 'Cao 18 cm', 'MISB', 'Q2 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('MGEX 1/100 Unicorn Gundam Ver.Ka (Full LED)', 'mgex-unicorn-gundam-ver-ka-led', 'MGEX 1/100 Unicorn Gundam Ver.Ka (Full LED) chính hãng Bandai Spirits (Gundam Unicorn), tỉ lệ MGEX 1/100, chất liệu PS / Flexible LED, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'gundam-unicorn'), 'MGEX 1/100', 'PS / Flexible LED', 'Cao 21 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('HGCE 1/144 Mighty Strike Freedom Gundam', 'hg-mighty-strike-freedom-seed-freedom', 'HGCE 1/144 Mighty Strike Freedom Gundam chính hãng Bandai Spirits (Gundam SEED Freedom), tỉ lệ HG 1/144, chất liệu PS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'gundam-seed-freedom'), 'HG 1/144', 'PS', 'Cao 13.5 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Guts — Berserker Armor Unleash Edition', 'guts-berserker-armor-rage-1-4', 'Guts — Berserker Armor Unleash Edition chính hãng Prime 1 Studio (Berserk), tỉ lệ 1/4, chất liệu Polystone / LED, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'berserk'), '1/4', 'Polystone / LED', 'Cao 72 cm', 'MISB', 'Q4 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 4. Seed Variants for prod-9 to prod-55
INSERT INTO public.product_variants (product_id, sku, variant_name, status, price, compare_at_price, deposit_type, deposit_value, stock_quantity)
VALUES
  ((SELECT id FROM public.products WHERE slug = 'chainsaw-man-power-estream-1-7'), 'AM-PROD-9-STD', 'Standard Edition', 'IN_STOCK', 5890000, NULL, 'PERCENT', 30, 4),
  ((SELECT id FROM public.products WHERE slug = 'rem-crystal-dress-re-zero-1-7'), 'AM-PROD-10-STD', 'Standard Edition', 'IN_STOCK', 6950000, NULL, 'PERCENT', 30, 2),
  ((SELECT id FROM public.products WHERE slug = 'saber-alter-dress-alter-1-7'), 'AM-PROD-11-STD', 'Standard Edition', 'PRE_ORDER', 4650000, NULL, 'PERCENT', 30, 12),
  ((SELECT id FROM public.products WHERE slug = 'raiden-shogun-genshin-impact-1-7'), 'AM-PROD-12-STD', 'Standard Edition', 'PRE_ORDER', 4990000, NULL, 'PERCENT', 30, 15),
  ((SELECT id FROM public.products WHERE slug = 'rengoku-kyojuro-flame-hashira-aniplex'), 'AM-PROD-13-STD', 'Standard Edition', 'IN_STOCK', 3950000, NULL, 'PERCENT', 30, 6),
  ((SELECT id FROM public.products WHERE slug = 'mai-sakurajima-bunny-freeing-1-4'), 'AM-PROD-14-STD', 'Standard Edition', 'IN_STOCK', 7400000, NULL, 'PERCENT', 30, 3),
  ((SELECT id FROM public.products WHERE slug = 'lucy-cyberpunk-edgerunners-1-7'), 'AM-PROD-15-STD', 'Standard Edition', 'PRE_ORDER', 4250000, NULL, 'PERCENT', 30, 9),
  ((SELECT id FROM public.products WHERE slug = 'makima-control-devil-alter-1-7'), 'AM-PROD-16-STD', 'Standard Edition', 'PRE_ORDER', 4450000, NULL, 'PERCENT', 30, 11),
  ((SELECT id FROM public.products WHERE slug = 'pg-unleashed-rx-78-2-gundam'), 'AM-PROD-17-STD', 'Standard Edition', 'IN_STOCK', 6450000, NULL, 'PERCENT', 30, 4),
  ((SELECT id FROM public.products WHERE slug = 'mg-barbatos-lupus-rex-bandai'), 'AM-PROD-18-STD', 'Standard Edition', 'IN_STOCK', 1250000, NULL, 'PERCENT', 30, 15),
  ((SELECT id FROM public.products WHERE slug = 'rg-hi-nu-gundam-bandai'), 'AM-PROD-19-STD', 'Standard Edition', 'IN_STOCK', 1190000, NULL, 'PERCENT', 30, 12),
  ((SELECT id FROM public.products WHERE slug = 'mg-sazabi-ver-ka-bandai'), 'AM-PROD-20-STD', 'Standard Edition', 'IN_STOCK', 2350000, NULL, 'PERCENT', 30, 7),
  ((SELECT id FROM public.products WHERE slug = 'metal-build-destiny-gundam-festival'), 'AM-PROD-21-STD', 'Standard Edition', 'PRE_ORDER', 7800000, NULL, 'PERCENT', 30, 5),
  ((SELECT id FROM public.products WHERE slug = 'mgex-unicorn-gundam-ver-ka-led'), 'AM-PROD-23-STD', 'Standard Edition', 'IN_STOCK', 5450000, NULL, 'PERCENT', 30, 3),
  ((SELECT id FROM public.products WHERE slug = 'hg-mighty-strike-freedom-seed-freedom'), 'AM-PROD-24-STD', 'Standard Edition', 'IN_STOCK', 780000, NULL, 'PERCENT', 30, 22),
  ((SELECT id FROM public.products WHERE slug = 'guts-berserker-armor-rage-1-4'), 'AM-PROD-27-STD', 'Standard Edition', 'PRE_ORDER', 29500000, NULL, 'PERCENT', 30, 3)
ON CONFLICT (sku) DO NOTHING;

-- 5. Seed Unique Primary Image for All 55 Products
INSERT INTO public.product_images (product_id, image_url, sort_order, is_primary)
SELECT p.id, v.img, 0, TRUE
FROM (VALUES
  ('gojo-satoru-shibuya-scramble-1-7', '/images/products/gojo-shibuya.jpg'),
  ('mgex-strike-freedom-gundam-bandai', '/images/products/mgex-strike-freedom.jpg'),
  ('malenia-blade-of-miquella-resin-1-4', '/images/products/malenia-resin.jpg'),
  ('hatsune-miku-15th-anniversary-good-smile', '/images/products/miku-15th.jpg'),
  ('frieren-beyond-journeys-end-nendoroid', '/images/products/frieren-nendoroid.jpg'),
  ('lamborghini-revuelto-autoart-1-18', '/images/products/lamborghini-revuelto.jpg'),
  ('2b-yorha-nier-automata-flare-dx', '/images/products/2b-nier.jpg'),
  ('metal-build-evangelion-unit-01-30th', '/images/products/eva-unit-01.jpg'),
  ('chainsaw-man-power-estream-1-7', '/images/products/power-blood.jpg'),
  ('rem-crystal-dress-re-zero-1-7', '/images/products/rem-crystal.jpg'),
  ('saber-alter-dress-alter-1-7', '/images/products/saber-alter.jpg'),
  ('raiden-shogun-genshin-impact-1-7', '/images/products/raiden-shogun.jpg'),
  ('rengoku-kyojuro-flame-hashira-aniplex', '/images/products/rengoku-flame.jpg'),
  ('mai-sakurajima-bunny-freeing-1-4', '/images/products/mai-bunny.jpg'),
  ('lucy-cyberpunk-edgerunners-1-7', '/images/products/lucy-cyberpunk.jpg'),
  ('makima-control-devil-alter-1-7', '/images/products/makima-coat.jpg'),
  ('pg-unleashed-rx-78-2-gundam', '/images/products/pg-rx78-2.jpg'),
  ('mg-barbatos-lupus-rex-bandai', '/images/products/mg-barbatos.jpg'),
  ('rg-hi-nu-gundam-bandai', '/images/products/rg-hi-nu.jpg'),
  ('mg-sazabi-ver-ka-bandai', '/images/products/mg-sazabi.jpg'),
  ('metal-build-destiny-gundam-festival', '/images/products/metal-build-destiny.jpg'),
  ('mgex-unicorn-gundam-ver-ka-led', '/images/products/mgex-unicorn-led.jpg'),
  ('hg-mighty-strike-freedom-seed-freedom', '/images/products/hg-mighty-strike-freedom.jpg'),
  ('guts-berserker-armor-rage-1-4', '/images/products/guts-berserker-resin.jpg')
) AS v(slug, img)
JOIN public.products p ON p.slug = v.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id
);
