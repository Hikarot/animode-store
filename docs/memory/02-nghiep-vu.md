# 02. Nghiệp Vụ & Luồng Hệ Thống

## 1. Phân loại trạng thái hàng hóa (Cốt lõi)
Mỗi sản phẩm / biến thể trên hệ thống có 1 trong 4 trạng thái sau:
1. **`IN_STOCK` (Có sẵn):** Hàng đang ở kho, hiển thị số lượng tồn, giao ngay trong 1–3 ngày.
2. **`PRE_ORDER` (Đặt trước):** Hàng sắp phát hành hoặc đang nhận gom đơn.
   - Cho phép khách **Đặt cọc (30%–50% giá trị)** hoặc **Thanh toán đủ 100%**.
   - Hiển thị rõ: *Giá bán dự kiến*, *Tiền cọc*, *Ngày phát hành dự kiến*, *Hạn chót nhận cọc (Countdown)*.
3. **`BACKORDER / ORDER` (Order theo yêu cầu):** Nhận tìm/đặt hàng từ Nhật/Trung, báo giá cọc tương tự Pre-order.
4. **`SOLD_OUT` (Hết hàng):** Không cho thêm vào giỏ, hiển thị nút **"Nhận thông báo khi có hàng"**.

---

## 2. Quy tắc nghiệp vụ Pre-order & Đặt cọc
- **Tỉ lệ cọc:** Mặc định **đồng nhất 30%** cho tất cả sản phẩm Pre-order (Admin vẫn có thể tùy chỉnh riêng theo từng sản phẩm đặc biệt nếu cần).
- **Quy tắc giỏ hàng (Cart Splitting / Warning):**
  - Nếu khách thêm cả hàng **Có sẵn** và **Pre-order** vào cùng giỏ: Hệ thống tự động **tách thành 2 nhóm đơn hàng** (hoặc 2 đơn con khi Checkout) để không làm kẹt giao hàng của món có sẵn.
- **Vòng đời đơn Pre-order:**
  1. `PENDING_DEPOSIT`: Khách vừa tạo đơn Pre-order, chờ chuyển khoản tiền cọc (giữ slot trong 30–60 phút nếu thanh toán QR).
  2. `DEPOSIT_PAID`: Đã nhận cọc thành công -> Ghi nhận công nợ phần còn lại (`Remaining = Total - Deposit`).
  3. `ARRIVED_NOTIFY`: Hàng đã về kho -> Admin bấm kích hoạt thông báo (Email/Zalo/SMS) yêu cầu khách thanh toán phần còn lại + phí ship.
  4. `COMPLETED`: Khách thanh toán đủ phần còn lại -> Chuyển sang giao hàng bình thường.
  5. `CANCELLED / FORFEITED`: Khách hủy ngang hoặc quá hạn thanh toán khi hàng về (ví dụ quá 14 ngày không phản hồi) -> Xử lý theo chính sách cọc của shop.

---

## 3. Luồng người dùng chính (User Flows)

### 3.1. Luồng mua hàng (Storefront)
`Trang chủ / Tìm kiếm` → `Lọc đa điều kiện (Dòng, Tỉ lệ, Hãng, Trạng thái, Giá)` → `Trang chi tiết (Chọn phiên bản Standard/DX, xem ảnh zoom)` → `Thêm vào giỏ / Đặt cọc ngay` → `Checkout (Nhập địa chỉ, chọn thanh toán VietQR / Chuyển khoản / VNPay / MoMo / COD cho hàng có sẵn)` → `Trang xác nhận & Theo dõi đơn`.

### 3.2. Luồng quản trị (Admin Dashboard)
- **Quản lý Sản phẩm & Biến thể:** Thêm/sửa thông số mô hình, upload nhiều ảnh, bật/tắt trạng thái `IN_STOCK` / `PRE_ORDER`, cấu hình tiền cọc & hạn chốt.
- **Quản lý Đơn hàng & Công nợ cọc:**
  - Lọc riêng danh sách đơn `PRE_ORDER` theo từng đợt hàng (Batch / Release Month).
  - Cập nhật trạng thái hàng về hàng loạt và gửi nhắc thanh toán phần còn lại.
- **Quản lý Tài khoản, Banner, Voucher & Đánh giá:**
  - Quản lý danh sách khách hàng, phân quyền Admin, khóa tài khoản vi phạm (bùng cọc/spam).
  - Quản lý Banner Hero/Khuyến mãi trang chủ và kho Voucher giảm giá (`%` hoặc `VNĐ`).
  - Kiểm duyệt đánh giá/ảnh feedback thực tế từ khách hàng và phản hồi bình luận/Q&A.
- **Quản lý Danh mục, Hãng, Series & Banner trang chủ.**

---

## 4. Quy tắc thanh toán & Bảo mật nghiệp vụ
- **Bắt buộc tài khoản:** Chỉ bán hàng cho người dùng đã đăng ký & đăng nhập (giúp quản lý chặt công nợ cọc Pre-order, lịch sử mua và hạn chế đặt ảo/bùng đơn).
- **Hàng có sẵn (`IN_STOCK`):** Hỗ trợ COD (thu hộ) hoặc Chuyển khoản/VietQR/Ví điện tử.
- **Hàng đặt trước (`PRE_ORDER`):** Bắt buộc thanh toán tiền cọc online (VietQR / Chuyển khoản / Cổng thanh toán), **không hỗ trợ COD cho tiền cọc**.
- **Chống đặt ảo / âm kho:** Trừ tồn kho (`stock`) hoặc slot Pre-order theo cơ chế transaction trên Database khi xác nhận thanh toán hoặc tạo đơn hợp lệ.
