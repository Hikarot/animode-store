# 08. Nhật Ký Quyết Định & Thay Đổi Dự Án (Project Log & ADR)

> Ghi lại các quyết định quan trọng (Architecture Decision Records) và mốc tiến độ để đồng bộ xuyên suốt dự án.

---

## Bảng Quyết Định Đã Chốt (ADR)

| Mã | Ngày | Quyết định | Lý do & Ghi chú |
| :--- | :--- | :--- | :--- |
| **ADR-001** | 2026-11-30 | Áp dụng quy trình **7 Giai đoạn & 7 Bộ phận** (`web-project-lifecycle`). | Đảm bảo đủ cổng kiểm soát chất lượng (Quality Gates), không code khi chưa chốt nghiệp vụ & giao diện. |
| **ADR-002** | 2026-11-30 | Chọn **Option A**: `Next.js` + `Tailwind CSS` + `Supabase/PostgreSQL` + `Vercel`. | Cân bằng tốt nhất giữa giao diện Dark Showcase độc bản, SEO mạnh, chi phí thấp và code chuẩn logic Pre-order. |
| **ADR-003** | 2026-11-30 | Định hướng sản phẩm: **Mô hình tổng hợp** (Figure, Gunpla, Resin, Die-cast) + **Pre-order đặt cọc**. | Cần tách rõ trạng thái `IN_STOCK` vs `PRE_ORDER`, hỗ trợ tách giỏ hàng và theo dõi công nợ cọc. |
| **ADR-004** | 2026-11-30 | Thiết lập hệ thống **Bộ nhớ dự án 8 file** + `AGENTS.md` tại `Web mô hình/`. | Giữ ngữ cảnh liên tục giữa các phiên làm việc, tránh quên nghiệp vụ và thiết kế. |
| **ADR-005** | 2026-11-30 | Chốt thông tin GĐ 1: Thương hiệu **AniMode**, cọc Pre-order mặc định **30%**, màu nhấn **Cyan Neon (`#06B6D4`)**. | Hoàn tất Cổng Giai đoạn 1, đủ điều kiện sang Giai đoạn 2 (SRS & Sitemap). |
| **ADR-006** | 2026-11-30 | Bổ sung Sitemap đầy đủ theo góp ý: `/cart`, `/wishlist`, `/vouchers`, `/auth/*` cho User; `/admin/users`, `/admin/banners`, `/admin/vouchers`, `/admin/reviews` cho Admin. | Đồng bộ SRS v1.1 và bổ sung 5 bảng DB (`wishlists`, `vouchers`, `user_vouchers`, `banners`, `reviews`). |
| **ADR-007** | 2026-11-30 | Chỉ bán hàng cho người dùng đã đăng ký tài khoản (bỏ tra cứu khách vãng lai `/orders/track`). | Quản lý chặt công nợ cọc Pre-order, đơn hàng gắn `user_id NOT NULL`, tránh đặt ảo/bùng đơn. |
| **ADR-008** | 2026-12-01 | Kiểm thử toàn diện 3 vai trò (**Playwright**, **Selenium**, **WebDriverIO**) & vá **Phương án B + Phương án 2** (commit `2ca4f26`). | Vá bảo mật (`is_locked`, gỡ lộ UUID/SQL ở `/admin`, `middleware.ts`), logic Voucher/Tồn kho nguyên tử/VietQR Checkout, và hoàn thiện Admin CRUD. |
| **ADR-009** | 2026-12-02 | Nâng cấp quản lý **Thư viện nhiều ảnh (`galleryImages`) & nhiều Biến thể** cho từng sản phẩm (commit `2bb4714`). | Hỗ trợ xem thumbnail, đặt ảnh chính, thêm/xóa nhiều ảnh & biến thể; nâng catalog lên **54 sản phẩm có ảnh 3D Studio thật** (kèm `seed_7_new_products.sql`, `seed_2_new_products.sql`). |
| **ADR-010** | 2026-12-02 | Thay Hero tĩnh bằng **Animated Dark Tech-HUD Banner** (`3s` auto-slide, ảnh `4:5 object-contain` không cắt đầu) + Kệ **16 mẫu** trên Trang chủ. | Tối ưu trải nghiệm hình ảnh động mượt 60fps bằng React + CSS Motion, đồng bộ viền nút `Sản phẩm` trên Navbar. |
| **ADR-011** | 2026-12-02 | Trang `/products` dùng **Sticky Filter Sidebar** (`overflow-x: clip` + `lg:sticky`) và **DarkGlassSelect** custom dropdown. | Khắc phục lỗi cột lọc không trượt theo khi cuộn và popup `<select>` nền xám mặc định của trình duyệt. |
| **ADR-012** | 2026-12-02 | Thiết kế lại Trang Cá Nhân (`/account`) theo kiểu **Floating Frosted-Glass Collapsible Sidebar + Bento Workspace** + `PATCH /api/account`. | Có nút thu gọn `<`, chuông thông báo, tìm kiếm nội bộ, Hạng Collector, Tủ Kính Sưu Tầm, Lịch Phát Hành, sửa Hồ sơ & Địa chỉ mặc định (tự điền sang `/checkout`). |
| **ADR-013** | 2026-12-03 | Nâng cấp **Admin Dashboard V25**: **Slim Floating Icon Rail**, **Top Glass Command Bar**, **Master–Detail Split View** & **Bottom Quick-Dock**. | Tăng tốc độ duyệt đơn hàng/công nợ với phiếu chi tiết bên phải, KPI tỷ lệ thu thực tế, và giữ nguyên 100% CRUD 8 phân hệ. |
| **ADR-014** | 2026-12-08 | Triển khai **Phương án A**: Live Chat Người mua ↔ Shop (`support_messages`), tối ưu **Mobile UI** (`< 640px` & `< lg`), đổi redirect sau đăng nhập về `/`, và **khóa quyền đặt hàng của Admin** ở cả UI & API (`403`). | Hoàn thiện trải nghiệm hỗ trợ trực tiếp theo thời gian thực (polling 5s), khắc phục lỗi chật chội Navbar/bộ lọc trên mobile và tách biệt rõ vai trò Admin với người mua. |

---

## Nhật Ký Phiên Làm Việc
- **2026-12-01:**
  - Hoàn thành kết nối Supabase thật (Auth, Catalog, Checkout tách đơn, Account, Admin phân hệ, Storage Upload ảnh), đẩy lên GitHub (`Hikarot/animode-store`) và **Deploy Production thành công lên Vercel**.
  - Chạy kiểm thử toàn diện bằng **Playwright**, **Selenium**, **WebDriverIO**; triển khai **Phương án B** & **Phương án 2** vá triệt để bảo mật (`is_locked`, `middleware.ts`, `api/reviews`), VietQR thật trên `/checkout`, hoàn kho khi hủy đơn, trừ kho nguyên tử, và commit/push (`2ca4f26`).
- **2026-12-02:**
  - Nâng cấp thư viện nhiều ảnh & biến thể trên Storefront + Admin (`2bb4714`), tạo thêm ảnh 3D Studio đạt **54 sản phẩm có ảnh thật** (`seed_7_new_products.sql` đã chạy trên Supabase; `seed_2_new_products.sql` sẵn sàng cho Levi Resin & Yor Scale).
  - Thay Hero cũ bằng **AnimatedHudBanner** (tự chuyển `3s`, khung dọc `4:5 object-contain`), giới hạn Kệ Trang chủ 16 sản phẩm + nút Xem thêm, đồng bộ viền Navbar (`Sản phẩm`).
  - Nâng cấp `/products` với **Sticky Sidebar** (`overflow-x: clip`) và **DarkGlassSelect** dropdown.
  - Thiết kế lại `/account` theo **Floating Collapsible Sidebar + Bento Workspace** + `/api/account`.
  - Bổ sung `NEXT_DIST_DIR` trong `next.config.ts` để kiểm tra build tách biệt (`.next-check`) không ghi đè `.next` của `npm run dev`.
- **2026-12-03 – 2026-12-04:**
  - Nâng cấp **Admin Dashboard V25** (Slim Icon Rail, Command Search, Chuông thông báo, Master–Detail Split View cho Đơn hàng, Bottom Floating Quick-Dock) và kiểm tra TypeScript + Build tách biệt pass 100%.
  - Cập nhật đồng bộ nhật ký dự án tại `docs/memory/08-nhat-ky-du-an.md` và `docs/memory/03-viec-can-lam.md`.
- **2026-12-08:**
  - Hoàn thành **Phương án A** (4 hạng mục):
    1. **Chat Trực Tiếp Người Mua ↔ Shop**: Tạo `supabase/chat_setup.sql` (`public.support_messages` + RLS), `src/app/api/chat/route.ts`, widget nổi `src/components/SupportChatWidget.tsx` (mount trong `layout.tsx`), và tab `CHAT` trên Admin Dashboard V25 (`src/app/admin/page.tsx` + `REPLY_CHAT` / `MARK_CHAT_READ` ở `src/app/api/admin/route.ts`).
    2. **Sửa giao diện Mobile**: Thu gọn `Navbar.tsx` trên `< 640px`, thêm nút đóng/mở `"Bộ lọc"` trên `< lg` và căn dropdown `DarkGlassSelect` ở `src/app/products/page.tsx`, tối ưu padding/kích thước ảnh trên `AnimatedHudBanner.tsx` và `products/[slug]/page.tsx`.
    3. **Điều hướng sau đăng nhập**: Đổi redirect mặc định ở `src/app/auth/login/page.tsx` về `/` (Trang chủ) thay vì `/account`.
    4. **Chặn tài khoản Admin mua hàng**: Chặn `role === "ADMIN"` tại `POST /api/orders` (HTTP `403`), `StoreContext.tsx`, `ProductCard.tsx`, `products/[slug]/page.tsx`, `cart/page.tsx`, `checkout/page.tsx` và ẩn nút Giỏ hàng trên `Navbar.tsx`.
  - Hoàn thành **Phương án C (Chat kèm Thẻ Sản Phẩm)**:
    - Thêm cột `product_context JSONB` vào `supabase/chat_setup.sql`, `src/lib/chatContext.ts`, `src/app/api/chat/route.ts` và `src/app/api/admin/route.ts`.
    - Thêm `openChatWithProduct` trong `StoreContext.tsx`, nút **"Chat hỏi Shop"** trên `/products/[slug]`, thẻ sản phẩm đính kèm + bộ chọn sản phẩm (ưu tiên Wishlist + tìm kiếm) trong `SupportChatWidget.tsx`, và tính năng **"Gợi ý SP"** + sửa đếm tin chưa đọc `CUSTOMER` trong tab `CHAT` của `src/app/admin/page.tsx`.
  - Hoàn thành **Phương án A (Thiết kế lại Mobile E-Commerce Pro)**:
    - Thu gọn Announcement Strip ở `Navbar.tsx` và tối ưu chiều cao `AnimatedHudBanner.tsx` trên `< sm`.
    - Đổi lưới sản phẩm mobile sang **2 cột (`grid-cols-2`)** trên `/`, `/products`, `/wishlist`, tinh chỉnh `ProductCard.tsx`, và chuyển Trust Strip / Danh mục / Hãng / Tab lọc ở trang chủ sang **cuộn ngang** trên mobile.
    - Thêm **Sticky Bottom Action Bar** (giá + *Hỏi Shop* + *Thêm giỏ/Cọc 30%*) trên `/products/[slug]` và giới hạn `max-h-[72dvh]` cho `SupportChatWidget.tsx`.
  - Nâng cấp **Thư viện ảnh sản phẩm (`FigureVisual` + `products/[slug]` + `catalog.ts`)**:
    - Gỡ bỏ nhãn tem xanh `MISB SEAL` đè lên thumbnail nhỏ và chỉ hiện đúng số ô thumbnail theo số ảnh thật đang có (thay vì giả lập 4 ô trùng nhau).
    - Tạo thêm ảnh AI góc phụ thực tế cho 3 mẫu flagship (`gojo-shibuya-angle.jpg`, `mgex-strike-freedom-box.jpg`, `malenia-resin-closeup.jpg`) và đồng bộ fallback `galleryImages` trong `catalog.ts`.
- **2026-12-10:**
  - Nâng cấp **Admin Dashboard V25** (bỏ nút Xóa ở toàn bộ phân hệ, thay bằng Khóa/Mở bán & Sửa; nâng cấp phân trang số trang; thiết kế lại **Tổng quan Admin** thành 1-Screen Analytics Cockpit 7:5 toàn màn hình; vá lỗi fallback khi ẩn hết Banner/Voucher/Sản phẩm).
  - Tích hợp **VNPay Sandbox (`v2.1.0` HMAC-SHA512)** cho thanh toán cọc 30%, đơn có sẵn và thanh toán 70% còn lại (`src/lib/vnpay.ts`, `src/lib/vnpaySettlement.ts`, `/api/payments/vnpay/create`, `/return`, `/ipn`, nút VNPay Sandbox trên `/checkout` và `/account`).
  - Tách **Hồ sơ Admin (`/admin/profile`)** & khóa luồng `/account` + mua sắm cho `ADMIN` (`AdminAccountMenu.tsx`, `middleware.ts`, `Navbar.tsx`, `StoreContext.tsx`, `ProductCard.tsx`, `products/[slug]/page.tsx`).
