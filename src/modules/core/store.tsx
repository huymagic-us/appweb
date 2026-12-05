"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  buildInitialStages,
  INITIAL_CHANNELS,
  INITIAL_CUSTOMERS,
  INITIAL_DRAWINGS,
  INITIAL_INTERACTIONS,
  INITIAL_MESSAGES,
  INITIAL_PROJECTS,
  INITIAL_REPORTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from "./seed";
import {
  ChannelType,
  ChatChannel,
  ChatFileAttachment,
  ChatMessage,
  Customer,
  CustomerInteraction,
  DailyReport,
  DrawingCategory,
  InteractionType,
  LeadStage,
  Project,
  ProjectDrawing,
  ProjectTask,
  ReportReviewStatus,
  ROLE_META,
  RolePermissions,
  StageStatus,
  TaskStatus,
  UserProfile,
  UserRole,
} from "./types";

interface PersistedState {
  currentRole: UserRole;
  users: UserProfile[];
  customers: Customer[];
  interactions: CustomerInteraction[];
  projects: Project[];
  drawings: ProjectDrawing[];
  tasks: ProjectTask[];
  reports: DailyReport[];
  channels: ChatChannel[];
  messages: ChatMessage[];
}

const STORAGE_KEY = "xaydungpro_state_v1";

function getInitialState(): PersistedState {
  return {
    currentRole: "ADMIN",
    users: INITIAL_USERS,
    customers: INITIAL_CUSTOMERS,
    interactions: INITIAL_INTERACTIONS,
    projects: INITIAL_PROJECTS,
    drawings: INITIAL_DRAWINGS,
    tasks: INITIAL_TASKS,
    reports: INITIAL_REPORTS,
    channels: INITIAL_CHANNELS,
    messages: INITIAL_MESSAGES,
  };
}

interface AppStoreContextValue extends PersistedState {
  currentUser: UserProfile;
  permissions: RolePermissions;
  toastMessage: string | null;
  dismissToast: () => void;
  hydrated: boolean;
  setRole: (role: UserRole) => void;
  addUser: (input: {
    fullName: string;
    phone: string;
    role: UserRole;
    title: string;
  }) => void;
  deleteUser: (userId: string) => void;
  addCustomer: (input: {
    fullName: string;
    phone: string;
    address: string;
    landAreaM2: number;
    budgetMillion: number;
    leadSource: string;
    requirements: string;
  }) => void;
  updateCustomerStage: (customerId: string, stage: LeadStage) => void;
  addInteraction: (input: {
    customerId: string;
    type: InteractionType;
    summary: string;
    nextFollowUp?: string;
  }) => void;
  convertCustomerToProject: (customerId: string) => string | null;
  addProject: (input: {
    name: string;
    customerName: string;
    customerPhone: string;
    address: string;
    contractValueMillion: number;
    initialStageOrder: number;
  }) => string | null;
  deleteProject: (projectId: string) => void;
  updateProjectStageStatus: (
    projectId: string,
    stageOrder: number,
    status: StageStatus
  ) => void;
  addProjectDrawing: (input: {
    projectId: string;
    category: DrawingCategory;
    title: string;
    version: string;
    fileName: string;
    fileSizeKb?: number;
    fileMimeType?: string;
    fileDataUrl?: string;
  }) => void;
  deleteProjectDrawing: (drawingId: string) => void;
  addProjectTask: (input: {
    projectId: string;
    stageOrder: number;
    title: string;
    assigneeId: string;
    dueDate?: string;
  }) => void;
  deleteProjectTask: (taskId: string) => void;
  cycleTaskStatus: (taskId: string) => void;
  addDailyReport: (input: {
    projectId: string;
    stageOrder: number;
    weather: "Nắng ráo" | "Âm u" | "Mưa";
    workerCount: number;
    workSummary: string;
    issuesNote?: string;
    photos: { id: string; url: string; caption?: string }[];
  }) => void;
  reviewDailyReport: (reportId: string, status: ReportReviewStatus) => void;
  createChatChannel: (input: { name: string; type: ChannelType }) => string | null;
  deleteChatChannel: (channelId: string) => void;
  deleteChatMessage: (messageId: string) => void;
  sendChatMessage: (input: {
    channelId: string;
    content: string;
    attachmentDataUrl?: string;
    attachmentFile?: ChatFileAttachment;
  }) => void;
  resetDemoData: () => void;
}

const SERVER_SNAPSHOT: PersistedState = getInitialState();
let cachedState: PersistedState | null = null;
const listeners = new Set<() => void>();

function readSnapshot(): PersistedState {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  if (cachedState) return cachedState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      cachedState = {
        ...SERVER_SNAPSHOT,
        ...parsed,
        users:
          parsed.users && parsed.users.length > 0
            ? parsed.users
            : INITIAL_USERS,
      };
      return cachedState;
    }
  } catch {
    // Bỏ qua lỗi đọc localStorage nếu trình duyệt chặn
  }
  cachedState = SERVER_SNAPSHOT;
  return cachedState;
}

function subscribeStore(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function updateStore(updater: (prev: PersistedState) => PersistedState) {
  const next = updater(readSnapshot());
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Bỏ qua nếu vượt hạn mức localStorage khi lưu file lớn
    }
  }
  listeners.forEach((l) => l());
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeStore,
    readSnapshot,
    () => SERVER_SNAPSHOT
  );
  const hydrated = true;
  const setState = updateStore;
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  const currentUser = useMemo(() => {
    return (
      state.users.find((u) => u.role === state.currentRole) ??
      state.users[0] ??
      INITIAL_USERS[0]
    );
  }, [state.currentRole, state.users]);

  const permissions = ROLE_META[currentUser.role].permissions;

  const setRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, currentRole: role }));
  };

  // --- QUẢN LÝ THÀNH VIÊN (CHỈ QUẢN TRỊ) ---
  const addUser: AppStoreContextValue["addUser"] = (input) => {
    if (!permissions.canManageMembers) return;
    const newUser: UserProfile = {
      id: `u-${Date.now()}`,
      fullName: input.fullName,
      phone: input.phone,
      role: input.role,
      department: ROLE_META[input.role].department,
      title: input.title,
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
    }));
    notify(`Đã thêm thành viên ${input.fullName}`);
  };

  const deleteUser: AppStoreContextValue["deleteUser"] = (userId) => {
    if (!permissions.canManageMembers) return;
    if (userId === currentUser.id) {
      notify("Không thể xóa tài khoản đang đăng nhập");
      return;
    }
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    if (
      target.role === "ADMIN" &&
      state.users.filter((u) => u.role === "ADMIN").length <= 1
    ) {
      notify("Hệ thống cần giữ lại ít nhất 1 Quản trị viên");
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
    }));
    notify(`Đã xóa thành viên ${target.fullName}`);
  };

  // --- CRM ---
  const addCustomer: AppStoreContextValue["addCustomer"] = (input) => {
    if (!permissions.canManageCrm) return;
    const newCustomer: Customer = {
      id: `c-${Date.now()}`,
      fullName: input.fullName,
      phone: input.phone,
      address: input.address,
      landAreaM2: input.landAreaM2,
      budgetMillion: input.budgetMillion,
      leadSource: input.leadSource,
      stage: "NEW_LEAD",
      requirements: input.requirements,
      assignedSaleId: currentUser.id,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      customers: [newCustomer, ...prev.customers],
    }));
    notify(`Đã thêm hồ sơ khách hàng ${input.fullName}`);
  };

  const updateCustomerStage: AppStoreContextValue["updateCustomerStage"] = (
    customerId,
    stage
  ) => {
    if (!permissions.canManageCrm) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, stage } : c
      ),
    }));
  };

  const addInteraction: AppStoreContextValue["addInteraction"] = (input) => {
    if (!permissions.canManageCrm) return;
    const item: CustomerInteraction = {
      id: `int-${Date.now()}`,
      customerId: input.customerId,
      userId: currentUser.id,
      userName: currentUser.fullName,
      type: input.type,
      summary: input.summary,
      nextFollowUp: input.nextFollowUp,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      interactions: [item, ...prev.interactions],
    }));
    notify("Đã lưu nhật ký cuộc gọi & tư vấn");
  };

  const convertCustomerToProject: AppStoreContextValue["convertCustomerToProject"] =
    (customerId) => {
      if (!permissions.canManageCrm) return null;
      const customer = state.customers.find((c) => c.id === customerId);
      if (!customer) return null;
      if (customer.convertedProjectId) return customer.convertedProjectId;

      const projectId = `p-${Date.now()}`;
      const nextNum = state.projects.length + 1;
      const code = `CT-2026-${String(nextNum).padStart(2, "0")}`;
      const newProject: Project = {
        id: projectId,
        code,
        name: `Công trình - ${customer.fullName}`,
        customerId: customer.id,
        customerName: customer.fullName,
        customerPhone: customer.phone,
        address: customer.address,
        contractValueMillion: customer.budgetMillion,
        startDate: new Date().toISOString().slice(0, 10),
        expectedEnd: "2027-06-30",
        stages: buildInitialStages(3),
        memberIds: state.users.map((u) => u.id),
        status: "ACTIVE",
      };

      const newChannel: ChatChannel = {
        id: `ch-${projectId}`,
        name: `${code} · ${customer.fullName}`,
        type: "PROJECT",
        projectId,
      };

      const welcomeMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        channelId: newChannel.id,
        senderId: currentUser.id,
        senderName: currentUser.fullName,
        senderRole: currentUser.role,
        content: `Đã khởi tạo công trình từ hồ sơ khách ${customer.fullName}. Yêu cầu: ${customer.requirements}`,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId
            ? { ...c, stage: "WON", convertedProjectId: projectId }
            : c
        ),
        projects: [newProject, ...prev.projects],
        channels: [...prev.channels, newChannel],
        messages: [...prev.messages, welcomeMsg],
      }));
      notify(`Đã tạo công trình ${code} kèm nhóm chat riêng`);

      return projectId;
    };

  // --- THÊM MỚI / XÓA CÔNG TRÌNH (CHỈ QUẢN TRỊ) ---
  const addProject: AppStoreContextValue["addProject"] = (input) => {
    if (!permissions.canManageProjects) return null;
    const projectId = `p-${Date.now()}`;
    const nextNum = state.projects.length + 1;
    const code = `CT-2026-${String(nextNum).padStart(2, "0")}`;
    const newProject: Project = {
      id: projectId,
      code,
      name: input.name,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      address: input.address,
      contractValueMillion: input.contractValueMillion,
      startDate: new Date().toISOString().slice(0, 10),
      expectedEnd: "2027-06-30",
      stages: buildInitialStages(input.initialStageOrder),
      memberIds: state.users.map((u) => u.id),
      status: "ACTIVE",
    };

    const newChannel: ChatChannel = {
      id: `ch-${projectId}`,
      name: `${code} · ${input.name}`,
      type: "PROJECT",
      projectId,
    };

    const welcomeMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      channelId: newChannel.id,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderRole: currentUser.role,
      content: `Quản trị viên đã khởi tạo công trình ${code} (${input.name}).`,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
      channels: [...prev.channels, newChannel],
      messages: [...prev.messages, welcomeMsg],
    }));
    notify(`Đã thêm mới công trình ${code}`);
    return projectId;
  };

  const deleteProject: AppStoreContextValue["deleteProject"] = (projectId) => {
    if (!permissions.canManageProjects) return;
    const target = state.projects.find((p) => p.id === projectId);
    if (!target) return;
    const removedChannelIds = new Set(
      state.channels.filter((c) => c.projectId === projectId).map((c) => c.id)
    );
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
      drawings: prev.drawings.filter((d) => d.projectId !== projectId),
      tasks: prev.tasks.filter((t) => t.projectId !== projectId),
      reports: prev.reports.filter((r) => r.projectId !== projectId),
      channels: prev.channels.filter((c) => c.projectId !== projectId),
      messages: prev.messages.filter((m) => !removedChannelIds.has(m.channelId)),
      customers: prev.customers.map((c) =>
        c.convertedProjectId === projectId
          ? { ...c, convertedProjectId: undefined }
          : c
      ),
    }));
    notify(`Đã xóa công trình ${target.code}`);
  };

  const updateProjectStageStatus: AppStoreContextValue["updateProjectStageStatus"] =
    (projectId, stageOrder, status) => {
      if (!permissions.canEditConstruction) return;
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const updatedStages = p.stages.map((st) =>
            st.order === stageOrder
              ? {
                  ...st,
                  status,
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : st
          );
          const allDone = updatedStages.every((s) => s.status === "DONE");
          return {
            ...p,
            stages: updatedStages,
            status: allDone ? "COMPLETED" : "ACTIVE",
          };
        }),
      }));
      notify(`Đã cập nhật giai đoạn #${stageOrder}`);
    };

  const addProjectDrawing: AppStoreContextValue["addProjectDrawing"] = (
    input
  ) => {
    if (!permissions.canEditConstruction) return;
    const drawing: ProjectDrawing = {
      id: `d-${Date.now()}`,
      projectId: input.projectId,
      category: input.category,
      title: input.title,
      version: input.version,
      fileName: input.fileName,
      fileSizeKb: input.fileSizeKb,
      fileMimeType: input.fileMimeType,
      fileDataUrl: input.fileDataUrl,
      uploadedBy: currentUser.fullName,
      createdAt: new Date().toISOString().slice(0, 10),
      isLatest: true,
    };
    setState((prev) => ({
      ...prev,
      drawings: [
        drawing,
        ...prev.drawings.map((d) =>
          d.projectId === input.projectId && d.category === input.category
            ? { ...d, isLatest: false }
            : d
        ),
      ],
    }));
    notify(`Đã tải lên tài liệu ${input.fileName}`);
  };

  const deleteProjectDrawing: AppStoreContextValue["deleteProjectDrawing"] = (
    drawingId
  ) => {
    if (!permissions.canEditConstruction) return;
    setState((prev) => ({
      ...prev,
      drawings: prev.drawings.filter((d) => d.id !== drawingId),
    }));
    notify("Đã xóa bản vẽ / tài liệu");
  };

  const addProjectTask: AppStoreContextValue["addProjectTask"] = (input) => {
    if (!permissions.canEditConstruction) return;
    const task: ProjectTask = {
      id: `t-${Date.now()}`,
      projectId: input.projectId,
      stageOrder: input.stageOrder,
      title: input.title,
      assigneeId: input.assigneeId,
      dueDate:
        input.dueDate ||
        new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      status: "TODO",
    };
    setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    notify("Đã thêm hạng mục thi công mới");
  };

  const deleteProjectTask: AppStoreContextValue["deleteProjectTask"] = (
    taskId
  ) => {
    if (!permissions.canEditConstruction) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    notify("Đã xóa đầu việc");
  };

  const cycleTaskStatus: AppStoreContextValue["cycleTaskStatus"] = (taskId) => {
    if (!permissions.canEditConstruction) return;
    const nextMap: Record<TaskStatus, TaskStatus> = {
      TODO: "DOING",
      DOING: "DONE",
      DONE: "TODO",
    };
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status: nextMap[t.status] } : t
      ),
    }));
  };

  const addDailyReport: AppStoreContextValue["addDailyReport"] = (input) => {
    if (!permissions.canSubmitSiteReport) return;
    const report: DailyReport = {
      id: `r-${Date.now()}`,
      projectId: input.projectId,
      stageOrder: input.stageOrder,
      reporterId: currentUser.id,
      reporterName: currentUser.fullName,
      reportDate: new Date().toISOString().slice(0, 10),
      weather: input.weather,
      workerCount: input.workerCount,
      workSummary: input.workSummary,
      issuesNote: input.issuesNote,
      photos: input.photos,
      reviewStatus: "SUBMITTED",
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      reports: [report, ...prev.reports],
    }));
    notify("Đã gửi báo cáo tiến độ công trường");
  };

  const reviewDailyReport: AppStoreContextValue["reviewDailyReport"] = (
    reportId,
    status
  ) => {
    if (!permissions.canReviewSiteReport) return;
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId
          ? { ...r, reviewStatus: status, reviewedBy: currentUser.fullName }
          : r
      ),
    }));
    notify(
      status === "APPROVED"
        ? "Đã duyệt báo cáo tiến độ"
        : "Đã đánh dấu báo cáo cần xử lý"
    );
  };

  // --- CHAT: THÊM/XÓA KÊNH & XÓA ĐOẠN CHAT (QUẢN TRỊ) + GỬI FILE ---
  const createChatChannel: AppStoreContextValue["createChatChannel"] = (
    input
  ) => {
    if (!permissions.canManageChat) return null;
    const id = `ch-${Date.now()}`;
    const newChannel: ChatChannel = {
      id,
      name: input.name,
      type: input.type,
    };
    setState((prev) => ({
      ...prev,
      channels: [...prev.channels, newChannel],
    }));
    notify(`Đã tạo kênh chat "${input.name}"`);
    return id;
  };

  const deleteChatChannel: AppStoreContextValue["deleteChatChannel"] = (
    channelId
  ) => {
    if (!permissions.canManageChat) return;
    if (channelId === "ch-general") {
      notify("Không thể xóa kênh Thông báo toàn công ty");
      return;
    }
    const target = state.channels.find((c) => c.id === channelId);
    setState((prev) => ({
      ...prev,
      channels: prev.channels.filter((c) => c.id !== channelId),
      messages: prev.messages.filter((m) => m.channelId !== channelId),
    }));
    notify(`Đã xóa nhóm chat ${target?.name ?? ""}`);
  };

  const deleteChatMessage: AppStoreContextValue["deleteChatMessage"] = (
    messageId
  ) => {
    if (!permissions.canManageChat) return;
    setState((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== messageId),
    }));
    notify("Đã xóa đoạn chat");
  };

  const sendChatMessage: AppStoreContextValue["sendChatMessage"] = (input) => {
    const msg: ChatMessage = {
      id: `m-${Date.now()}`,
      channelId: input.channelId,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderRole: currentUser.role,
      content: input.content,
      attachmentDataUrl: input.attachmentDataUrl,
      attachmentFile: input.attachmentFile,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, msg],
    }));
  };

  const resetDemoData = () => {
    const fresh = getInitialState();
    setState(() => fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    notify("Đã khôi phục dữ liệu mẫu ban đầu");
  };

  return (
    <AppStoreContext.Provider
      value={{
        ...state,
        currentUser,
        permissions,
        toastMessage,
        dismissToast,
        hydrated,
        setRole,
        addUser,
        deleteUser,
        addCustomer,
        updateCustomerStage,
        addInteraction,
        convertCustomerToProject,
        addProject,
        deleteProject,
        updateProjectStageStatus,
        addProjectDrawing,
        deleteProjectDrawing,
        addProjectTask,
        deleteProjectTask,
        cycleTaskStatus,
        addDailyReport,
        reviewDailyReport,
        createChatChannel,
        deleteChatChannel,
        deleteChatMessage,
        sendChatMessage,
        resetDemoData,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used inside AppStoreProvider");
  }
  return ctx;
}
