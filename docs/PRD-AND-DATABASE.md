# Đặc tả Sản phẩm (PRD) & Kiến trúc Database — Hệ thống Quản lý Công ty Xây dựng Nhà ở (Web App / PWA)

## 1. Tổng quan & Mục tiêu
- **Nền tảng:** Web App Responsive + PWA (Progressive Web App). Chạy mượt trên trình duyệt Desktop (Windows/macOS) và cài đặt trực tiếp lên màn hình chính điện thoại Android/iOS (không cần tốn phí đưa lên Google Play / App Store).
- **Kiến trúc Module:** Tách biệt rõ `auth`, `crm`, `projects`, `site-reports`, `chat` để dễ nâng cấp các module Phase 2 (Vật tư, Thu chi công nợ, Cổng chủ nhà).

---

## 2. Phân quyền chi tiết 4 Phòng ban (RBAC)

| Phòng ban (`role`) | Giao diện mặc định | Quyền xem & thao tác |
| :--- | :--- | :--- |
| **1. Quản trị (`ADMIN`)** | Desktop Dashboard | **Toàn quyền:** thêm mới/xóa công trình, thêm mới/xóa thành viên, tạo/xóa nhóm chat & xóa đoạn chat, toàn quyền CRM, 9 giai đoạn, bản vẽ/file Word-Excel-PDF, đầu việc, báo cáo tiến độ và duyệt báo cáo. |
| **2. Marketing & Sale (`SALES`)** | Desktop + Mobile CRM | Quản lý danh sách khách hàng, ghi log cuộc gọi/tư vấn/yêu cầu; chuyển khách đã chốt thành Dự án mới; **chỉ được quyền XEM các công trình** (không được chỉnh sửa hoặc thêm bớt bất kỳ vấn đề gì ở công trình); nhắn tin nội bộ. |
| **3. Thiết kế & Kỹ sư (`ENGINEER`)** | Desktop + Mobile | **Được quyền chỉnh sửa hoặc thêm bớt các vấn đề về thi công:** cập nhật 9 giai đoạn công trình, thêm/xóa bản vẽ 2D/3D/GPXD, thêm/sửa/xóa đầu việc thi công, duyệt/gắn cờ báo cáo tiến độ từ đội thi công; nhắn tin kỹ thuật. |
| **4. Đội thi công (`SITE_TEAM`)** | **Mobile-first** (tối giản) | **Chỉ được quyền XEM công trình** (tiến độ 9 bước, bản vẽ mới nhất, đầu việc được giao) **và gửi báo cáo tiến độ hằng ngày (kèm ảnh)**; không được chỉnh sửa các quyền của Kỹ sư; nhắn tin báo sự cố trong nhóm dự án. |

---

## 3. Quy trình 9 Giai đoạn chuẩn của một Công trình
Mỗi dự án khi khởi tạo tự động sinh sẵn 9 mốc (Stage Template):
1. **Tư vấn** — Tiếp nhận nhu cầu sơ bộ, ước tính suất đầu tư.
2. **Khảo sát** — Đo đạc hiện trạng đất, kiểm tra địa chất/hẻm vận chuyển.
3. **Thiết kế 2D-3D** — Mặt bằng công năng 2D, phối cảnh 3D ngoại thất/nội thất.
4. **Ký hợp đồng** — Chốt dự toán, tiến độ thanh toán và ký kết hợp đồng.
5. **Xin GPXD** — Hoàn thiện hồ sơ và chờ cấp Giấy phép xây dựng.
6. **Phần móng** — Ép cọc/đào móng, đà kiềng, bể phốt, chống thấm ngầm.
7. **Phần thân** — Đổ cột, dầm, sàn các tầng, xây tô tường bao/ngăn.
8. **Hoàn thiện** — Ốp lát, sơn nước, điện nước M&E, cửa, trần thạch cao, nội thất.
9. **Bàn giao** — Vệ sinh công nghiệp, nghiệm thu tổng thể, bàn giao chìa khóa & kích hoạt bảo hành.

---

## 4. Mô tả tính năng từng Module (MVP)

### Module A: CRM — Quản lý Khách hàng & Cuộc gọi (Marketing & Sale)
- Lưu hồ sơ khách: Họ tên, SĐT, địa điểm khu đất, diện tích, ngân sách dự kiến, nguồn (Facebook, TikTok, Giới thiệu, Web).
- **Nhật ký cuộc gọi & tư vấn (`customer_interactions`):** Ghi lại từng cuộc gọi đi/đến, nội dung trao đổi, yêu cầu đặc biệt của chủ nhà (vd: phong thủy, số tầng, phong cách), lịch hẹn gọi lại.
- **Chuyển đổi thành Dự án (1-Click Convert):** Khi khách đồng ý thiết kế/thi công, bấm "Tạo công trình" để tự động tạo Dự án kèm 9 giai đoạn chuẩn và nhóm chat dự án, không mất lịch sử yêu cầu trước đó.

### Module B: Quản lý Dự án & Bản vẽ (Thiết kế & Kỹ sư)
- Theo dõi thanh tiến trình 9 giai đoạn và % hoàn thành tổng thể.
- Quản lý đầu việc (`tasks`) theo từng giai đoạn, gán cho kỹ sư hoặc đội trưởng thi công.
- Quản lý hồ sơ bản vẽ (`project_drawings`): Phân loại `2D`, `3D`, `KET_CAU`, `MEP`, `GPXD`, đánh số phiên bản (`v1`, `v2`...) và đánh dấu bản mới nhất (`is_latest`).

### Module C: Báo cáo Ảnh Tiến độ Hằng ngày (Đội thi công)
- Thiết kế riêng cho màn hình điện thoại ngoài công trường (nút bấm lớn, thao tác nhanh):
  - Chọn công trình & giai đoạn hiện tại.
  - Chụp trực tiếp bằng Camera điện thoại hoặc chọn nhiều ảnh từ thư viện (tự động nén ảnh phía trình duyệt trước khi upload để tiết kiệm 4G).
  - Nhập số lượng thợ/phụ có mặt, tình trạng thời tiết, tóm tắt công việc đã làm trong ngày & đánh dấu nếu có phát sinh/vướng mắc.
  - Kỹ sư & Ban Quản trị xem theo dòng thời gian (Timeline) và xác nhận đã duyệt (`APPROVED` / `NEEDS_ACTION`).

### Module D: Nhắn tin Nội bộ (Realtime Chat)
- Tự động tạo **Kênh chat theo từng công trình** (chỉ thành viên trong công trình + Quản trị thấy) và các **Kênh phòng ban** (Toàn công ty, Kỹ thuật, Sale).
- Hỗ trợ gửi text, ảnh hiện trường, tag tên `@nhân_viên`, đính kèm nhanh thẻ dự án hoặc báo cáo ngày.

---

## 5. Lộ trình mở rộng Phase 2 (Không cần đập đi làm lại)
Nhờ thiết kế khóa ngoại chuẩn theo `project_id` và `user_id`, các tính năng tương lai chỉ cần gắn thêm bảng mới:
- **Quản lý Vật tư:** Bảng `material_requests` & `material_deliveries` nối với `project_id`.
- **Thu chi & Công nợ theo đợt hợp đồng:** Bảng `payment_milestones` nối với `project_id` và `stage_id`.
- **Cổng xem tiến độ cho Chủ nhà:** Tạo `client_portal_token` đọc-only từ bảng `projects` và `daily_reports` (lọc những báo cáo cho phép khách xem).
