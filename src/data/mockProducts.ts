export type ProductStatus = "IN_STOCK" | "PRE_ORDER" | "SOLD_OUT";

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  status: ProductStatus;
  stock: number;
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  series: string;
  category: "Scale Figure" | "Gunpla / Mecha" | "Resin / GK" | "Nendoroid" | "Die-cast";
  scale: string;
  material: string;
  dimensions: string;
  condition: "MISB" | "BIB";
  releaseDate: string;
  preorderDeadline?: string;
  accentGradient: string;
  imageUrl?: string;
  galleryImages?: string[];
  badgeTag?: string;
  rating: number;
  reviewCount: number;
  variants: ProductVariant[];
  description: string;
  galleryLabels: string[];
}

export const formatVND = (amount: number) =>
  new Intl.NumberFormat("vi-VN").format(amount) + "đ";

export const calcDeposit30 = (price: number) => Math.round(price * 0.3);

export const MOCK_PRODUCTS: ProductItem[] = [
  {
    id: "prod-1",
    slug: "gojo-satoru-shibuya-scramble-1-7",
    name: "Gojo Satoru — Shibuya Incident Ver. (Deluxe Effect)",
    brand: "eStream / Shibuya Scramble",
    series: "Jujutsu Kaisen",
    category: "Scale Figure",
    scale: "1/7",
    material: "PVC / ABS",
    dimensions: "Cao 28.5 cm",
    condition: "MISB",
    releaseDate: "Q2 / 2027",
    preorderDeadline: "2026-12-15T23:59:59+07:00",
    accentGradient: "from-cyan-500/30 via-blue-600/20 to-slate-900",
    imageUrl: "/images/products/gojo-shibuya.jpg",
    galleryImages: [
      "/images/products/gojo-shibuya.jpg",
      "/images/products/gojo-shibuya-angle.jpg",
    ],
    badgeTag: "HOT PRE-ORDER",
    rating: 4.9,
    reviewCount: 42,
    description:
      "Phiên bản tái hiện khoảnh khắc bùng nổ chú lực Vô Lượng Không Xứ với hiệu ứng nhựa trong suốt đa tầng và phần base đá nứt cực kỳ chi tiết.",
    galleryLabels: ["Góc chính diện", "Góc nghiêng 45° & Base LED"],
    variants: [
      { id: "v-1a", name: "Standard Edition", price: 5490000, status: "PRE_ORDER", stock: 18 },
      { id: "v-1b", name: "Deluxe + Head Bonus", price: 6290000, status: "PRE_ORDER", stock: 6 },
    ],
  },
  {
    id: "prod-2",
    slug: "mgex-strike-freedom-gundam-bandai",
    name: "MGEX 1/100 Strike Freedom Gundam (Metallic Frame)",
    brand: "Bandai Spirits",
    series: "Mobile Suit Gundam SEED",
    category: "Gunpla / Mecha",
    scale: "MGEX 1/100",
    material: "PS / ABS / Etching Metal",
    dimensions: "Cao 19 cm",
    condition: "MISB",
    releaseDate: "Có sẵn tại kho",
    accentGradient: "from-amber-500/25 via-yellow-600/15 to-slate-900",
    imageUrl: "/images/products/mgex-strike-freedom.jpg",
    galleryImages: [
      "/images/products/mgex-strike-freedom.jpg",
      "/images/products/mgex-strike-freedom-box.jpg",
    ],
    badgeTag: "BEST SELLER",
    rating: 5.0,
    reviewCount: 118,
    description:
      "Đỉnh cao công nghệ Gunpla với khung xương mạ vàng 3 sắc độ, lá đồng etching kim loại và đôi cánh Super DRAGOON sải rộng đầy uy lực.",
    galleryLabels: ["Full Burst Mode", "Hộp nguyên seal (MISB)"],
    variants: [
      {
        id: "v-2a",
        name: "Bản Chính Hãng Nhật",
        price: 3850000,
        compareAtPrice: 4200000,
        status: "IN_STOCK",
        stock: 9,
      },
    ],
  },
  {
    id: "prod-3",
    slug: "malenia-blade-of-miquella-resin-1-4",
    name: "Malenia, Blade of Miquella — Scarlet Rot Diorama",
    brand: "Prime 1 Studio",
    series: "Elden Ring",
    category: "Resin / GK",
    scale: "1/4",
    material: "Polystone / Resin",
    dimensions: "Cao 68 cm × Rộng 52 cm",
    condition: "MISB",
    releaseDate: "Q4 / 2027",
    preorderDeadline: "2026-12-08T23:59:59+07:00",
    accentGradient: "from-rose-500/30 via-red-700/20 to-slate-900",
    imageUrl: "/images/products/malenia-resin.jpg",
    galleryImages: [
      "/images/products/malenia-resin.jpg",
      "/images/products/malenia-resin-closeup.jpg",
    ],
    badgeTag: "LIMITED 500 PCS",
    rating: 4.9,
    reviewCount: 19,
    description:
      "Tượng Resin kích thước khổng lồ tỉ lệ 1/4 với đôi cánh bướm đỏ Scarlet Aeonia bán trong suốt và cánh tay giả mạ đồng thủ công.",
    galleryLabels: ["Toàn cảnh Diorama", "Cận mặt giáp trụ"],
    variants: [
      { id: "v-3a", name: "Regular Ver.", price: 24500000, status: "PRE_ORDER", stock: 4 },
      { id: "v-3b", name: "Ultimate Bonus Ver.", price: 28900000, status: "PRE_ORDER", stock: 2 },
    ],
  },
  {
    id: "prod-4",
    slug: "hatsune-miku-15th-anniversary-good-smile",
    name: "Hatsune Miku — 15th Anniversary Strawberry Ver.",
    brand: "Good Smile Company",
    series: "Vocaloid",
    category: "Scale Figure",
    scale: "1/7",
    material: "PVC / ABS",
    dimensions: "Cao 29 cm",
    condition: "MISB",
    releaseDate: "Có sẵn tại kho",
    accentGradient: "from-teal-400/30 via-pink-500/20 to-slate-900",
    imageUrl: "/images/products/miku-15th.jpg",
    badgeTag: "IN STOCK",
    rating: 4.8,
    reviewCount: 64,
    description:
      "Mẫu kỷ niệm 15 năm thiết kế bởi Morikura En với bộ váy tầng kem dâu tinh xảo, tóc twin-tail ánh ngọc trai.",
    galleryLabels: ["Chính diện", "Chi tiết váy tầng", "Phụ kiện đĩa bạc", "Góc sau"],
    variants: [
      { id: "v-4a", name: "Standard (MISB)", price: 7200000, status: "IN_STOCK", stock: 3 },
    ],
  },
  {
    id: "prod-5",
    slug: "frieren-beyond-journeys-end-nendoroid",
    name: "Nendoroid Frieren — Winter Journey Edition",
    brand: "Good Smile Company",
    series: "Sousou no Frieren",
    category: "Nendoroid",
    scale: "Non-scale (10 cm)",
    material: "PVC / ABS",
    dimensions: "Cao 10 cm",
    condition: "MISB",
    releaseDate: "Có sẵn tại kho",
    accentGradient: "from-sky-400/25 via-indigo-500/20 to-slate-900",
    imageUrl: "/images/products/frieren-nendoroid.jpg",
    rating: 4.9,
    reviewCount: 87,
    description:
      "Kèm 3 biểu cảm khuôn mặt (ngơ ngác, nghiêm túc, smug), trượng phép, nhẫn hoa sen xanh và ma pháp trận.",
    galleryLabels: ["Tư thế cầm trượng", "Biểu cảm Smug", "Ma pháp trận", "Full phụ kiện"],
    variants: [
      { id: "v-5a", name: "Standard", price: 1350000, compareAtPrice: 1550000, status: "IN_STOCK", stock: 14 },
      { id: "v-5b", name: "GSC Online Bonus", price: 1650000, status: "SOLD_OUT", stock: 0 },
    ],
  },
  {
    id: "prod-6",
    slug: "lamborghini-revuelto-autoart-1-18",
    name: "Lamborghini Revuelto — Grigio Acheso Die-cast",
    brand: "AUTOart",
    series: "Supercars Collection",
    category: "Die-cast",
    scale: "1/18",
    material: "Composite / Die-cast",
    dimensions: "Dài 27.5 cm",
    condition: "MISB",
    releaseDate: "Q1 / 2027",
    preorderDeadline: "2026-12-20T23:59:59+07:00",
    accentGradient: "from-orange-500/25 via-slate-700/30 to-slate-900",
    imageUrl: "/images/products/lamborghini-revuelto.jpg",
    rating: 4.7,
    reviewCount: 15,
    description:
      "Mở được 2 cửa cắt kéo, nắp khoang động cơ V12 Hybrid chi tiết từng đường ống và nội thất Alcantara tỉ mỉ.",
    galleryLabels: ["Góc 3/4 trước", "Mở cửa cắt kéo", "Khoang máy V12", "Nội thất"],
    variants: [
      { id: "v-6a", name: "Grigio Acheso (Xám)", price: 5900000, status: "PRE_ORDER", stock: 7 },
    ],
  },
  {
    id: "prod-7",
    slug: "2b-yorha-nier-automata-flare-dx",
    name: "YoRHa No.2 Type B (2B) — Deluxe Ver.",
    brand: "Flare / Square Enix",
    series: "NieR:Automata",
    category: "Scale Figure",
    scale: "1/7",
    material: "PVC / ABS",
    dimensions: "Cao 28 cm",
    condition: "MISB",
    releaseDate: "Có sẵn tại kho",
    accentGradient: "from-slate-300/20 via-cyan-500/15 to-slate-900",
    imageUrl: "/images/products/2b-nier.jpg",
    rating: 5.0,
    reviewCount: 93,
    description:
      "Điêu khắc bởi Mitsumasa Yoshizawa, bản Deluxe kèm Pod 042, đầu thay thế không băng mắt và thanh Virtuous Contract.",
    galleryLabels: ["2B & Pod 042", "Unmasked Face", "Chi tiết váy ren", "Full Box"],
    variants: [
      { id: "v-7a", name: "Deluxe Edition", price: 5150000, status: "IN_STOCK", stock: 5 },
    ],
  },
  {
    id: "prod-8",
    slug: "metal-build-evangelion-unit-01-30th",
    name: "METAL BUILD Evangelion Unit-01 — 30th Anniversary",
    brand: "Bandai Tamashii Nations",
    series: "Neon Genesis Evangelion",
    category: "Gunpla / Mecha",
    scale: "Non-scale (~22 cm)",
    material: "Die-cast / ABS / PVC",
    dimensions: "Cao 22 cm",
    condition: "MISB",
    releaseDate: "Q2 / 2027",
    preorderDeadline: "2026-12-05T23:59:59+07:00",
    accentGradient: "from-purple-500/30 via-emerald-500/20 to-slate-900",
    imageUrl: "/images/products/eva-unit-01.jpg",
    badgeTag: "SẮP ĐÓNG CỌC",
    rating: 4.9,
    reviewCount: 31,
    description:
      "Phiên bản kỷ niệm 30 năm với khớp hợp kim siêu chắc, kèm ngọn giáo Longinus mạ chrome đỏ và bệ phóng NERV.",
    galleryLabels: ["Cầm giáo Longinus", "Khớp kim loại", "Bệ phóng NERV", "Phụ kiện đi kèm"],
    variants: [
      { id: "v-8a", name: "30th Anniversary Ver.", price: 6800000, status: "PRE_ORDER", stock: 5 },
    ],
  },
];

import { EXTRA_PRODUCTS } from "./extraProducts";
export const ALL_MOCK_PRODUCTS: ProductItem[] = [
  ...MOCK_PRODUCTS,
  ...EXTRA_PRODUCTS,
];

export const BRANDS = [
  "Good Smile Company",
  "Bandai Spirits",
  "Prime 1 Studio",
  "eStream",
  "Alter",
  "Hot Toys",
  "AUTOart",
  "Kotobukiya",
  "Aniplex",
  "FREEing",
];

export const CATEGORIES = [
  { name: "Scale Figure", count: 142, tag: "1/4 • 1/6 • 1/7" },
  { name: "Gunpla / Mecha", count: 98, tag: "MGEX • PG • Metal Build" },
  { name: "Resin / GK", count: 36, tag: "Limited • Diorama" },
  { name: "Nendoroid", count: 115, tag: "Chibi • Action" },
  { name: "Die-cast", count: 54, tag: "1/18 • 1/24 • Alloy" },
];
