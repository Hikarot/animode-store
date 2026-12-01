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
  ('Original Mecha', 'original-mecha'),
  ('One Piece', 'one-piece'),
  ('Berserk', 'berserk'),
  ('Naruto Shippuden', 'naruto-shippuden'),
  ('Final Fantasy VII', 'final-fantasy-vii'),
  ('DC Comics', 'dc-comics'),
  ('Bleach', 'bleach'),
  ('Dragon Ball Super', 'dragon-ball-super'),
  ('SPY x FAMILY', 'spy-x-family'),
  ('Bocchi the Rock!', 'bocchi-the-rock'),
  ('The Apothecary Diaries', 'the-apothecary-diaries'),
  ('Hololive', 'hololive'),
  ('JDM Legends', 'jdm-legends')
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
  ('RG 1/144 Sazabi (Mechanical Core Plating)', 'rg-sazabi-mechanical-core-plating', 'RG 1/144 Sazabi (Mechanical Core Plating) chính hãng Bandai Spirits (Char''s Counterattack), tỉ lệ RG 1/144, chất liệu PS / Plated ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'char-s-counterattack'), 'RG 1/144', 'PS / Plated ABS', 'Cao 16 cm', 'MISB', 'Q1 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('MGEX 1/100 Unicorn Gundam Ver.Ka (Full LED)', 'mgex-unicorn-gundam-ver-ka-led', 'MGEX 1/100 Unicorn Gundam Ver.Ka (Full LED) chính hãng Bandai Spirits (Gundam Unicorn), tỉ lệ MGEX 1/100, chất liệu PS / Flexible LED, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'gundam-unicorn'), 'MGEX 1/100', 'PS / Flexible LED', 'Cao 21 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('HGCE 1/144 Mighty Strike Freedom Gundam', 'hg-mighty-strike-freedom-seed-freedom', 'HGCE 1/144 Mighty Strike Freedom Gundam chính hãng Bandai Spirits (Gundam SEED Freedom), tỉ lệ HG 1/144, chất liệu PS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'bandai-spirits'), (SELECT id FROM public.series WHERE slug = 'gundam-seed-freedom'), 'HG 1/144', 'PS', 'Cao 13.5 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Progenitor Effect MCT-J02 Takeda Shingen (Alloy)', 'moshow-progenitor-effect-takeda-shingen', 'Progenitor Effect MCT-J02 Takeda Shingen (Alloy) chính hãng Kotobukiya (Original Mecha), tỉ lệ 1/72, chất liệu Die-cast / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'gunpla-mecha'), (SELECT id FROM public.brands WHERE slug = 'kotobukiya'), (SELECT id FROM public.series WHERE slug = 'original-mecha'), '1/72', 'Die-cast / ABS', 'Cao 28 cm', 'MISB', 'Q1 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Monkey D. Luffy — Gear 5 Sun God Nika Diorama', 'luffy-gear-5-sun-god-nika-resin-1-4', 'Monkey D. Luffy — Gear 5 Sun God Nika Diorama chính hãng Prime 1 Studio (One Piece), tỉ lệ 1/4, chất liệu Polystone / Resin, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'one-piece'), '1/4', 'Polystone / Resin', 'Cao 58 cm', 'MISB', 'Q3 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Guts — Berserker Armor Unleash Edition', 'guts-berserker-armor-rage-1-4', 'Guts — Berserker Armor Unleash Edition chính hãng Prime 1 Studio (Berserk), tỉ lệ 1/4, chất liệu Polystone / LED, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'berserk'), '1/4', 'Polystone / LED', 'Cao 72 cm', 'MISB', 'Q4 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Roronoa Zoro — King of Hell Ashura 1/6', 'zoro-ashura-nine-sword-resin-1-6', 'Roronoa Zoro — King of Hell Ashura 1/6 chính hãng Prime 1 Studio (One Piece), tỉ lệ 1/6, chất liệu Resin / PU, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'one-piece'), '1/6', 'Resin / PU', 'Cao 44 cm', 'MISB', 'Q2 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Uchiha Itachi — Tsukuyomi & Susanoo Bust', 'itachi-uchiha-susanoo-resin-1-6', 'Uchiha Itachi — Tsukuyomi & Susanoo Bust chính hãng Prime 1 Studio (Naruto Shippuden), tỉ lệ 1/6, chất liệu Resin / Translucent, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'naruto-shippuden'), '1/6', 'Resin / Translucent', 'Cao 46 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Ryomen Sukuna — Malevolent Shrine Throne', 'sukuna-malevolent-shrine-resin-1-6', 'Ryomen Sukuna — Malevolent Shrine Throne chính hãng Prime 1 Studio (Jujutsu Kaisen), tỉ lệ 1/6, chất liệu Polystone / Resin, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'jujutsu-kaisen'), '1/6', 'Polystone / Resin', 'Cao 49 cm', 'MISB', 'Q3 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Sephiroth — One-Winged Angel Statue', 'sephiroth-one-winged-angel-resin-1-4', 'Sephiroth — One-Winged Angel Statue chính hãng Prime 1 Studio (Final Fantasy VII), tỉ lệ 1/4, chất liệu Polystone / Resin, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'final-fantasy-vii'), '1/4', 'Polystone / Resin', 'Cao 65 cm', 'MISB', 'Q4 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('The Batman — Battinson Deluxe & Bat-Signal', 'batman-dark-knight-armory-hot-toys', 'The Batman — Battinson Deluxe & Bat-Signal chính hãng Hot Toys (DC Comics), tỉ lệ 1/6, chất liệu Resin / Fabric, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'hot-toys'), (SELECT id FROM public.series WHERE slug = 'dc-comics'), '1/6', 'Resin / Fabric', 'Cao 31 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Kurosaki Ichigo — Final Getsuga Tensho', 'ichigo-kurosaki-mugetsu-resin-1-6', 'Kurosaki Ichigo — Final Getsuga Tensho chính hãng Prime 1 Studio (Bleach), tỉ lệ 1/6, chất liệu Resin / PU, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'bleach'), '1/6', 'Resin / PU', 'Cao 45 cm', 'MISB', 'Q2 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Son Goku — Ultra Instinct Mastered Diorama', 'son-goku-ultra-instinct-resin-1-4', 'Son Goku — Ultra Instinct Mastered Diorama chính hãng Prime 1 Studio (Dragon Ball Super), tỉ lệ 1/4, chất liệu Polystone / LED, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'resin-gk'), (SELECT id FROM public.brands WHERE slug = 'prime-1-studio'), (SELECT id FROM public.series WHERE slug = 'dragon-ball-super'), '1/4', 'Polystone / LED', 'Cao 55 cm', 'MISB', 'Q3 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Nendoroid Fern — Mage Apprentice Ver.', 'nendoroid-fern-sousou-no-frieren', 'Nendoroid Fern — Mage Apprentice Ver. chính hãng Good Smile Company (Sousou no Frieren), tỉ lệ Non-scale (10 cm), chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'nendoroid'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'sousou-no-frieren'), 'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Nendoroid Anya Forger — Eden Academy Ver.', 'nendoroid-anya-forger-spy-x-family', 'Nendoroid Anya Forger — Eden Academy Ver. chính hãng Good Smile Company (SPY x FAMILY), tỉ lệ Non-scale (10 cm), chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'nendoroid'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'spy-x-family'), 'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Nendoroid Gojo Satoru — Hidden Inventory Ver.', 'nendoroid-gojo-satoru-high-school-ver', 'Nendoroid Gojo Satoru — Hidden Inventory Ver. chính hãng Good Smile Company (Jujutsu Kaisen), tỉ lệ Non-scale (10 cm), chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'nendoroid'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'jujutsu-kaisen'), 'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Nendoroid Hitori Gotoh (Bocchi the Rock!)', 'nendoroid-bocchi-hitori-gotoh', 'Nendoroid Hitori Gotoh (Bocchi the Rock!) chính hãng Good Smile Company (Bocchi the Rock!), tỉ lệ Non-scale (10 cm), chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'nendoroid'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'bocchi-the-rock'), 'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Nendoroid Maomao — Garden Party Ver.', 'nendoroid-maomao-apothecary-diaries', 'Nendoroid Maomao — Garden Party Ver. chính hãng Good Smile Company (The Apothecary Diaries), tỉ lệ Non-scale (10 cm), chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'nendoroid'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'the-apothecary-diaries'), 'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Q1 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Nendoroid Gawr Gura — Hololive EN', 'nendoroid-gawr-gura-hololive', 'Nendoroid Gawr Gura — Hololive EN chính hãng Good Smile Company (Hololive), tỉ lệ Non-scale (10 cm), chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'nendoroid'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'hololive'), 'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Nendoroid Denji & Pochita DX', 'nendoroid-denji-chainsaw-man', 'Nendoroid Denji & Pochita DX chính hãng Good Smile Company (Chainsaw Man), tỉ lệ Non-scale (10 cm), chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'nendoroid'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'chainsaw-man'), 'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Nendoroid Furina — Fontaine Hydro Archon', 'nendoroid-furina-genshin-impact', 'Nendoroid Furina — Fontaine Hydro Archon chính hãng Good Smile Company (Genshin Impact), tỉ lệ Non-scale (10 cm), chất liệu PVC / ABS, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'nendoroid'), (SELECT id FROM public.brands WHERE slug = 'good-smile-company'), (SELECT id FROM public.series WHERE slug = 'genshin-impact'), 'Non-scale (10 cm)', 'PVC / ABS', 'Cao 10 cm', 'MISB', 'Q2 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Bugatti Chiron Pur Sport — Carbon / Blue 1/18', 'bugatti-chiron-pur-sport-autoart-1-18', 'Bugatti Chiron Pur Sport — Carbon / Blue 1/18 chính hãng AUTOart (Supercars Collection), tỉ lệ 1/18, chất liệu Composite / Die-cast, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'die-cast'), (SELECT id FROM public.brands WHERE slug = 'autoart'), (SELECT id FROM public.series WHERE slug = 'supercars-collection'), '1/18', 'Composite / Die-cast', 'Dài 25.5 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE),
  ('Nissan Skyline GT-R (R34) Nismo Z-Tune Bayside Blue', 'nissan-gt-r-r34-z-tune-autoart-1-18', 'Nissan Skyline GT-R (R34) Nismo Z-Tune Bayside Blue chính hãng AUTOart (JDM Legends), tỉ lệ 1/18, chất liệu Composite / Die-cast, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'die-cast'), (SELECT id FROM public.brands WHERE slug = 'autoart'), (SELECT id FROM public.series WHERE slug = 'jdm-legends'), '1/18', 'Composite / Die-cast', 'Dài 25.5 cm', 'MISB', 'Q1 / 2027', '2026-12-25T23:59:59+07:00', FALSE, TRUE),
  ('Ferrari SF90 Stradale — Rosso Corsa 1/18', 'ferrari-sf90-stradale-bburago-1-18', 'Ferrari SF90 Stradale — Rosso Corsa 1/18 chính hãng AUTOart (Supercars Collection), tỉ lệ 1/18, chất liệu Die-cast Metal, tình trạng MISB nguyên seal từ nhà sản xuất.', (SELECT id FROM public.categories WHERE slug = 'die-cast'), (SELECT id FROM public.brands WHERE slug = 'autoart'), (SELECT id FROM public.series WHERE slug = 'supercars-collection'), '1/18', 'Die-cast Metal', 'Dài 26 cm', 'MISB', 'Có sẵn tại kho', NULL, FALSE, TRUE)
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
  ((SELECT id FROM public.products WHERE slug = 'rg-sazabi-mechanical-core-plating'), 'AM-PROD-22-STD', 'Standard Edition', 'PRE_ORDER', 3150000, NULL, 'PERCENT', 30, 8),
  ((SELECT id FROM public.products WHERE slug = 'mgex-unicorn-gundam-ver-ka-led'), 'AM-PROD-23-STD', 'Standard Edition', 'IN_STOCK', 5450000, NULL, 'PERCENT', 30, 3),
  ((SELECT id FROM public.products WHERE slug = 'hg-mighty-strike-freedom-seed-freedom'), 'AM-PROD-24-STD', 'Standard Edition', 'IN_STOCK', 780000, NULL, 'PERCENT', 30, 22),
  ((SELECT id FROM public.products WHERE slug = 'moshow-progenitor-effect-takeda-shingen'), 'AM-PROD-25-STD', 'Standard Edition', 'PRE_ORDER', 3450000, NULL, 'PERCENT', 30, 10),
  ((SELECT id FROM public.products WHERE slug = 'luffy-gear-5-sun-god-nika-resin-1-4'), 'AM-PROD-26-STD', 'Standard Edition', 'PRE_ORDER', 18500000, NULL, 'PERCENT', 30, 5),
  ((SELECT id FROM public.products WHERE slug = 'guts-berserker-armor-rage-1-4'), 'AM-PROD-27-STD', 'Standard Edition', 'PRE_ORDER', 29500000, NULL, 'PERCENT', 30, 3),
  ((SELECT id FROM public.products WHERE slug = 'zoro-ashura-nine-sword-resin-1-6'), 'AM-PROD-28-STD', 'Standard Edition', 'PRE_ORDER', 11200000, NULL, 'PERCENT', 30, 6),
  ((SELECT id FROM public.products WHERE slug = 'itachi-uchiha-susanoo-resin-1-6'), 'AM-PROD-29-STD', 'Standard Edition', 'IN_STOCK', 12900000, NULL, 'PERCENT', 30, 2),
  ((SELECT id FROM public.products WHERE slug = 'sukuna-malevolent-shrine-resin-1-6'), 'AM-PROD-30-STD', 'Standard Edition', 'PRE_ORDER', 14800000, NULL, 'PERCENT', 30, 4),
  ((SELECT id FROM public.products WHERE slug = 'sephiroth-one-winged-angel-resin-1-4'), 'AM-PROD-31-STD', 'Standard Edition', 'PRE_ORDER', 26800000, NULL, 'PERCENT', 30, 2),
  ((SELECT id FROM public.products WHERE slug = 'batman-dark-knight-armory-hot-toys'), 'AM-PROD-33-STD', 'Standard Edition', 'IN_STOCK', 10500000, NULL, 'PERCENT', 30, 2),
  ((SELECT id FROM public.products WHERE slug = 'ichigo-kurosaki-mugetsu-resin-1-6'), 'AM-PROD-34-STD', 'Standard Edition', 'PRE_ORDER', 13200000, NULL, 'PERCENT', 30, 5),
  ((SELECT id FROM public.products WHERE slug = 'son-goku-ultra-instinct-resin-1-4'), 'AM-PROD-35-STD', 'Standard Edition', 'PRE_ORDER', 17900000, NULL, 'PERCENT', 30, 4),
  ((SELECT id FROM public.products WHERE slug = 'nendoroid-fern-sousou-no-frieren'), 'AM-PROD-36-STD', 'Standard Edition', 'IN_STOCK', 1320000, NULL, 'PERCENT', 30, 11),
  ((SELECT id FROM public.products WHERE slug = 'nendoroid-anya-forger-spy-x-family'), 'AM-PROD-37-STD', 'Standard Edition', 'IN_STOCK', 1250000, NULL, 'PERCENT', 30, 18),
  ((SELECT id FROM public.products WHERE slug = 'nendoroid-gojo-satoru-high-school-ver'), 'AM-PROD-38-STD', 'Standard Edition', 'IN_STOCK', 1450000, NULL, 'PERCENT', 30, 9),
  ((SELECT id FROM public.products WHERE slug = 'nendoroid-bocchi-hitori-gotoh'), 'AM-PROD-39-STD', 'Standard Edition', 'IN_STOCK', 1290000, NULL, 'PERCENT', 30, 14),
  ((SELECT id FROM public.products WHERE slug = 'nendoroid-maomao-apothecary-diaries'), 'AM-PROD-40-STD', 'Standard Edition', 'PRE_ORDER', 1380000, NULL, 'PERCENT', 30, 20),
  ((SELECT id FROM public.products WHERE slug = 'nendoroid-gawr-gura-hololive'), 'AM-PROD-41-STD', 'Standard Edition', 'IN_STOCK', 1490000, NULL, 'PERCENT', 30, 6),
  ((SELECT id FROM public.products WHERE slug = 'nendoroid-denji-chainsaw-man'), 'AM-PROD-42-STD', 'Standard Edition', 'IN_STOCK', 1420000, NULL, 'PERCENT', 30, 8),
  ((SELECT id FROM public.products WHERE slug = 'nendoroid-furina-genshin-impact'), 'AM-PROD-43-STD', 'Standard Edition', 'PRE_ORDER', 1520000, NULL, 'PERCENT', 30, 16),
  ((SELECT id FROM public.products WHERE slug = 'bugatti-chiron-pur-sport-autoart-1-18'), 'AM-PROD-46-STD', 'Standard Edition', 'IN_STOCK', 6850000, NULL, 'PERCENT', 30, 3),
  ((SELECT id FROM public.products WHERE slug = 'nissan-gt-r-r34-z-tune-autoart-1-18'), 'AM-PROD-48-STD', 'Standard Edition', 'PRE_ORDER', 6400000, NULL, 'PERCENT', 30, 6),
  ((SELECT id FROM public.products WHERE slug = 'ferrari-sf90-stradale-bburago-1-18'), 'AM-PROD-49-STD', 'Standard Edition', 'IN_STOCK', 3900000, NULL, 'PERCENT', 30, 8)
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
  ('rg-sazabi-mechanical-core-plating', '/images/products/rg-sazabi-plating.jpg'),
  ('mgex-unicorn-gundam-ver-ka-led', '/images/products/mgex-unicorn-led.jpg'),
  ('hg-mighty-strike-freedom-seed-freedom', '/images/products/hg-mighty-strike-freedom.jpg'),
  ('moshow-progenitor-effect-takeda-shingen', '/images/products/takeda-shingen-mecha.jpg'),
  ('luffy-gear-5-sun-god-nika-resin-1-4', '/images/products/luffy-gear5-resin.jpg'),
  ('guts-berserker-armor-rage-1-4', '/images/products/guts-berserker-resin.jpg'),
  ('zoro-ashura-nine-sword-resin-1-6', '/images/products/zoro-ashura-resin.jpg'),
  ('itachi-uchiha-susanoo-resin-1-6', '/images/products/itachi-susanoo-resin.jpg'),
  ('sukuna-malevolent-shrine-resin-1-6', '/images/products/sukuna-shrine-resin.jpg'),
  ('sephiroth-one-winged-angel-resin-1-4', '/images/products/sephiroth-resin.jpg'),
  ('batman-dark-knight-armory-hot-toys', '/images/products/batman-battinson.jpg'),
  ('ichigo-kurosaki-mugetsu-resin-1-6', '/images/products/ichigo-mugetsu-resin.jpg'),
  ('son-goku-ultra-instinct-resin-1-4', '/images/products/goku-ui-resin.jpg'),
  ('nendoroid-fern-sousou-no-frieren', '/images/products/nendoroid-fern.jpg'),
  ('nendoroid-anya-forger-spy-x-family', '/images/products/nendoroid-anya.jpg'),
  ('nendoroid-gojo-satoru-high-school-ver', '/images/products/nendoroid-gojo-hs.jpg'),
  ('nendoroid-bocchi-hitori-gotoh', '/images/products/nendoroid-bocchi.jpg'),
  ('nendoroid-maomao-apothecary-diaries', '/images/products/nendoroid-maomao.jpg'),
  ('nendoroid-gawr-gura-hololive', '/images/products/nendoroid-gura.jpg'),
  ('nendoroid-denji-chainsaw-man', '/images/products/nendoroid-denji.jpg'),
  ('nendoroid-furina-genshin-impact', '/images/products/nendoroid-furina.jpg'),
  ('bugatti-chiron-pur-sport-autoart-1-18', '/images/products/bugatti-chiron.jpg'),
  ('nissan-gt-r-r34-z-tune-autoart-1-18', '/images/products/nissan-gtr-r34.jpg'),
  ('ferrari-sf90-stradale-bburago-1-18', '/images/products/ferrari-sf90.jpg')
) AS v(slug, img)
JOIN public.products p ON p.slug = v.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = p.id
);

-- 6. Seed Sample Banners
INSERT INTO public.banners (title, subtitle, image_url, link_url, position, sort_order, is_active)
SELECT v.title, v.subtitle, v.image_url, v.link_url, v.position, v.sort_order, TRUE
FROM (VALUES
  ('Gojo Satoru — Shibuya Incident Ver. 1/7', 'PRE-ORDER NỔI BẬT • CỌC ĐỒNG NHẤT 30%', '/images/products/gojo-shibuya.jpg', '/products/gojo-satoru-shibuya-scramble-1-7', 'HERO', 1),
  ('MGEX 1/100 Strike Freedom Gundam', 'CÓ SẴN TẠI KHO • GIAO NHANH DOUBLE-BOX', '/images/products/mgex-strike-freedom.jpg', '/products/mgex-strike-freedom-gundam-bandai', 'HERO', 2),
  ('Ưu Đãi Thành Viên Mới — Mã ANIMODE100', 'Giảm ngay 100.000đ cho đơn mô hình từ 2.000.000đ', '/images/products/miku-15th.jpg', '/vouchers', 'PROMO_STRIP', 3)
) AS v(title, subtitle, image_url, link_url, position, sort_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.banners b WHERE b.title = v.title
);

-- 7. Seed Sample Reviews, Wishlists & Saved Vouchers (if at least 1 user profile exists)
INSERT INTO public.reviews (product_id, user_id, rating, comment, admin_reply, admin_replied_at, status)
SELECT
  (SELECT id FROM public.products WHERE slug = 'gojo-satoru-shibuya-scramble-1-7' LIMIT 1),
  (SELECT id FROM public.profiles ORDER BY created_at ASC LIMIT 1),
  5,
  'Shop đóng gói double-box cực kỹ, hộp không móp góc nào. Đặt cọc 30% xong theo dõi tiến độ rất yên tâm.',
  'Cảm ơn bạn đã tin tưởng và ủng hộ AniMode ạ!',
  NOW(),
  'PUBLISHED'
WHERE EXISTS (SELECT 1 FROM public.profiles)
  AND EXISTS (SELECT 1 FROM public.products WHERE slug = 'gojo-satoru-shibuya-scramble-1-7')
  AND NOT EXISTS (SELECT 1 FROM public.reviews);

INSERT INTO public.wishlists (user_id, product_id)
SELECT
  (SELECT id FROM public.profiles ORDER BY created_at ASC LIMIT 1),
  p.id
FROM public.products p
WHERE p.slug IN ('gojo-satoru-shibuya-scramble-1-7', 'mgex-strike-freedom-gundam-bandai')
  AND EXISTS (SELECT 1 FROM public.profiles)
ON CONFLICT (user_id, product_id) DO NOTHING;

INSERT INTO public.user_vouchers (user_id, voucher_id)
SELECT
  (SELECT id FROM public.profiles ORDER BY created_at ASC LIMIT 1),
  v.id
FROM public.vouchers v
WHERE v.code = 'ANIMODE100'
  AND EXISTS (SELECT 1 FROM public.profiles)
ON CONFLICT (user_id, voucher_id) DO NOTHING;
