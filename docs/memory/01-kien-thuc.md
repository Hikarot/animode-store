# 01. Kiến Thức Dự Án & Ngành Mô Hình

## 1. Tổng quan sản phẩm (Mô hình tổng hợp)
Website kinh doanh **mô hình sưu tầm tổng hợp**, phục vụ nhiều phân khúc người chơi:
- **Anime / Game Figure:**
  - **Scale Figure:** Tỉ lệ chuẩn `1/4`, `1/6`, `1/7`, `1/8` (chất liệu PVC/ABS, chi tiết cao, giá từ trung đến cao cấp).
  - **Chibi / Action Figure:** `Nendoroid`, `Figma`, `S.H.Figuarts`, `Pop Up Parade` (nhỏ gọn, thay khớp/phụ kiện).
- **Mecha / Gundam (Gunpla & Metal Build):**
  - **Plastic Model Kit (lắp ráp):** `SD`, `HG (1/144)`, `RG (1/144)`, `MG (1/100)`, `PG (1/60)`.
  - **Metal Build / Die-cast Mecha:** Khung kim loại, sơn sẵn, giá trị sưu tầm cao.
- **Resin / GK (Garage Kit):**
  - Tỉ lệ lớn (`1/4`, `1/6`), số lượng giới hạn (Limited Edition), chất liệu Polystone/Resin nặng và dễ vỡ, thường bán theo hình thức **Pre-order đặt cọc**.
- **Mô hình Xe / Kiến trúc / Nhân vật điện ảnh (Die-cast & Hot Toys):**
  - Xe mô hình `1/18`, `1/24`, `1/64`; Action Figure `1/6` (Hot Toys, Threezero).

---

## 2. Thuật ngữ & Tiêu chuẩn ngành cần hiển thị trên Web
- **Tình trạng sản phẩm (Condition):**
  - `MISB (Mint In Sealed Box)`: Mới 100%, nguyên seal từ hãng.
  - `BIB (Back In Box)`: Đã mở hộp kiểm tra hoặc trưng bày ngắn hạn, còn đầy đủ phụ kiện/hộp.
  - `2nd / Loose`: Hàng đã qua sử dụng hoặc không hộp.
- **Phiên bản (Edition / Variant):**
  - `Standard`: Bản tiêu chuẩn.
  - `Deluxe / DX`: Bản kèm thêm phụ kiện, hiệu ứng hoặc base đặc biệt.
  - `Exclusive / Bonus`: Bản giới hạn kèm quà tặng độc quyền từ hãng.
- **Thông số kỹ thuật chuẩn:** Hãng sản xuất (Good Smile Company, Bandai, Alter, Kotobukiya, Hot Toys, Prime 1 Studio...), Series/Tác phẩm, Tỉ lệ (Scale), Chiều cao (cm), Chất liệu (PVC/ABS/Resin/Die-cast), Thời gian phát hành dự kiến (Release Date).

---

## 3. Kiến thức UI/UX & Tối ưu Web trưng bày mô hình
- **Hiệu ứng thị giác (Visual Showcase):**
  - Ảnh mô hình thường có nhiều màu sắc rực rỡ và chi tiết nhỏ. Nền tối (**Dark Collector Showcase**) giúp sản phẩm nổi bật như đang đặt trong tủ kính trưng bày có đèn LED.
  - Cần có **Lightbox Zoom** độ phân giải cao và **Gallery đa góc chụp** (trước, sau, cận mặt, phụ kiện, hộp).
- **Hiệu năng & SEO:**
  - Ảnh sản phẩm nặng dễ làm chậm trang -> bắt buộc dùng `next/image`, định dạng `WebP/AVIF`, Lazy Loading và CDN (Cloudflare/Vercel).
  - Tối ưu SEO theo tên nhân vật + series + tỉ lệ + hãng (ví dụ: *"Mô hình Gojo Satoru 1/7 Shibuya Scramble"*), tích hợp JSON-LD `Product` Schema.
