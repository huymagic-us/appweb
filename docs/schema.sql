-- =============================================================================
-- SCHEMA POSTGRESQL / SUPABASE - HỆ THỐNG QUẢN LÝ CÔNG TY XÂY DỰNG NHÀ Ở
-- Thiết kế theo module độc lập, sẵn sàng mở rộng Phase 2 (Vật tư, Thu chi...)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PHÂN QUYỀN & NHÂN SỰ
CREATE TYPE user_role AS ENUM ('ADMIN', 'SALES', 'ENGINEER', 'SITE_TEAM');

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name     TEXT NOT NULL,
  phone         TEXT UNIQUE NOT NULL,
  email         TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  role          user_role NOT NULL,
  department    TEXT NOT NULL, -- 'Quản trị', 'Marketing & Sale', 'Thiết kế & Kỹ sư', 'Đội thi công'
  avatar_url    TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. MODULE CRM: KHÁCH HÀNG & NHẬT KÝ CUỘC GỌI / TƯ VẤN
CREATE TYPE lead_stage AS ENUM (
  'NEW_LEAD',        -- Tiếp nhận mới
  'CONSULTING',      -- Đang tư vấn / Gọi điện
  'SITE_SURVEY',     -- Hẹn khảo sát đất
  'QUOTING',         -- Đang thiết kế sơ bộ & báo giá
  'WON',             -- Đã chốt -> Chuyển thành Dự án
  'LOST'             -- Tạm dừng / Không chốt
);

CREATE TABLE customers (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name        TEXT NOT NULL,
  phone            TEXT NOT NULL,
  email            TEXT,
  address          TEXT,             -- Địa chỉ khu đất dự kiến xây
  land_area_m2     NUMERIC(10, 2),   -- Diện tích đất (m2)
  budget_million   NUMERIC(12, 2),   -- Ngân sách dự kiến (triệu VND)
  lead_source      TEXT,             -- Facebook, TikTok, Website, Giới thiệu...
  stage            lead_stage NOT NULL DEFAULT 'NEW_LEAD',
  requirements     TEXT,             -- Yêu cầu chi tiết (số tầng, phong cách, phong thủy...)
  assigned_sale_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TYPE interaction_type AS ENUM ('CALL_OUT', 'CALL_IN', 'MEETING', 'ZALO_NOTE');

CREATE TABLE customer_interactions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id  UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  user_id      UUID REFERENCES users(id) ON DELETE SET NULL,
  type         interaction_type NOT NULL DEFAULT 'CALL_OUT',
  duration_sec INTEGER,              -- Thời lượng cuộc gọi (giây)
  summary      TEXT NOT NULL,        -- Nội dung tư vấn & yêu cầu mới ghi nhận
  next_follow_up TIMESTAMPTZ,        -- Lịch hẹn gọi lại
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. MODULE DỰ ÁN & 9 GIAI ĐOẠN CÔNG TRÌNH
CREATE TYPE project_status AS ENUM ('ACTIVE', 'PAUSED', 'COMPLETED');

CREATE TABLE projects (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            TEXT UNIQUE NOT NULL, -- VD: CT-2026-001
  name            TEXT NOT NULL,        -- VD: Nhà phố 3 tầng - Anh Minh Q.7
  customer_id     UUID REFERENCES customers(id) ON DELETE SET NULL,
  address         TEXT NOT NULL,
  contract_value  NUMERIC(14, 2),       -- Giá trị hợp đồng (VND)
  start_date      DATE,
  expected_end    DATE,
  current_stage_order SMALLINT NOT NULL DEFAULT 1, -- 1..9
  progress_pct    SMALLINT NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  status          project_status NOT NULL DEFAULT 'ACTIVE',
  created_by      UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9 giai đoạn chuẩn:
-- 1: Tư vấn, 2: Khảo sát, 3: Thiết kế 2D-3D, 4: Ký hợp đồng,
-- 5: Xin GPXD, 6: Phần móng, 7: Phần thân, 8: Hoàn thiện, 9: Bàn giao
CREATE TYPE stage_status AS ENUM ('PENDING', 'IN_PROGRESS', 'DONE');

CREATE TABLE project_stages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  stage_order SMALLINT NOT NULL,
  name        TEXT NOT NULL,
  status      stage_status NOT NULL DEFAULT 'PENDING',
  started_at  DATE,
  finished_at DATE,
  UNIQUE (project_id, stage_order)
);

CREATE TABLE project_members (
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_role TEXT NOT NULL, -- 'PM', 'ARCHITECT', 'SITE_ENGINEER', 'FOREMAN'
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (project_id, user_id)
);

-- BẢN VẼ 2D / 3D / HỒ SƠ GPXD
CREATE TYPE drawing_category AS ENUM ('2D', '3D', 'STRUCTURE', 'MEP', 'GPXD', 'CONTRACT');

CREATE TABLE project_drawings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category    drawing_category NOT NULL,
  title       TEXT NOT NULL,
  version     TEXT NOT NULL DEFAULT 'v1',
  file_url    TEXT NOT NULL,
  file_size_kb INTEGER,
  is_latest   BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ĐẦU VIỆC THEO GIAI ĐOẠN
CREATE TYPE task_status AS ENUM ('TODO', 'DOING', 'REVIEW', 'DONE');

CREATE TABLE tasks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  stage_id    UUID REFERENCES project_stages(id) ON DELETE SET NULL,
  title       TEXT NOT NULL,
  description TEXT,
  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  due_date    DATE,
  status      task_status NOT NULL DEFAULT 'TODO',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. MODULE BÁO CÁO ẢNH TIẾN ĐỘ HẰNG NGÀY (ĐỘI THI CÔNG)
CREATE TYPE report_review_status AS ENUM ('SUBMITTED', 'APPROVED', 'ISSUE_FLAGGED');

CREATE TABLE daily_reports (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  stage_id      UUID REFERENCES project_stages(id) ON DELETE SET NULL,
  reporter_id   UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  report_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  weather       TEXT,               -- Nắng / Mưa / Bình thường
  worker_count  SMALLINT DEFAULT 0, -- Số lượng thợ tại công trình
  work_summary  TEXT NOT NULL,      -- Công việc đã thực hiện hôm nay
  issues_note   TEXT,               -- Phát sinh / Vật tư thiếu / Cần kỹ sư xử lý
  review_status report_review_status NOT NULL DEFAULT 'SUBMITTED',
  reviewed_by   UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE daily_report_photos (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id  UUID NOT NULL REFERENCES daily_reports(id) ON DELETE CASCADE,
  image_url  TEXT NOT NULL,
  caption    TEXT,
  taken_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. MODULE NHẮN TIN NỘI BỘ (REALTIME CHAT)
CREATE TYPE channel_type AS ENUM ('PROJECT', 'DEPARTMENT', 'GENERAL', 'DIRECT');

CREATE TABLE chat_channels (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  type        channel_type NOT NULL,
  project_id  UUID UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE chat_channel_members (
  channel_id  UUID NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (channel_id, user_id)
);

CREATE TABLE chat_messages (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id     UUID NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
  sender_id      UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  content        TEXT NOT NULL,
  attachment_url TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. THÔNG BÁO & NHẬT KÝ HỆ THỐNG (Hỗ trợ mở rộng Phase 2)
CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  body       TEXT,
  link_url   TEXT,
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEX TỐI ƯU TRUY VẤN
CREATE INDEX idx_customers_sale ON customers(assigned_sale_id, stage);
CREATE INDEX idx_daily_reports_project_date ON daily_reports(project_id, report_date DESC);
CREATE INDEX idx_chat_messages_channel ON chat_messages(channel_id, created_at DESC);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);
