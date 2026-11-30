-- ============================================================
-- AniMode Store — Seed 8 Sample Models (Products + Variants)
-- Run this in Supabase SQL Editor after schema.sql
-- ============================================================

-- 1. Seed Series
INSERT INTO public.series (name, slug) VALUES
  ('Jujutsu Kaisen', 'jujutsu-kaisen'),
  ('Mobile Suit Gundam SEED', 'gundam-seed'),
  ('Elden Ring', 'elden-ring'),
  ('Vocaloid', 'vocaloid'),
  ('Sousou no Frieren', 'frieren'),
  ('Supercars Collection', 'supercars'),
  ('NieR:Automata', 'nier-automata'),
  ('Neon Genesis Evangelion', 'evangelion')
ON CONFLICT (slug) DO NOTHING;

-- 2. Seed Products
INSERT INTO public.products (name, slug, description, category_id, brand_id, series_id, scale, material, dimensions, condition, release_date_text, preorder_deadline, is_featured, is_active)
VALUES
  (
    'Gojo Satoru — Shibuya Incident Ver. (Deluxe Effect)',
    'gojo-satoru-shibuya-scramble-1-7',
    'Phiên bản tái hiện khoảnh khắc bùng nổ chú lực Vô Lượng Không Xứ với hiệu ứng nhựa trong suốt đa tầng và phần base đá nứt cực kỳ chi tiết.',
    (SELECT id FROM public.categories WHERE slug = 'scale-figure'),
    (SELECT id FROM public.brands WHERE slug = 'estream'),
    (SELECT id FROM public.series WHERE slug = 'jujutsu-kaisen'),
    '1/7', 'PVC / ABS', 'Cao 28.5 cm', 'MISB', 'Q2 / 2027', '2026-12-15T23:59:59+07:00', TRUE, TRUE
  ),
  (
    'MGEX 1/100 Strike Freedom Gundam (Metallic Frame)',
    'mgex-strike-freedom-gundam-bandai',
    'Đỉnh cao công nghệ Gunpla với khung xương mạ vàng 3 sắc độ, lá đồng etching kim loại và đôi cánh Super DRAGOON sải rộng đầy uy lực.',
    (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'),
    (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'),
    (SELECT id FROM public.series WHERE slug = 'gundam-seed'),
    'MGEX 1/100', 'PS / ABS / Etching Metal', 'Cao 19 cm', 'MISB', 'Có sẵn tại kho', NULL, TRUE, TRUE
  ),
  (
    'Malenia, Blade of Miquella — Scarlet Rot Diorama',
    'malenia-blade-of-miquella-resin-1-4',
    'Tượng Resin kích thước khổng lồ tỉ lệ 1/4 với đôi cánh bướm đỏ Scarlet Aeonia bán trong suốt và cánh tay giả mạ đồng thủ công.',
    (SELECT id FROM public.categories WHERE slug = 'resin-gk'),
    (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'),
    (SELECT id FROM public.series WHERE slug = 'elden-ring'),
    '1/4', 'Polystone / Resin', 'Cao 68 cm × Rộng 52 cm', 'MISB', 'Q4 / 2027', '2026-12-08T23:59:59+07:00', TRUE, TRUE
  ),
  (
    'Hatsune Miku — 15th Anniversary Strawberry Ver.',
    'hatsune-miku-15th-anniversary-good-smile',
    'Mẫu kỷ niệm 15 năm thiết kế bởi Morikura En với bộ váy tầng kem dâu tinh xảo, tóc twin-tail ánh ngọc trai.',
    (SELECT id FROM public.categories WHERE slug = 'scale-figure'),
    (SELECT id FROM public.brands WHERE slug = 'good-smile-company'),
    (SELECT id FROM public.series WHERE slug = 'vocaloid'),
    '1/7', 'PVC / ABS', 'Cao 29 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE
  ),
  (
    'Nendoroid Frieren — Winter Journey Edition',
    'frieren-beyond-journeys-end-nendoroid',
    'Kèm 3 biểu cảm khuôn mặt (ngơ ngác, nghiêm túc, smug), trượng phép, nhẫn hoa sen xanh và ma pháp trận.',
    (SELECT id FROM public.categories WHERE slug = 'nendoroid'),
    (SELECT id FROM public.brands WHERE slug = 'good-smile-company'),
    (SELECT id FROM public.series WHERE slug = 'frieren'),
    'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE
  ),
  (
    'Lamborghini Revuelto — Grigio Acheso Die-cast',
    'lamborghini-revuelto-autoart-1-18',
    'Mở được 2 cửa cắt kéo, nắp khoang động cơ V12 Hybrid chi tiết từng đường ống và nội thất Alcantara tỉ mỉ.',
    (SELECT id FROM public.categories WHERE slug = 'die-cast'),
    (SELECT id FROM public.brands WHERE slug = 'autoart'),
    (SELECT id FROM public.series WHERE slug = 'supercars'),
    '1/18', 'Composite / Die-cast', 'Dài 27.5 cm', 'MISB', 'Q1 / 2027', '2026-12-20T23:59:59+07:00', FALSE, TRUE
  ),
  (
    'YoRHa No.2 Type B (2B) — Deluxe Ver.',
    '2b-yorha-nier-automata-flare-dx',
    'Điêu khắc bởi Mitsumasa Yoshizawa, bản Deluxe kèm Pod 042, đầu thay thế không băng mắt và thanh Virtuous Contract.',
    (SELECT id FROM public.categories WHERE slug = 'scale-figure'),
    (SELECT id FROM public.brands WHERE slug = 'flare'),
    (SELECT id FROM public.series WHERE slug = 'nier-automata'),
    '1/7', 'PVC / ABS', 'Cao 28 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE
  ),
  (
    'METAL BUILD Evangelion Unit-01 — 30th Anniversary',
    'metal-build-evangelion-unit-01-30th',
    'Phiên bản kỷ niệm 30 năm với khớp hợp kim siêu chắc, kèm ngọn giáo Longinus mạ chrome đỏ và bệ phóng NERV.',
    (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'),
    (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'),
    (SELECT id FROM public.series WHERE slug = 'evangelion'),
    'Non-scale (~22 cm)', 'Die-cast / ABS / PVC', 'Cao 22 cm', 'MISB', 'Q2 / 2027', '2026-12-05T23:59:59+07:00', TRUE, TRUE
  )
ON CONFLICT (slug) DO NOTHING;

-- 3. Seed Variants
INSERT INTO public.product_variants (product_id, sku, variant_name, status, price, compare_at_price, deposit_type, deposit_value, stock_quantity)
VALUES
  ((SELECT id FROM public.products WHERE slug = 'gojo-satoru-shibuya-scramble-1-7'), 'AM-GOJO-STD', 'Standard Edition', 'PRE_ORDER', 5490000, NULL, 'PERCENT', 30, 18),
  ((SELECT id FROM public.products WHERE slug = 'gojo-satoru-shibuya-scramble-1-7'), 'AM-GOJO-DX', 'Deluxe + Head Bonus', 'PRE_ORDER', 6290000, NULL, 'PERCENT', 30, 6),
  ((SELECT id FROM public.products WHERE slug = 'mgex-strike-freedom-gundam-bandai'), 'AM-MGEX-SF', 'Bản Chính Hãng Nhật', 'IN_STOCK', 3850000, 4200000, 'PERCENT', 30, 9),
  ((SELECT id FROM public.products WHERE slug = 'malenia-blade-of-miquella-resin-1-4'), 'AM-MALENIA-REG', 'Regular Ver.', 'PRE_ORDER', 24500000, NULL, 'PERCENT', 30, 4),
  ((SELECT id FROM public.products WHERE slug = 'malenia-blade-of-miquella-resin-1-4'), 'AM-MALENIA-ULT', 'Ultimate Bonus Ver.', 'PRE_ORDER', 28900000, NULL, 'PERCENT', 30, 2),
  ((SELECT id FROM public.products WHERE slug = 'hatsune-miku-15th-anniversary-good-smile'), 'AM-MIKU-15TH', 'Standard (MISB)', 'IN_STOCK', 7200000, NULL, 'PERCENT', 30, 3),
  ((SELECT id FROM public.products WHERE slug = 'frieren-beyond-journeys-end-nendoroid'), 'AM-FRIEREN-STD', 'Standard', 'IN_STOCK', 1350000, 1550000, 'PERCENT', 30, 14),
  ((SELECT id FROM public.products WHERE slug = 'frieren-beyond-journeys-end-nendoroid'), 'AM-FRIEREN-GSC', 'GSC Online Bonus', 'SOLD_OUT', 1650000, NULL, 'PERCENT', 30, 0),
  ((SELECT id FROM public.products WHERE slug = 'lamborghini-revuelto-autoart-1-18'), 'AM-LAMBO-REV', 'Grigio Acheso (Xám)', 'PRE_ORDER', 5900000, NULL, 'PERCENT', 30, 7),
  ((SELECT id FROM public.products WHERE slug = '2b-yorha-nier-automata-flare-dx'), 'AM-2B-DX', 'Deluxe Edition', 'IN_STOCK', 5150000, NULL, 'PERCENT', 30, 5),
  ((SELECT id FROM public.products WHERE slug = 'metal-build-evangelion-unit-01-30th'), 'AM-EVA01-30TH', '30th Anniversary Ver.', 'PRE_ORDER', 6800000, NULL, 'PERCENT', 30, 5)
ON CONFLICT (sku) DO NOTHING;
