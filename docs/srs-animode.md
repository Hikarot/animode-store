# Tài Liệu Đặc Tả Yêu Cầu Phần Mềm (SRS / PRD) — AniMode

**Dự án:** Website bán mô hình sưu tầm tổng hợp **AniMode**  
**Phiên bản:** 1.1 (Cập nhật đầy đủ Sitemap User & Admin)  
**Công nghệ:** Option A (`Next.js App Router` + `Tailwind CSS` + `Supabase / PostgreSQL` + `Vercel`)  
**Giao diện:** Dark Collector Showcase (`#090B10`, Accent Cyan Neon `#06B6D4`)

---

## 1. Sitemap (Sơ đồ trang đầy đủ)

### 1.1. Khu vực Khách hàng (Storefront)
- `/` — **Trang chủ (Home & Showcase):** Hero Banner Slider, Quick Brand/Category Bar, Tab Showcase (*Có sẵn*, *Pre-order nổi bật*, *Sắp đóng cọc*), Bộ sưu tập theo Series, Collector Gallery (ảnh feedback khách).
- `/products` — **Danh sách & Bộ lọc sản phẩm:** Lọc đa điều kiện kết hợp URL Query Params (`?category=...&scale=...&brand=...&status=...&sort=...`).
- `/products/[slug]` — **Chi tiết sản phẩm:** Gallery zoom, chọn phiên bản (`Standard`/`DX`/`Bonus`), bảng thông số, tính tiền cọc 30% tự động, nút *Thêm vào giỏ* / *Đặt cọc ngay* / *Yêu thích*, và **Đánh giá & Bình luận + Ảnh thực tế từ người mua**.
- `/cart` — **Trang Giỏ hàng chi tiết:** *(Bổ sung bên cạnh Cart Drawer)* Tách rõ nhóm `Có sẵn` vs `Pre-order 30%`, chọn/nhập **Voucher giảm giá**, chỉnh sửa số lượng trước khi sang Checkout.
- `/checkout` — **Thanh toán:** Xác nhận tách đơn (nếu có cả 2 loại), nhập địa chỉ, áp Voucher, chọn phương thức thanh toán (`VietQR` / `COD`), tạo đơn hàng.
- `/wishlist` — **Trang Sản phẩm yêu thích:** Lưu các mô hình khách quan tâm để theo dõi giá, hạn đóng cọc hoặc chờ restock.
- `/vouchers` — **Kho Voucher / Ưu đãi:** Hiển thị các mã giảm giá đang hoạt động, nút *Lưu mã* / *Sao chép mã* nhanh.
- `/orders/[code]` — **Trang xác nhận & Chi tiết đơn hàng:** Hiển thị mã QR thanh toán (nếu chưa trả), trạng thái đơn, tiến độ cọc (yêu cầu đăng nhập đúng chủ đơn).
- `/account` — **Tài khoản cá nhân:** Hồ sơ & Sổ địa chỉ, Lịch sử đơn hàng & Công nợ Pre-order, Kho Voucher đã lưu, Sản phẩm đã đánh giá.
- `/auth/login`, `/auth/register`, `/auth/forgot-password` — **Đăng nhập / Đăng ký / Khôi phục mật khẩu** (Email + Google OAuth).
- `/policies` — **Chính sách Pre-order, Đặt cọc 30%, Đổi trả & Vận chuyển.**

### 1.2. Khu vực Quản trị (Admin Dashboard — `/admin`)
- `/admin` — **Tổng quan (Dashboard):** Doanh thu thực nhận, tổng tiền cọc đang giữ, số đơn chờ xử lý, sản phẩm sắp đóng cọc.
- `/admin/products` — **Quản lý Sản phẩm & Biến thể:** CRUD sản phẩm, upload đa ảnh, cấu hình trạng thái (`IN_STOCK`/`PRE_ORDER`/`SOLD_OUT`), tỉ lệ cọc (mặc định 30%).
- `/admin/orders` — **Quản lý Đơn hàng & Đợt Pre-order:** Lọc đơn theo loại (`IN_STOCK`/`PRE_ORDER`), xác nhận thanh toán, cập nhật hàng về kho hàng loạt (`ARRIVED_NOTIFY`).
- `/admin/taxonomy` — **Quản lý Danh mục, Hãng sản xuất, Series.**
- `/admin/users` — **Quản lý Tài khoản:** Danh sách khách hàng & Admin, xem tổng chi tiêu/lịch sử đơn, phân quyền (`CUSTOMER` / `ADMIN`), khóa/mở khóa tài khoản vi phạm (bùng cọc/spam).
- `/admin/banners` — **Quản lý Banner & Showcase:** CRUD Hero Banner trang chủ, Banner sự kiện/Pre-order, thứ tự hiển thị, link đích và bật/tắt theo lịch.
- `/admin/vouchers` — **Quản lý Voucher / Mã giảm giá:** Tạo mã giảm giá (`%` hoặc `VNĐ`), đơn tối thiểu, giới hạn lượt dùng, thời gian hiệu lực, phạm vi áp dụng (`IN_STOCK` / `PRE_ORDER` / Tất cả).
- `/admin/reviews` — **Quản lý Đánh giá & Bình luận:** Kiểm duyệt bình luận/ảnh feedback của khách, ẩn/xóa nội dung spam, và **trả lời bình luận dưới danh nghĩa Shop AniMode**.

---

## 2. Đặc Tả Chức Năng Chi Tiết (Functional Requirements)

### FR-01: Hiển thị & Lọc sản phẩm (`/products`)
- **Tìm kiếm:** Tìm theo tên nhân vật, tên sản phẩm, SKU, tên Series hoặc Hãng (hỗ trợ gõ không dấu tiếng Việt).
- **Bộ lọc đa tầng:** Trạng thái (`Có sẵn`, `Pre-order`, `Hết hàng`), Dòng mô hình, Tỉ lệ (`Scale`), Hãng sản xuất, Series, Khoảng giá & Sắp xếp.

### FR-02: Chi tiết sản phẩm, Đánh giá & Wishlist (`/products/[slug]`, `/wishlist`)
- **Gallery:** Ảnh chính tỉ lệ `4:5` + dãy thumbnail + **Lightbox Zoom** toàn màn hình.
- **Chọn phiên bản (Variant Selector):** Cập nhật ngay Giá bán, Trạng thái, Tồn kho/Slot, và **Số tiền cọc (30%)**.
- **Hiển thị Pre-order:** Giá dự kiến, Tiền cọc 30%, Phần còn lại (70%), Ngày phát hành dự kiến & Countdown hạn chót nhận cọc.
- **Wishlist (`/wishlist`):** Khách bấm icon Trái tim để lưu sản phẩm (lưu DB nếu đã đăng nhập, hoặc LocalStorage nếu chưa đăng nhập và tự đồng bộ khi login).
- **Đánh giá & Bình luận:** Chỉ khách đã mua hàng thành công (`COMPLETED`) mới được đánh giá 1–5 sao kèm ảnh thật; khách chưa mua có thể để lại bình luận/hỏi đáp (Q&A) để Admin trả lời.

### FR-03: Giỏ hàng (`/cart` & Cart Drawer) & Voucher (`/vouchers`)
- **Tách nhóm tự động:** Chia rõ **Nhóm 1: Hàng có sẵn (100%)** và **Nhóm 2: Hàng Pre-order (Cọc 30%)**.
- **Áp dụng Voucher:** Hỗ trợ chọn Voucher từ kho đã lưu hoặc nhập mã thủ công.
  - Hệ thống kiểm tra điều kiện: còn hạn, còn lượt, đạt giá trị tối thiểu, đúng loại đơn áp dụng.
  - **Quy tắc trừ Voucher với Pre-order:** Giảm trực tiếp trên **Tổng giá trị đơn hàng** (làm giảm phần tiền còn lại phải trả khi hàng về, đảm bảo tiền cọc 30% vẫn giữ đúng cam kết giữ slot — hoặc cấu hình riêng nếu Voucher cho phép trừ thẳng lúc cọc).

### FR-04: Thanh toán & Tách đơn hàng (`/checkout`)
- **Bắt buộc đăng nhập:** Chỉ bán cho người dùng đã đăng ký tài khoản. Nếu khách chưa đăng nhập bấm Checkout, hệ thống chuyển hướng qua `/auth/login?redirect=/checkout` (giữ nguyên giỏ hàng).
- Tự động tách thành 2 mã đơn riêng nếu giỏ hàng có cả `IN_STOCK` và `PRE_ORDER`.
- Đơn `IN_STOCK`: Hỗ trợ `COD` hoặc `VietQR`.
- Đơn `PRE_ORDER`: **Bắt buộc `VietQR` / thanh toán online** cho khoản tiền cọc 30%.
- Sinh mã **VietQR động** kèm `order_code`, cập nhật trạng thái qua Webhook (PayOS/SePay) hoặc Admin duyệt tay.

### FR-05: Tài khoản & Theo dõi đơn (`/account`)
- Xem lịch sử đơn, lọc `Đơn có sẵn` vs `Đơn Pre-order`, theo dõi tiến trình 4 bước và thanh toán 70% còn lại khi hàng về.
- Quản lý danh sách địa chỉ giao hàng, Kho Voucher đã lưu và Wishlist.

### FR-06: Quản trị hệ thống (`/admin/*`)
- Bảo vệ bằng Next.js Middleware + Supabase RLS (`role = 'ADMIN'`).
- Đầy đủ 7 phân hệ: Sản phẩm, Đơn hàng & Đợt Pre-order, Danh mục/Hãng/Series, Tài khoản, Banner, Voucher, Đánh giá & Bình luận.

---

## 3. Yêu Cầu Phi Chức Năng (Non-Functional Requirements)
1. **Hiệu năng:** Lighthouse Performance >= 85 (Mobile) / >= 90 (Desktop); tối ưu ảnh WebP/AVIF qua `next/image`.
2. **Responsive:** Chuẩn trên Mobile (`375px`+), Tablet (`768px`+) và Desktop (`1280px`+).
3. **Bảo mật & Toàn vẹn:** Trừ kho/slot qua DB Transaction; Server tự tính lại giá, tiền cọc 30% và mức giảm Voucher (không tin số liệu từ Client).
4. **SEO:** Dynamic Metadata (`title`, `description`, `og:image`), JSON-LD `Product` Schema, `sitemap.xml` tự động.
