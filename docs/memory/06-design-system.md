# 06. Design System & Định Hướng Giao Diện

## 1. Phong cách chủ đạo: Dark Collector Showcase (Thương hiệu: AniMode)
Thiết kế lấy cảm hứng từ **tủ kính trưng bày mô hình cao cấp (Display Case)** cho thương hiệu **AniMode**: nền tối sâu giúp làm nổi bật màu sắc sơn và ánh sáng của mô hình, kết hợp các thẻ kính mờ (Glassmorphism nhẹ) và đường viền mảnh tinh tế, màu nhấn chủ đạo **Cyan Neon (`#06B6D4`)**.

---

## 2. Bảng Màu (Color Palette — Đề xuất mặc định)
| Vai trò | Mã màu (Hex) | Mô tả sử dụng |
| :--- | :--- | :--- |
| **Background Primary** | `#090B10` | Nền chính toàn trang (tối sâu, dịu mắt). |
| **Surface / Card** | `#121620` | Nền thẻ sản phẩm, sidebar lọc, modal. |
| **Surface Elevated** | `#1A202E` | Trạng thái hover card, dropdown, header khi cuộn. |
| **Border Subtle** | `rgba(255, 255, 255, 0.08)` | Viền mảnh tách lớp thẻ và khung ảnh. |
| **Primary Accent (Cyan)** | `#06B6D4` *(hoặc Gold `#F59E0B`)* | Nút CTA chính (*Đặt cọc ngay*, *Mua ngay*), highlight tab đang chọn. |
| **Secondary Accent (Amber)** | `#F59E0B` | Badge **Pre-order**, đồng hồ đếm ngược sắp đóng cọc. |
| **Success (Emerald)** | `#10B981` | Badge **Có sẵn (In-stock)**, trạng thái đã thanh toán. |
| **Danger (Rose)** | `#F43F5E` | Badge **Hết hàng (Sold Out)**, cảnh báo lỗi. |
| **Text Primary** | `#F8FAFC` | Tiêu đề, tên mô hình, giá tiền. |
| **Text Muted** | `#94A3B8` | Tên hãng, tỉ lệ, mô tả phụ. |

*(Lưu ý: Có thể bổ sung nút chuyển Light Mode nếu người dùng yêu cầu ở Giai đoạn 3).*

---

## 3. Typography
- **Font Tiêu đề (Display):** `Space Grotesk` hoặc `Plus Jakarta Sans` (Bold/SemiBold, hiện đại, sắc nét).
- **Font Nội dung (Body & Số liệu):** `Inter` (dễ đọc trên mọi màn hình, tabular-nums cho giá tiền và đếm ngược).

---

## 4. Quy Chuẩn Component Cốt Lõi
- **Product Card:**
  - Tỉ lệ khung ảnh: `aspect-[4/5]` (chuẩn dọc cho Figure đứng) hoặc `aspect-square` (bo góc `12px`), `object-cover` kèm hiệu ứng **zoom nhẹ (`scale-105`)** hoặc **đổi ảnh góc 2** khi hover.
  - Góc trên trái: Badge trạng thái (`CÓ SẴN` xanh lá | `PRE-ORDER` vàng cam | `HẾT HÀNG` xám/đỏ).
  - Góc trên phải: Badge tỉ lệ (`1/7`, `MG 1/100`, `Resin`) hoặc nút Wishlist (trái tim).
  - Phần thông tin dưới ảnh: Hãng sản xuất (chữ nhỏ in hoa) → Tên sản phẩm (tối đa 2 dòng) → Giá bán (và dòng nhỏ *Cọc trước: XXX.000đ* nếu là Pre-order).
- **Responsive Breakpoints:**
  - Mobile (`< 640px`): Grid 2 cột sản phẩm, bộ lọc mở dạng Bottom Drawer, thanh CTA cố định đáy màn hình ở trang chi tiết.
  - Tablet (`640px – 1024px`): Grid 3 cột.
  - Desktop (`> 1024px`): Grid 4–5 cột, Sidebar lọc cố định bên trái.
