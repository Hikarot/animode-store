# 05. Kiến Trúc & Công Nghệ (Option A — Đã Duyệt)

## 1. Tech Stack Chi Tiết
| Thành phần | Công nghệ lựa chọn | Lý do lựa chọn |
| :--- | :--- | :--- |
| **Framework Frontend & SSR** | **Next.js 15+ (App Router, TypeScript)** | SEO vượt trội (SSR/ISR cho trang sản phẩm), tốc độ cao, `next/image` tối ưu ảnh mô hình nặng. |
| **Styling & UI** | **Tailwind CSS + shadcn/ui** | Tùy biến giao diện Dark Collector Showcase tự do, không bị đụng CSS, tốc độ code nhanh. |
| **Animation & Gallery** | **Framer Motion + Yet Another React Lightbox** | Hiệu ứng chuyển cảnh mượt 60fps, zoom ảnh chi tiết figure sắc nét. |
| **Database & Backend** | **Supabase (PostgreSQL + Auth + Storage)** | Có sẵn DB quan hệ mạnh cho giao dịch cọc, Auth (Google/Email), Storage lưu ảnh mô hình & RLS bảo mật. |
| **ORM / Data Access** | **Supabase JS SDK** (hoặc **Prisma** nếu cần type-safe sâu) | Đồng bộ schema nhanh, hỗ trợ transaction & server actions của Next.js. |
| **State & Form** | **Zustand** (Giỏ hàng) + **React Hook Form + Zod** | Nhẹ, dễ quản lý tách đơn In-stock/Pre-order, validate form chặt chẽ. |
| **Thanh toán** | **VietQR (PayOS / SePay)** + COD (cho In-stock) | Tự động xác nhận chuyển khoản tiền cọc Pre-order qua Webhook, phí giao dịch thấp tại Việt Nam. |
| **Hosting & CDN** | **Vercel + Cloudflare** | Deploy tự động từ GitHub, SSL miễn phí, Edge Caching toàn cầu. |

---

## 2. Cấu Trúc Thư Mục Mã Nguồn Dự Kiến
```text
Web mô hình/
├── docs/
│   └── memory/                 # Bộ nhớ dự án (8 files)
├── src/
│   ├── app/
│   │   ├── (storefront)/       # Trang người mua: Home, Products, Product Detail, Cart, Checkout, Account
│   │   ├── (admin)/admin/      # Trang quản trị: Dashboard, Products, Orders, Pre-orders, Brands/Series
│   │   └── api/                # Webhooks (PayOS/SePay), Upload, Cron nhắc cọc
│   ├── components/
│   │   ├── ui/                 # Button, Badge, Modal, Drawer, Input (shadcn/ui)
│   │   ├── storefront/         # Hero, ProductCard, FilterSidebar, GalleryLightbox, CartDrawer
│   │   └── admin/              # ProductForm, OrderTable, PreorderBatchManager
│   ├── lib/
│   │   ├── supabase/           # client.ts, server.ts, middleware.ts
│   │   ├── utils.ts            # Format tiền VND, tính tiền cọc, format ngày phát hành
│   │   └── validators/         # Zod schemas
│   ├── stores/                 # useCartStore.ts (Zustand)
│   └── types/                  # TypeScript interfaces (Product, Variant, Order, Preorder...)
├── public/                     # Static assets, logo, fallback images
└── AGENTS.md                   # Chỉ dẫn cho AI đọc bộ nhớ dự án
```

---

## 3. Biến Môi Trường Cần Thiết (`.env.local`)
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Thanh toán VietQR / PayOS (hoặc SePay)
PAYOS_CLIENT_ID=
PAYOS_API_KEY=
PAYOS_CHECKSUM_KEY=
```
