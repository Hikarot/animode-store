# 03. Việc Cần Làm (Task Backlog theo 7 Giai Đoạn & 7 Bộ Phận)

> **Quy ước trạng thái:** `[ ]` Chưa làm | `[/]` Đang làm | `[x]` Hoàn thành | `[!]` Bị chặn / Cần duyệt  
> **Mức độ ưu tiên:** `P0` (Bắt buộc cho MVP) | `P1` (Quan trọng) | `P2` (Mở rộng sau)

---

## Giai đoạn 1: Tiếp nhận & Khởi tạo *(Sales, PM)*
- [x] `P0` Chốt phương án công nghệ (**Option A**: Next.js + Tailwind + Supabase/PostgreSQL).
- [x] `P0` Chốt định hướng sản phẩm (**Mô hình tổng hợp** + **Pre-order đặt cọc**).
- [x] `P0` Khởi tạo bộ nhớ dự án tại `Web mô hình/docs/memory/`.
- [x] `P0` Chốt tên thương hiệu (**AniMode**), chính sách cọc mặc định (**30%**) và màu nhấn (**Cyan Neon #06B6D4**).
- **Cổng qua Giai đoạn 2:** Đã đạt — Chuyển sang Giai đoạn 2 (Phân tích yêu cầu & SRS).

---

## Giai đoạn 2: Phân tích yêu cầu *(BA, PM)*
- [x] `P0` Viết tài liệu đặc tả chi tiết (SRS/PRD) cho luồng `In-stock` và `Pre-order` tại [srs-animode.md](file:///d:/Dự án/Web mô hình/docs/srs-animode.md).
- [x] `P0` Chốt Sitemap & User Flow (Trang chủ, Danh mục/Bộ lọc, Chi tiết SP, Giỏ hàng tách đơn, Checkout, Tài khoản, Admin).
- [x] `P0` Đối chiếu & chốt cấu trúc Database trong `07-database-schema.md`.
- **Cổng qua Giai đoạn 3:** Đã đạt — Chủ dự án đã duyệt SRS (`docs/srs-animode.md`). Chuyển sang Giai đoạn 3 (Thiết kế UI/UX & Prototype).

---

## Giai đoạn 3: Thiết kế UI/UX *(UI/UX, BA)*
- [x] `P0` Hoàn thiện Design System trong `06-design-system.md` (Bảng màu Dark Collector Showcase, Typography, Spacing, Badges).
- [x] `P0` Thiết kế Wireframe & Visual UI / Prototype tương tác cho các màn hình cốt lõi (Desktop + Mobile):
  - [x] Trang chủ (Hero Banner, Quick Brand/Category, Tab In-stock / Pre-order / Sắp đóng cọc) tại [page.tsx](file:///d:/Dự án/Web mô hình/src/app/page.tsx).
  - [x] Trang Danh sách sản phẩm + Bộ lọc đa điều kiện (`/products`) tại [page.tsx](file:///d:/Dự án/Web mô hình/src/app/products/page.tsx).
  - [x] Trang Chi tiết sản phẩm (Gallery zoom, chọn phiên bản Standard/DX, thông số, nút Mua / Đặt cọc) tại [page.tsx](file:///d:/Dự án/Web mô hình/src/app/products/[slug]/page.tsx).
  - [x] Giỏ hàng (`/cart` & Drawer), Yêu thích (`/wishlist`), Voucher (`/vouchers`) & Checkout (`/checkout`).
  - [x] Trang Tài khoản khách hàng (`/account`), Đăng nhập (`/auth/login`) & Admin Dashboard 7 phân hệ (`/admin`).
- [x] `P1` Dựng Prototype tương tác (Next.js + Tailwind CSS) để duyệt trước khi nối Backend (`npm run build` pass).
- **Cổng qua Giai đoạn 4:** Đã hoàn tất toàn bộ UI Prototype — sẵn sàng kết nối Supabase (Giai đoạn 4).

---

## Giai đoạn 4: Phát triển / Coding *(Dev FE/BE, PM)*
### Sprint 1: Nền tảng & CSDL
- [x] `P0` Khởi tạo dự án Next.js (TypeScript, App Router, Tailwind CSS).
- [x] `P0` Thiết lập Supabase (`animode-store`), chạy [schema.sql](file:///d:/Dự án/Web mô hình/supabase/schema.sql) tạo 15 bảng + RLS + Seed Data, cấu hình `.env.local` và `@supabase/ssr`.
- [x] `P0` Xây dựng bộ UI Components nền tảng & kết nối Auth + Vouchers thật với Supabase.

### Sprint 2: Storefront & Showcase
- [x] `P0` Nối Trang chủ, `/products`, `/products/[slug]`, `/wishlist` đọc dữ liệu sản phẩm & biến thể trực tiếp từ Supabase ([catalog.ts](file:///d:/Dự án/Web mô hình/src/lib/catalog.ts)) + file nạp mẫu [seed_products.sql](file:///d:/Dự án/Web mô hình/supabase/seed_products.sql).
- [x] `P0` Code Trang Danh sách & Bộ lọc đa điều kiện.
- [x] `P0` Code Trang Chi tiết sản phẩm (Gallery + Lightbox zoom, chọn Variant, tính tiền cọc động).

### Sprint 3: Giỏ hàng, Voucher, Wishlist, Pre-order & Thanh toán
- [x] `P0` Code Giỏ hàng (`/cart` + Slide-over Drawer): tách nhóm `In-stock` & `Pre-order`, áp mã Voucher, lưu `localStorage`.
- [x] `P1` Nối Trang Yêu thích (`/wishlist` → bảng `wishlists`) & Kho Voucher (`/vouchers` → bảng `user_vouchers`) thật với Supabase.
- [x] `P0` Code luồng Checkout & Tạo đơn (`POST /api/orders` tách đơn Có sẵn vs Pre-order 30%, tạo mã VietQR tự động) ghi thật vào Supabase.
- [ ] `P1` Tích hợp xác nhận thanh toán tự động (Webhook PayOS/Sepay/VNPay) & gửi Email xác nhận đơn.
- [x] `P0` Code Trang Tài khoản (`/account`): Đọc lịch sử đơn, tiền đã cọc 30%, phần còn lại 70% từ Supabase.
- [x] `P1` Nối Đánh giá sao, Bình luận/Q&A thật (`reviews`) ở Trang chi tiết sản phẩm & Trả lời/Ẩn từ Admin.

### Sprint 4: Admin Dashboard (7 phân hệ) & Tối ưu
- [x] `P0` Nối trang Admin (`/admin` & `/api/admin`) với Supabase thật: Tổng quan KPI, Thêm sản phẩm & biến thể, Upload ảnh thật lên Supabase Storage ([storage_setup.sql](file:///d:/Dự án/Web mô hình/supabase/storage_setup.sql)), Cập nhật trạng thái đơn Pre-order 30% → 70%, Danh mục/Hãng, Khóa/Mở khóa Tài khoản, Banner CRUD & Trang chủ động (`banners`), Tạo Voucher & Trả lời/Ẩn Đánh giá (`reviews`).
- [x] `P1` Tối ưu SEO ([sitemap.ts](file:///d:/Dự án/Web mô hình/src/app/sitemap.ts), [robots.ts](file:///d:/Dự án/Web mô hình/src/app/robots.ts)) & hiển thị ảnh thật ([FigureVisual.tsx](file:///d:/Dự án/Web mô hình/src/components/FigureVisual.tsx)).
- **Cổng qua Giai đoạn 5:** Hoàn thành 100% tính năng MVP trên môi trường Staging.

---

## Giai đoạn 5: Kiểm thử & Nghiệm thu *(QA/QC, Dev)*
- [x] `P0` Chạy test E2E luồng thật trên `http://localhost:3000` + Supabase: Live Catalog, Đăng ký/Đăng nhập, Giỏ hàng tách đơn (`AM-IS-3180` & `AM-PO-1520`), Checkout VietQR & Theo dõi công nợ `/account`.
- [x] `P0` Test Responsive trên Mobile (`390x844`) & Desktop bằng Playwright + Selenium (đã vá lỗi tràn ngang Trang chủ & bổ sung Mobile menu/Admin tabs).
- [x] `P0` Kiểm tra bảo mật & nghiệp vụ toàn diện (WebDriverIO + Selenium): thực thi `is_locked`, bảo vệ `middleware.ts`, ẩn SQL/UUID ở `/admin`, trừ kho nguyên tử & hoàn kho khi hủy đơn, validate Voucher & Reviews qua API.
- [ ] `P0` Chủ dự án chạy UAT trực tiếp và ký nghiệm thu.
- **Cổng qua Giai đoạn 6:** 0 bug Critical/High, UAT đạt.

---

## Giai đoạn 6: Triển khai Go-Live *(DevOps, Dev)*
- [x] `P0` Đưa mã nguồn lên GitHub (`Hikarot/animode-store`) và Deploy Production lên **Vercel** thành công (52s).
- [x] `P0` Thiết lập biến môi trường Production (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
- [x] `P0` Nạp 8 sản phẩm + 11 biến thể mẫu & cấu hình Storage `product-images` trên Supabase.
- [x] `P0` Cập nhật Site URL trên Supabase Auth bằng link Vercel thật (`https://animode-store.vercel.app/`) — Hoàn tất Go-Live!

---

## Giai đoạn 7: Vận hành, Bảo hành & Kết thúc *(DevOps, Support, PM)*
- [ ] `P1` Bật giám sát Uptime (UptimeRobot/BetterStack) & theo dõi lỗi (Sentry).
- [ ] `P0` Thiết lập Backup Database tự động hàng ngày trên Supabase.
- [ ] `P1` Hoàn thiện tài liệu hướng dẫn Admin đăng sản phẩm & xử lý đơn cọc Pre-order.
- [ ] `P0` Bàn giao toàn bộ Source Code, tài khoản hạ tầng & kết thúc giai đoạn MVP.
