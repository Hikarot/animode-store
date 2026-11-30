# AGENTS.md — Hướng Dẫn Ngữ Cảnh Dự Án "Web Mô Hình"

Chào Agent! Đây là dự án **Website bán mô hình sưu tầm tổng hợp** (Anime Figure, Gunpla, Resin, Die-cast) có hỗ trợ **Hàng có sẵn (In-stock)** và **Đặt trước có cọc (Pre-order)**.

## 1. Quy tắc bắt buộc khi bắt đầu phiên làm việc
1. **Đọc bộ nhớ dự án** trong thư mục `docs/memory/` trước khi đề xuất hoặc viết code:
   - `docs/memory/01-kien-thuc.md`: Kiến thức ngành mô hình & tối ưu hiển thị.
   - `docs/memory/02-nghiep-vu.md`: Nghiệp vụ In-stock, Pre-order đặt cọc, tách đơn, Admin.
   - `docs/memory/03-viec-can-lam.md`: Danh sách Task & Quality Gates theo 7 giai đoạn.
   - `docs/memory/04-ke-hoach-trien-khai.md`: Lộ trình hành động theo tuần/Sprint.
   - `docs/memory/05-cong-nghe.md`: Tech Stack Option A (`Next.js` + `Tailwind CSS` + `Supabase`).
   - `docs/memory/06-design-system.md`: Bảng màu Dark Collector Showcase & quy chuẩn UI.
   - `docs/memory/07-database-schema.md`: Cấu trúc bảng PostgreSQL & RLS.
   - `docs/memory/08-nhat-ky-du-an.md`: Các quyết định đã chốt (ADR).
2. **Tuân thủ quy trình 7 giai đoạn (`web-project-lifecycle`):** Không tự ý nhảy sang viết code tính năng khi các cổng kiểm soát của giai đoạn trước (SRS, DB Schema, UI Design) chưa được người dùng duyệt.
3. **Cập nhật bộ nhớ sau mỗi cột mốc:** Khi hoàn thành task hoặc chốt quyết định mới, cập nhật trạng thái trong `03-viec-can-lam.md` và ghi chú vào `08-nhat-ky-du-an.md`.
