# 04. Kế Hoạch Triển Khai Hành Động (Action Plan — Option A)

> **Mục tiêu:** Hoàn thiện bản MVP Website bán mô hình tổng hợp (hỗ trợ cả hàng có sẵn & Pre-order đặt cọc) với giao diện Dark Collector Showcase hiện đại trong **5–6 tuần**.

---

## Lộ Trình Theo Tuần (Sprint Roadmap)

| Thời gian | Giai đoạn / Sprint | Mục tiêu hành động chính | Đầu ra (Deliverable) |
| :--- | :--- | :--- | :--- |
| **Tuần 1** | **GĐ 1, 2 & 3**<br>*(Khởi tạo, BA, UI/UX)* | - Chốt Brand Name, chính sách cọc.<br>- Chốt SRS, User Flow & Database Schema.<br>- Thiết kế Design System & Prototype giao diện Trang chủ + Chi tiết SP. | Tài liệu SRS, DB Schema chốt, Giao diện mẫu để duyệt. |
| **Tuần 2** | **GĐ 4 — Sprint 1**<br>*(Nền tảng & Core UI)* | - Init repo `Next.js + Tailwind + Supabase`.<br>- Chạy SQL Migration tạo bảng & RLS.<br>- Code Layout tổng thể (Header, Mega Menu, Search Bar, Footer) & UI Kit. | Repo chạy được, DB sẵn sàng, khung giao diện chính. |
| **Tuần 3** | **GĐ 4 — Sprint 2**<br>*(Storefront & Showcase)* | - Code Trang chủ (Hero, Tabs In-stock / Pre-order / Sắp đóng cọc).<br>- Code Trang Danh mục & Bộ lọc đa điều kiện.<br>- Code Trang Chi tiết sản phẩm (Gallery zoom, Variant, Bảng thông số). | Khách xem, lọc và chiêm ngưỡng mô hình mượt mà trên Desktop/Mobile. |
| **Tuần 4** | **GĐ 4 — Sprint 3**<br>*(Giỏ hàng & Pre-order)* | - Code Giỏ hàng (tách nhóm Có sẵn vs Pre-order).<br>- Code Checkout, tính tiền cọc 30–50%, sinh mã VietQR.<br>- Code Trang Tài khoản (lịch sử đơn, công nợ cọc). | Luồng mua hàng & đặt cọc chạy thông suốt end-to-end. |
| **Tuần 5** | **GĐ 4 — Sprint 4**<br>*(Admin & Tối ưu)* | - Code Admin Dashboard (CRUD sản phẩm, biến thể, ảnh).<br>- Code Quản lý đơn hàng, lọc đợt Pre-order, cập nhật hàng về.<br>- Tối ưu SEO, tốc độ tải ảnh, Lighthouse score > 90. | Hệ thống hoàn chỉnh 100% tính năng MVP trên Staging. |
| **Tuần 6** | **GĐ 5, 6 & 7**<br>*(QA, UAT & Go-Live)* | - QA test toàn diện + fix bug.<br>- Chủ dự án test UAT.<br>- Cấu hình Domain, SSL, CDN, nhập sản phẩm thật & Go-Live.<br>- Bật Monitoring, Backup & bàn giao. | Website chính thức hoạt động trên Domain thật. |

---

## Hành Động Ngay Tiếp Theo (Immediate Next Steps)
1. **Bước 1:** Chủ dự án chốt Brand Name, tỉ lệ cọc mặc định (ví dụ `30%` / `50%`) và màu nhấn yêu thích (Cyan / Gold / Crimson).
2. **Bước 2:** Tiến hành thiết kế chi tiết `06-design-system.md` & `07-database-schema.md`.
3. **Bước 3:** Dựng giao diện **Prototype Trang chủ & Chi tiết sản phẩm** bằng Next.js/Tailwind để bạn xem trực tiếp trước khi nối Database.
