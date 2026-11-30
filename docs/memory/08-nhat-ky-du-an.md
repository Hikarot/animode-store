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

---

## Nhật Ký Phiên Làm Việc
- **2026-11-30:** Khởi tạo thư mục chính `d:\Dự án\Web mô hình`, hoàn thành bộ nhớ dự án (8 tài liệu trong `docs/memory/` và `AGENTS.md`). Chốt Giai đoạn 1 (AniMode, cọc 30%, Cyan Neon `#06B6D4`), duyệt SRS v1.1 (chỉ bán cho user đăng nhập) ở Giai đoạn 2, và hoàn tất toàn bộ UI Prototype (Storefront + Admin 7 phân hệ) ở Giai đoạn 3.
