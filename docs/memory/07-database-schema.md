# 07. Thiết Kế Cơ Sở Dữ Liệu (Database Schema — PostgreSQL / Supabase)

> Schema thiết kế để hỗ trợ **mô hình tổng hợp** với nhiều phiên bản (Standard/DX) và tách bạch rõ nghiệp vụ **Có sẵn (`IN_STOCK`)** vs **Đặt trước có cọc (`PRE_ORDER`)**.

---

## 1. Nhóm Bảng Danh Mục & Sản Phẩm
1. **`categories`**: `id`, `name` (Anime Figure, Gunpla, Resin, Die-cast...), `slug`, `parent_id`, `image_url`, `sort_order`.
2. **`brands`**: `id`, `name` (Good Smile, Bandai, Hot Toys...), `slug`, `logo_url`.
3. **`series`**: `id`, `name` (One Piece, Jujutsu Kaisen, Gundam SEED...), `slug`, `banner_url`.
4. **`products`**:
   - `id` (uuid, PK)
   - `name`, `slug` (unique), `description` (rich text)
   - `category_id` (FK), `brand_id` (FK), `series_id` (FK)
   - `scale` (vd: `1/7`, `1/6`, `MG 1/100`), `material` (vd: `PVC/ABS`, `Resin`), `dimensions` (vd: `24cm`), `condition` (`MISB` | `BIB` | `2ND`)
   - `release_date_text` (vd: `Q3/2027` hoặc `Tháng 05/2027`)
   - `preorder_deadline` (timestamp, dùng cho Countdown)
   - `is_featured` (boolean), `is_active` (boolean), `created_at`
5. **`product_variants`** *(Hỗ trợ Standard / Deluxe / Bonus)*:
   - `id` (uuid, PK), `product_id` (FK)
   - `sku` (unique), `variant_name` (vd: `Standard`, `Deluxe Edition`)
   - `status` (`IN_STOCK` | `PRE_ORDER` | `BACKORDER` | `SOLD_OUT`)
   - `price` (integer - VND), `compare_at_price` (giá gốc nếu giảm)
   - `deposit_type` (`PERCENT` | `FIXED`), `deposit_value` (vd: `30` cho 30% hoặc `500000` VND)
   - `stock_quantity` (integer — tồn kho thực hoặc giới hạn slot Pre-order)
6. **`product_images`**:
   - `id`, `product_id` (FK), `variant_id` (nullable FK), `image_url`, `alt_text`, `sort_order`, `is_primary`.

---

## 2. Nhóm Bảng Người Dùng & Đơn Hàng
7. **`profiles`** *(Mở rộng từ `auth.users` của Supabase)*:
   - `id` (uuid, PK = `auth.users.id`), `full_name`, `phone`, `role` (`CUSTOMER` | `ADMIN`), `default_address` (jsonb).
8. **`orders`**:
   - `id` (uuid, PK), `order_code` (vd: `MH-20261130-001`, unique)
   - `user_id` (uuid, NOT NULL, FK -> `profiles.id` — bắt buộc đăng nhập mới được tạo đơn)
   - `order_type` (`IN_STOCK` | `PRE_ORDER`) *(Đơn tách riêng theo loại)*
   - `customer_name`, `customer_phone`, `customer_email`, `shipping_address` (jsonb)
   - `subtotal`, `shipping_fee`, `discount_amount`, `total_amount`
   - `deposit_amount` (số tiền phải cọc), `paid_amount` (đã thanh toán), `remaining_amount` (còn lại phải thu)
   - `status`: `PENDING_PAYMENT` | `DEPOSIT_PAID` | `ARRIVED_NOTIFY` | `PROCESSING` | `SHIPPING` | `COMPLETED` | `CANCELLED`
   - `payment_method`: `VIETQR` | `COD` | `VNPAY` | `MOMO`
   - `note`, `created_at`, `updated_at`
9. **`order_items`**:
   - `id`, `order_id` (FK), `product_id` (FK), `variant_id` (FK)
   - `product_name_snapshot`, `variant_name_snapshot`, `unit_price`, `deposit_unit_amount`, `quantity`.
10. **`payment_transactions`**:
    - `id`, `order_id` (FK), `phase` (`DEPOSIT` | `FINAL_PAYMENT` | `FULL`), `amount`, `gateway` (`PAYOS` | `SEPAY` | `MANUAL`), `transaction_ref`, `status` (`PENDING` | `SUCCESS` | `FAILED`), `raw_payload` (jsonb), `created_at`.

---

## 3. Nhóm Bảng Tương Tác, Khuyến Mãi & CMS (Bổ sung)
11. **`wishlists`**:
    - `id` (uuid, PK), `user_id` (FK -> `profiles.id`), `product_id` (FK -> `products.id`), `created_at`, unique(`user_id`, `product_id`).
12. **`vouchers`**:
    - `id` (uuid, PK), `code` (unique, uppercase), `title`, `description`
    - `discount_type` (`PERCENT` | `FIXED`), `discount_value` (integer), `max_discount_amount` (nullable integer)
    - `min_order_amount` (integer, default 0), `applicable_type` (`ALL` | `IN_STOCK` | `PRE_ORDER`)
    - `usage_limit` (nullable integer), `used_count` (integer, default 0)
    - `starts_at`, `expires_at`, `is_active` (boolean).
13. **`user_vouchers`** *(Kho voucher khách đã lưu)*:
    - `id`, `user_id` (FK), `voucher_id` (FK), `is_used` (boolean), `saved_at`, unique(`user_id`, `voucher_id`).
14. **`banners`**:
    - `id` (uuid, PK), `title`, `subtitle`, `image_url`, `mobile_image_url`, `link_url`, `position` (`HERO` | `PROMO_STRIP` | `POPUP`), `sort_order`, `is_active` (boolean), `starts_at`, `expires_at`.
15. **`reviews`** *(Đánh giá & Bình luận/Q&A)*:
    - `id` (uuid, PK), `product_id` (FK), `user_id` (FK -> `profiles.id`), `order_id` (nullable FK — có giá trị nếu là Đánh giá đã mua)
    - `rating` (nullable integer 1–5; null nếu chỉ là bình luận Q&A), `comment` (text), `image_urls` (jsonb array — ảnh thực tế)
    - `admin_reply` (text, nullable), `admin_replied_at` (timestamp, nullable)
    - `status` (`PUBLISHED` | `HIDDEN` | `PENDING`), `created_at`.

---

## 4. Bảo Mật Dữ Liệu (Row Level Security - RLS)
- Bảng `products`, `variants`, `images`, `categories`, `brands`, `series`, `banners`, `vouchers` (đang active): Cho phép `SELECT` công khai; chỉ `ADMIN` mới được `INSERT/UPDATE/DELETE`.
- Bảng `orders`, `order_items`, `payment_transactions`, `wishlists`, `user_vouchers`: Khách chỉ xem/sửa dữ liệu của chính mình (`user_id = auth.uid()`), `ADMIN` xem và quản lý được tất cả.
- Bảng `reviews`: Công khai xem các bản ghi `status = 'PUBLISHED'`; khách đã đăng nhập được tạo review/bình luận mới; `ADMIN` được duyệt/ẩn/trả lời.
