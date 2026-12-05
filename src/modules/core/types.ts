export type UserRole = "ADMIN" | "SALES" | "ENGINEER" | "SITE_TEAM";

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  role: UserRole;
  department: string;
  title: string;
}

export type LeadStage =
  | "NEW_LEAD"
  | "CONSULTING"
  | "SITE_SURVEY"
  | "QUOTING"
  | "WON"
  | "LOST";

export type InteractionType = "CALL_OUT" | "CALL_IN" | "MEETING" | "ZALO_NOTE";

export interface CustomerInteraction {
  id: string;
  customerId: string;
  userId: string;
  userName: string;
  type: InteractionType;
  durationSec?: number;
  summary: string;
  nextFollowUp?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  landAreaM2: number;
  budgetMillion: number;
  leadSource: string;
  stage: LeadStage;
  requirements: string;
  assignedSaleId: string;
  createdAt: string;
  convertedProjectId?: string;
}

export const STANDARD_PROJECT_STAGES = [
  "Tư vấn",
  "Khảo sát",
  "Thiết kế 2D-3D",
  "Ký hợp đồng",
  "Xin GPXD",
  "Phần móng",
  "Phần thân",
  "Hoàn thiện",
  "Bàn giao",
] as const;

export type StageStatus = "PENDING" | "IN_PROGRESS" | "DONE";

export interface ProjectStage {
  id: string;
  order: number;
  name: string;
  status: StageStatus;
  updatedAt?: string;
}

export type DrawingCategory =
  | "2D"
  | "3D"
  | "STRUCTURE"
  | "MEP"
  | "GPXD"
  | "CONTRACT"
  | "WORD"
  | "EXCEL"
  | "PDF";

export interface ProjectDrawing {
  id: string;
  projectId: string;
  category: DrawingCategory;
  title: string;
  version: string;
  fileName: string;
  fileSizeKb?: number;
  fileMimeType?: string;
  fileDataUrl?: string;
  uploadedBy: string;
  createdAt: string;
  isLatest: boolean;
}

export type TaskStatus = "TODO" | "DOING" | "DONE";

export interface ProjectTask {
  id: string;
  projectId: string;
  stageOrder: number;
  title: string;
  assigneeId: string;
  dueDate: string;
  status: TaskStatus;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  address: string;
  contractValueMillion: number;
  startDate: string;
  expectedEnd: string;
  stages: ProjectStage[];
  memberIds: string[];
  status: "ACTIVE" | "PAUSED" | "COMPLETED";
}

export type ReportReviewStatus = "SUBMITTED" | "APPROVED" | "ISSUE_FLAGGED";

export interface DailyReport {
  id: string;
  projectId: string;
  stageOrder: number;
  reporterId: string;
  reporterName: string;
  reportDate: string;
  weather: "Nắng ráo" | "Âm u" | "Mưa";
  workerCount: number;
  workSummary: string;
  issuesNote?: string;
  photos: { id: string; url: string; caption?: string }[];
  reviewStatus: ReportReviewStatus;
  reviewedBy?: string;
  createdAt: string;
}

export type ChannelType = "PROJECT" | "DEPARTMENT" | "GENERAL";

export interface ChatChannel {
  id: string;
  name: string;
  type: ChannelType;
  projectId?: string;
}

export interface ChatFileAttachment {
  name: string;
  sizeKb: number;
  mimeType: string;
  dataUrl: string;
}

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  attachmentDataUrl?: string;
  attachmentFile?: ChatFileAttachment;
  createdAt: string;
}

export type AppTab =
  | "dashboard"
  | "crm"
  | "projects"
  | "reports"
  | "chat"
  | "team";

export interface RolePermissions {
  canManageCrm: boolean;
  canManageProjects: boolean; // Thêm mới / xóa công trình (chỉ Quản trị)
  canEditConstruction: boolean; // Sửa 9 giai đoạn, thêm/bớt bản vẽ & đầu việc thi công
  canSubmitSiteReport: boolean; // Gửi báo cáo ảnh tiến độ công trường
  canReviewSiteReport: boolean; // Duyệt / gắn cờ báo cáo công trường
  canManageChat: boolean; // Tạo/xóa kênh chat & xóa đoạn chat (chỉ Quản trị)
  canManageMembers: boolean; // Thêm mới / xóa thành viên (chỉ Quản trị)
  permissionSummary: string;
}

export const ROLE_META: Record<
  UserRole,
  {
    label: string;
    department: string;
    badgeClass: string;
    allowedTabs: AppTab[];
    permissions: RolePermissions;
  }
> = {
  ADMIN: {
    label: "Quản trị",
    department: "Phòng Quản trị",
    badgeClass: "bg-[#060d1a] text-[#fbc02d] border border-[#f5b82e]/40",
    allowedTabs: ["dashboard", "crm", "projects", "reports", "chat", "team"],
    permissions: {
      canManageCrm: true,
      canManageProjects: true,
      canEditConstruction: true,
      canSubmitSiteReport: true,
      canReviewSiteReport: true,
      canManageChat: true,
      canManageMembers: true,
      permissionSummary: "Toàn quyền hệ thống",
    },
  },
  SALES: {
    label: "Marketing & Sale",
    department: "Phòng Marketing & Sale",
    badgeClass: "bg-[#053b64] text-sky-200 border border-sky-400/30",
    allowedTabs: ["dashboard", "crm", "projects", "chat"],
    permissions: {
      canManageCrm: true,
      canManageProjects: false,
      canEditConstruction: false,
      canSubmitSiteReport: false,
      canReviewSiteReport: false,
      canManageChat: false,
      canManageMembers: false,
      permissionSummary: "Quản lý CRM · Chỉ xem công trình",
    },
  },
  ENGINEER: {
    label: "Thiết kế & Kỹ sư",
    department: "Phòng Thiết kế & Triển khai",
    badgeClass: "bg-[#0266b4] text-white border border-sky-300/30",
    allowedTabs: ["dashboard", "projects", "reports", "chat"],
    permissions: {
      canManageCrm: false,
      canManageProjects: false,
      canEditConstruction: true,
      canSubmitSiteReport: false,
      canReviewSiteReport: true,
      canManageChat: false,
      canManageMembers: false,
      permissionSummary: "Thêm/sửa thi công · Duyệt báo cáo",
    },
  },
  SITE_TEAM: {
    label: "Đội thi công",
    department: "Phòng Thi công (Công trường)",
    badgeClass: "bg-[#4d2f04] text-[#fbc02d] border border-[#f5b82e]/40",
    allowedTabs: ["dashboard", "reports", "projects", "chat"],
    permissions: {
      canManageCrm: false,
      canManageProjects: false,
      canEditConstruction: false,
      canSubmitSiteReport: true,
      canReviewSiteReport: false,
      canManageChat: false,
      canManageMembers: false,
      permissionSummary: "Chỉ xem công trình · Báo cáo tiến độ",
    },
  },
};
