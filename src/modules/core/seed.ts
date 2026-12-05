import {
  ChatChannel,
  ChatMessage,
  Customer,
  CustomerInteraction,
  DailyReport,
  Project,
  ProjectDrawing,
  ProjectStage,
  ProjectTask,
  STANDARD_PROJECT_STAGES,
  StageStatus,
  UserProfile,
} from "./types";

function makeSitePhotoSvg(title: string, subtitle: string, bg: string, accent: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="800" height="520" fill="url(#g)"/>
    <rect x="48" y="210" width="704" height="240" rx="12" fill="#0f172a" fill-opacity="0.45" stroke="${accent}" stroke-width="3"/>
    <path d="M90 390h620M150 390V260h140v130M330 390V235h160v155M530 390V275h120v115" stroke="${accent}" stroke-width="5" fill="none"/>
    <circle cx="660" cy="110" r="42" fill="${accent}" fill-opacity="0.85"/>
    <text x="48" y="90" fill="#ffffff" font-family="sans-serif" font-size="30" font-weight="700">${title}</text>
    <text x="48" y="132" fill="#cbd5e1" font-family="sans-serif" font-size="20">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function buildInitialStages(activeOrder: number): ProjectStage[] {
  return STANDARD_PROJECT_STAGES.map((name, idx) => {
    const order = idx + 1;
    let status: StageStatus = "PENDING";
    if (order < activeOrder) status = "DONE";
    else if (order === activeOrder) status = "IN_PROGRESS";
    return {
      id: `stage-${order}`,
      order,
      name,
      status,
    };
  });
}

export const INITIAL_USERS: UserProfile[] = [
  {
    id: "u-admin",
    fullName: "Nguyễn Minh Hùng",
    phone: "0909 111 001",
    role: "ADMIN",
    department: "Phòng Quản trị",
    title: "Giám đốc điều hành",
  },
  {
    id: "u-sale",
    fullName: "Trần Thảo Vy",
    phone: "0909 222 002",
    role: "SALES",
    department: "Phòng Marketing & Sale",
    title: "Trưởng nhóm Tư vấn",
  },
  {
    id: "u-eng",
    fullName: "Lê Hoàng Nam",
    phone: "0909 333 003",
    role: "ENGINEER",
    department: "Phòng Thiết kế & Triển khai",
    title: "Kỹ sư trưởng",
  },
  {
    id: "u-site",
    fullName: "Phạm Văn Tuấn",
    phone: "0909 444 004",
    role: "SITE_TEAM",
    department: "Phòng Thi công",
    title: "Đội trưởng công trình",
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: "c-1",
    fullName: "Anh Trần Quốc Bảo",
    phone: "0918 456 789",
    address: "Đường Số 12, P. Tân Quy, Q.7",
    landAreaM2: 85,
    budgetMillion: 2400,
    leadSource: "Facebook Ads",
    stage: "QUOTING",
    requirements: "Nhà phố 1 trệt 2 lầu sân thượng, phong cách hiện đại, cần 4 phòng ngủ và gara ô tô.",
    assignedSaleId: "u-sale",
    createdAt: "2026-11-28T09:00:00Z",
  },
  {
    id: "c-2",
    fullName: "Chị Nguyễn Lan Anh",
    phone: "0937 221 889",
    address: "KDC Bình Hưng, Bình Chánh",
    landAreaM2: 110,
    budgetMillion: 3100,
    leadSource: "Khách cũ giới thiệu",
    stage: "SITE_SURVEY",
    requirements: "Biệt thự mini 2 tầng mái Nhật, ưu tiên giếng trời thoáng và bếp rộng.",
    assignedSaleId: "u-sale",
    createdAt: "2026-12-01T14:20:00Z",
  },
  {
    id: "c-3",
    fullName: "Chú Lê Văn Hòa",
    phone: "0983 119 452",
    address: "Hẻm 45 Lê Văn Việt, TP. Thủ Đức",
    landAreaM2: 64,
    budgetMillion: 1650,
    leadSource: "Website",
    stage: "CONSULTING",
    requirements: "Nhà ống 1 trệt 1 lầu 1 tum cho gia đình 4 người, thi công trọn gói chìa khóa trao tay.",
    assignedSaleId: "u-sale",
    createdAt: "2026-12-03T16:10:00Z",
  },
  {
    id: "c-4",
    fullName: "Anh Đỗ Minh Khôi",
    phone: "0903 778 900",
    address: "KĐT Vạn Phúc, TP. Thủ Đức",
    landAreaM2: 100,
    budgetMillion: 2950,
    leadSource: "TikTok",
    stage: "WON",
    requirements: "Nhà phố 3 tầng + tum, hoàn thiện nội thất gỗ sồi, tiến độ gấp trong 5 tháng.",
    assignedSaleId: "u-sale",
    createdAt: "2026-10-15T10:00:00Z",
    convertedProjectId: "p-1",
  },
];

export const INITIAL_INTERACTIONS: CustomerInteraction[] = [
  {
    id: "int-1",
    customerId: "c-1",
    userId: "u-sale",
    userName: "Trần Thảo Vy",
    type: "CALL_OUT",
    durationSec: 420,
    summary: "Đã gọi tư vấn gói xây thô & trọn gói. Anh Bảo muốn xem thêm mẫu mặt tiền 5m và báo giá chi tiết.",
    nextFollowUp: "2026-12-06",
    createdAt: "2026-12-04T09:30:00Z",
  },
  {
    id: "int-2",
    customerId: "c-2",
    userId: "u-sale",
    userName: "Trần Thảo Vy",
    type: "ZALO_NOTE",
    summary: "Chị Lan Anh gửi sổ hồng qua Zalo. Đã hẹn kỹ sư Nam đi khảo sát đo đạc vào sáng thứ 7.",
    nextFollowUp: "2026-12-07",
    createdAt: "2026-12-04T15:15:00Z",
  },
  {
    id: "int-3",
    customerId: "c-3",
    userId: "u-sale",
    userName: "Trần Thảo Vy",
    type: "CALL_IN",
    durationSec: 310,
    summary: "Chú Hòa hỏi về thủ tục xin GPXD tại Thủ Đức và chi phí ép cọc hẻm 3.5m.",
    nextFollowUp: "2026-12-05",
    createdAt: "2026-12-04T17:00:00Z",
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: "p-1",
    code: "CT-2026-01",
    name: "Nhà phố 3 tầng - Anh Minh Khôi",
    customerId: "c-4",
    customerName: "Anh Đỗ Minh Khôi",
    customerPhone: "0903 778 900",
    address: "KĐT Vạn Phúc, TP. Thủ Đức",
    contractValueMillion: 2950,
    startDate: "2026-10-25",
    expectedEnd: "2027-03-25",
    stages: buildInitialStages(7), // Phần thân
    memberIds: ["u-admin", "u-sale", "u-eng", "u-site"],
    status: "ACTIVE",
  },
  {
    id: "p-2",
    code: "CT-2026-02",
    name: "Biệt thự vườn - Chị Thu Hà",
    customerName: "Chị Phạm Thu Hà",
    customerPhone: "0912 665 344",
    address: "P. Thảo Điền, TP. Thủ Đức",
    contractValueMillion: 4800,
    startDate: "2026-11-10",
    expectedEnd: "2027-05-30",
    stages: buildInitialStages(6), // Phần móng
    memberIds: ["u-admin", "u-eng", "u-site"],
    status: "ACTIVE",
  },
  {
    id: "p-3",
    code: "CT-2026-03",
    name: "Nhà phố tân cổ điển - Anh Huy",
    customerName: "Anh Nguyễn Gia Huy",
    customerPhone: "0977 321 654",
    address: "Q. Gò Vấp, TP.HCM",
    contractValueMillion: 2150,
    startDate: "2026-11-26",
    expectedEnd: "2027-04-20",
    stages: buildInitialStages(3), // Thiết kế 2D-3D
    memberIds: ["u-admin", "u-sale", "u-eng"],
    status: "ACTIVE",
  },
];

export const INITIAL_DRAWINGS: ProjectDrawing[] = [
  {
    id: "d-1",
    projectId: "p-1",
    category: "2D",
    title: "Mặt bằng kiến trúc tầng 1-2-3",
    version: "v2",
    fileName: "MB_KienTruc_AnhKhoi_v2.pdf",
    uploadedBy: "Lê Hoàng Nam",
    createdAt: "2026-11-02",
    isLatest: true,
  },
  {
    id: "d-2",
    projectId: "p-1",
    category: "3D",
    title: "Phối cảnh 3D mặt tiền & nội thất",
    version: "v1",
    fileName: "3D_MatTien_VanPhuc.pdf",
    uploadedBy: "Lê Hoàng Nam",
    createdAt: "2026-11-05",
    isLatest: true,
  },
  {
    id: "d-3",
    projectId: "p-1",
    category: "STRUCTURE",
    title: "Bản vẽ kết cấu dầm sàn tầng 2",
    version: "v2",
    fileName: "KC_DamSan_T2_v2.pdf",
    uploadedBy: "Lê Hoàng Nam",
    createdAt: "2026-11-28",
    isLatest: true,
  },
  {
    id: "d-4",
    projectId: "p-2",
    category: "GPXD",
    title: "Giấy phép xây dựng số 184/GPXD",
    version: "v1",
    fileName: "GPXD_ThaoDien.pdf",
    uploadedBy: "Lê Hoàng Nam",
    createdAt: "2026-11-18",
    isLatest: true,
  },
];

export const INITIAL_TASKS: ProjectTask[] = [
  {
    id: "t-1",
    projectId: "p-1",
    stageOrder: 7,
    title: "Ghép cốp pha & buộc thép sàn tầng 2",
    assigneeId: "u-site",
    dueDate: "2026-12-06",
    status: "DOING",
  },
  {
    id: "t-2",
    projectId: "p-1",
    stageOrder: 7,
    title: "Nghiệm thu thép sàn tầng 2 trước khi đổ bê tông",
    assigneeId: "u-eng",
    dueDate: "2026-12-07",
    status: "TODO",
  },
  {
    id: "t-3",
    projectId: "p-2",
    stageOrder: 6,
    title: "Đổ bê tông lót hố móng & gia công thép đài cọc",
    assigneeId: "u-site",
    dueDate: "2026-12-06",
    status: "DOING",
  },
  {
    id: "t-4",
    projectId: "p-3",
    stageOrder: 3,
    title: "Chốt phương án phối cảnh 3D mặt tiền với anh Huy",
    assigneeId: "u-eng",
    dueDate: "2026-12-08",
    status: "DOING",
  },
];

export const INITIAL_REPORTS: DailyReport[] = [
  {
    id: "r-1",
    projectId: "p-1",
    stageOrder: 7,
    reporterId: "u-site",
    reporterName: "Phạm Văn Tuấn",
    reportDate: "2026-12-05",
    weather: "Nắng ráo",
    workerCount: 11,
    workSummary:
      "Hoàn thành 80% cốt thép sàn tầng 2 và đặt ống chờ điện nước âm sàn khu vực WC.",
    issuesNote: "Cần kỹ sư Nam xuống nghiệm thu thép vào 8h sáng mai trước khi xe bê tông tới.",
    photos: [
      {
        id: "ph-1",
        url: makeSitePhotoSvg(
          "Thi công sàn tầng 2 - CT-2026-01",
          "Đang buộc thép lớp 2 & đi ống chờ MEP",
          "#9a3412",
          "#fb923c"
        ),
        caption: "Mặt bằng thép sàn tầng 2",
      },
      {
        id: "ph-2",
        url: makeSitePhotoSvg(
          "Kiểm tra cây chống cốp pha",
          "Đạt khoảng cách an toàn tiêu chuẩn",
          "#1e3a8a",
          "#60a5fa"
        ),
        caption: "Hệ giáo chống tầng 1",
      },
    ],
    reviewStatus: "SUBMITTED",
    createdAt: "2026-12-05T08:45:00Z",
  },
  {
    id: "r-2",
    projectId: "p-2",
    stageOrder: 6,
    reporterId: "u-site",
    reporterName: "Phạm Văn Tuấn",
    reportDate: "2026-12-04",
    weather: "Âm u",
    workerCount: 8,
    workSummary:
      "Đào hoàn tất hố móng trục A-C, đổ xong bê tông lót M100 toàn bộ đài móng.",
    photos: [
      {
        id: "ph-3",
        url: makeSitePhotoSvg(
          "Đổ bê tông lót móng - CT-2026-02",
          "Hố móng khô ráo, đã căng dây tim trục",
          "#065f46",
          "#34d399"
        ),
        caption: "Hố móng sau khi đổ bê tông lót",
      },
    ],
    reviewStatus: "APPROVED",
    reviewedBy: "Lê Hoàng Nam",
    createdAt: "2026-12-04T17:10:00Z",
  },
];

export const INITIAL_CHANNELS: ChatChannel[] = [
  { id: "ch-general", name: "Thông báo toàn công ty", type: "GENERAL" },
  { id: "ch-p1", name: "CT-2026-01 · Nhà phố Anh Khôi", type: "PROJECT", projectId: "p-1" },
  { id: "ch-p2", name: "CT-2026-02 · Biệt thự Chị Hà", type: "PROJECT", projectId: "p-2" },
  { id: "ch-p3", name: "CT-2026-03 · Nhà phố Anh Huy", type: "PROJECT", projectId: "p-3" },
  { id: "ch-tech", name: "Phòng Thiết kế & Kỹ thuật", type: "DEPARTMENT" },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m-1",
    channelId: "ch-general",
    senderId: "u-admin",
    senderName: "Nguyễn Minh Hùng",
    senderRole: "ADMIN",
    content:
      "Anh em lưu ý: từ tuần này tất cả ảnh báo cáo cuối ngày gửi thẳng lên mục Báo cáo công trường trong app để công ty lưu hồ sơ nghiệm thu luôn nhé.",
    createdAt: "2026-12-04T08:15:00Z",
  },
  {
    id: "m-2",
    channelId: "ch-p1",
    senderId: "u-site",
    senderName: "Phạm Văn Tuấn",
    senderRole: "SITE_TEAM",
    content:
      "@Lê Hoàng Nam Sáng mai 8h kỹ sư qua công trình Vạn Phúc nghiệm thu thép sàn tầng 2 giúp đội thi công nhé, 10h xe bơm bê tông vào.",
    createdAt: "2026-12-05T08:50:00Z",
  },
  {
    id: "m-3",
    channelId: "ch-p1",
    senderId: "u-eng",
    senderName: "Lê Hoàng Nam",
    senderRole: "ENGINEER",
    content:
      "Ok anh Tuấn, đã nhận thông tin. Sáng mai 7h45 mình có mặt đo thép phi 10 và kiểm tra bản vẽ MEP bản v2.",
    createdAt: "2026-12-05T09:05:00Z",
  },
  {
    id: "m-4",
    channelId: "ch-p3",
    senderId: "u-sale",
    senderName: "Trần Thảo Vy",
    senderRole: "SALES",
    content:
      "Anh Huy mới nhắn muốn đổi tông màu mặt tiền sang xám ghi kết hợp lam gỗ nhựa, @Lê Hoàng Nam cập nhật giúp bản 3D v2 nhé.",
    createdAt: "2026-12-05T09:30:00Z",
  },
];
