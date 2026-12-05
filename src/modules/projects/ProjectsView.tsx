"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@animate-ui/react/primitives/buttons/button";
import { Effects } from "@animate-ui/react/primitives/effects/effect";
import {
  Tabs,
  TabsContent,
  TabsContents,
  TabsHighlight,
  TabsHighlightItem,
  TabsList,
  TabsTrigger,
} from "@animate-ui/react/primitives/tabs";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Camera,
  CheckCircle2,
  Circle,
  ClipboardList,
  Clock,
  CloudSun,
  Download,
  Eye,
  FileText,
  FolderPlus,
  Layers,
  Lock,
  MapPin,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import {
  ACCEPTED_DOCUMENT_TYPES,
  detectFileKindLabel,
  readFileAsDataUrl,
  triggerFileDownload,
} from "../core/fileUtils";
import {
  blur,
  scale,
  spring,
  transition,
  useShouldReduceMotion,
  useTempoTransition,
} from "../core/motion";
import { useAppStore } from "../core/store";
import {
  DrawingCategory,
  Project,
  STANDARD_PROJECT_STAGES,
  StageStatus,
} from "../core/types";

interface ProjectsViewProps {
  initialProjectId?: string;
}

type ProjectSubTab = "photos" | "stages" | "drawings" | "tasks";

const DRAWING_BADGE: Record<DrawingCategory, string> = {
  "2D": "bg-[#071121] text-sky-200",
  "3D": "bg-[#0266b4] text-white",
  STRUCTURE: "bg-slate-200 text-slate-900",
  MEP: "bg-amber-100 text-amber-900",
  GPXD: "bg-emerald-100 text-emerald-900",
  CONTRACT: "bg-rose-100 text-rose-900",
  WORD: "bg-blue-100 text-blue-900",
  EXCEL: "bg-emerald-100 text-emerald-900",
  PDF: "bg-rose-100 text-rose-900",
};

function makeProjectFallbackCover(code: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#053b64"/>
        <stop offset="100%" stop-color="#071121"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#bg)"/>
    <path d="M140 420V190l150-90 150 90v230" fill="none" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="5"/>
    <path d="M440 420V240l110-65 110 65v180" fill="none" stroke="#fbc02d" stroke-opacity="0.55" stroke-width="5"/>
    <path d="M80 420h640" stroke="#38bdf8" stroke-opacity="0.4" stroke-width="4"/>
    <text x="54" y="88" fill="#fbc02d" font-family="sans-serif" font-size="28" font-weight="700">${code}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function ProjectsView({ initialProjectId }: ProjectsViewProps) {
  const {
    currentUser,
    permissions,
    projects,
    drawings,
    tasks,
    reports,
    users,
    addProject,
    deleteProject,
    updateProjectStageStatus,
    addProjectDrawing,
    deleteProjectDrawing,
    addProjectTask,
    deleteProjectTask,
    cycleTaskStatus,
  } = useAppStore();

  const [selectedId, setSelectedId] = useState<string | null>(
    initialProjectId ?? null
  );
  const [subTab, setSubTab] = useState<ProjectSubTab>("photos");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const [showCreateProject, setShowCreateProject] = useState(false);
  const [projName, setProjName] = useState("");
  const [projClient, setProjClient] = useState("");
  const [projPhone, setProjPhone] = useState("");
  const [projAddress, setProjAddress] = useState("");
  const [projBudget, setProjBudget] = useState("2500");
  const [projStartStage, setProjStartStage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [drawingTitle, setDrawingTitle] = useState("");
  const [drawingCat, setDrawingCat] = useState<DrawingCategory>("PDF");
  const [drawingVersion, setDrawingVersion] = useState("v1");
  const [pickedFile, setPickedFile] = useState<{
    name: string;
    sizeKb: number;
    mimeType: string;
    dataUrl: string;
  } | null>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskStageOrder, setTaskStageOrder] = useState(3);
  const [taskAssignee, setTaskAssignee] = useState("u-site");

  const reduceMotion = useShouldReduceMotion();
  const pressSpring = useTempoTransition(spring.press);
  const highlightSpring = useTempoTransition(spring.highlight);
  const disclosureTween = useTempoTransition(transition.disclosure);
  const dismissTween = useTempoTransition(transition.dismiss);
  const overlayTween = useTempoTransition(transition.overlay);
  const dialogSpring = useTempoTransition(spring.dialog);
  const dialogFade = useTempoTransition(transition.dialogFade);

  const canManageProjects = permissions.canManageProjects;
  const canEditConstruction = permissions.canEditConstruction;
  const project = selectedId
    ? projects.find((p) => p.id === selectedId) ?? null
    : null;

  const getProjectCoverUrl = (p: Project) => {
    const projectReports = reports.filter((r) => r.projectId === p.id);
    const firstPhoto = projectReports.flatMap((r) => r.photos)[0]?.url;
    return firstPhoto ?? makeProjectFallbackCover(p.code);
  };

  const getProjectProgress = (p: Project) => {
    const done = p.stages.filter((s) => s.status === "DONE").length;
    const doing = p.stages.some((s) => s.status === "IN_PROGRESS") ? 0.5 : 0;
    const pct = Math.min(100, Math.round(((done + doing) / 9) * 100));
    const activeStage =
      p.stages.find((s) => s.status === "IN_PROGRESS") ??
      p.stages[Math.min(8, done)] ??
      p.stages[0];
    return { done, pct, activeStage };
  };

  const cycleStageStatus = (current: StageStatus): StageStatus => {
    if (current === "PENDING") return "IN_PROGRESS";
    if (current === "IN_PROGRESS") return "DONE";
    return "PENDING";
  };

  const handleOpenProject = (projectId: string) => {
    setSelectedId(projectId);
    setConfirmDeleteId(null);
    setSubTab("photos");
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageProjects || !projName.trim()) return;
    const createdId = addProject({
      name: projName.trim(),
      customerName: projClient.trim() || "Chủ đầu tư",
      customerPhone: projPhone.trim() || "Chưa cập nhật",
      address: projAddress.trim() || "Chưa cập nhật địa chỉ",
      contractValueMillion: Number(projBudget) || 0,
      initialStageOrder: projStartStage,
    });
    setProjName("");
    setProjClient("");
    setProjPhone("");
    setProjAddress("");
    setShowCreateProject(false);
    if (createdId) handleOpenProject(createdId);
  };

  const handlePickDocumentFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const parsed = await readFileAsDataUrl(file);
    setPickedFile(parsed);
    if (!drawingTitle.trim()) {
      setDrawingTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".doc") || lower.endsWith(".docx")) setDrawingCat("WORD");
    else if (lower.endsWith(".xls") || lower.endsWith(".xlsx"))
      setDrawingCat("EXCEL");
    else if (lower.endsWith(".pdf")) setDrawingCat("PDF");
    if (docInputRef.current) docInputRef.current.value = "";
  };

  // ===========================================================================
  // MÀN HÌNH 1: LƯỚI CÔNG TRÌNH DẠNG Ô KÈM HÌNH MÔ TẢ MỜ
  // ===========================================================================
  if (!project) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-tech text-2xl font-bold text-[#053b64]">
              Danh sách Công trình ({projects.length})
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Chọn vào một ô công trình để xem ảnh tiến độ mới nhất, 9 bước thi công và tải/gửi hồ sơ Word, Excel, PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!canEditConstruction && (
              <div className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#b45309]" aria-hidden={true} />
                <span>
                  <strong>{currentUser.department}:</strong> Chỉ được quyền xem công trình.
                </span>
              </div>
            )}
            {canManageProjects && (
              <Button
                type="button"
                hoverScale={1}
                tapScale={scale.press}
                onClick={() => setShowCreateProject((v) => !v)}
                className="focus-ring inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#0266b4] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#05528f]"
              >
                <Building2 className="h-4 w-4" aria-hidden={true} />
                {showCreateProject ? "Đóng biểu mẫu" : "Thêm công trình mới"}
              </Button>
            )}
          </div>
        </div>

        {/* Form tạo công trình mới (Admin) */}
        <AnimatePresence>
          {showCreateProject && canManageProjects && (
            <motion.form
              initial={{
                opacity: 0,
                height: 0,
                filter: blur.disclosure,
              }}
              animate={{
                opacity: 1,
                height: "auto",
                filter: "blur(0px)",
                transition: disclosureTween,
              }}
              exit={{
                opacity: 0,
                height: 0,
                filter: blur.disclosure,
                transition: dismissTween,
              }}
              onSubmit={handleCreateProject}
              className="swiss-card grid grid-cols-1 gap-3.5 overflow-hidden rounded-2xl border-[#0266b4]/30 bg-sky-50/40 p-5 md:grid-cols-3"
            >
              <div>
                <label
                  htmlFor="new-proj-name"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Tên công trình *
                </label>
                <input
                  id="new-proj-name"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  placeholder="VD: Nhà phố 4 tầng - Anh Nam"
                  className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="new-proj-client"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Tên chủ đầu tư
                </label>
                <input
                  id="new-proj-client"
                  value={projClient}
                  onChange={(e) => setProjClient(e.target.value)}
                  placeholder="VD: Anh Nguyễn Văn Nam"
                  className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="new-proj-phone"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Số điện thoại chủ đầu tư
                </label>
                <input
                  id="new-proj-phone"
                  value={projPhone}
                  onChange={(e) => setProjPhone(e.target.value)}
                  placeholder="0909..."
                  className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="new-proj-addr"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Địa chỉ xây dựng
                </label>
                <input
                  id="new-proj-addr"
                  value={projAddress}
                  onChange={(e) => setProjAddress(e.target.value)}
                  placeholder="Quận / Phường / Đường..."
                  className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="new-proj-budget"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Giá trị hợp đồng (triệu VNĐ)
                </label>
                <input
                  id="new-proj-budget"
                  type="number"
                  value={projBudget}
                  onChange={(e) => setProjBudget(e.target.value)}
                  className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="new-proj-stage"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Giai đoạn bắt đầu
                </label>
                <select
                  id="new-proj-stage"
                  value={projStartStage}
                  onChange={(e) => setProjStartStage(Number(e.target.value))}
                  className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                >
                  {STANDARD_PROJECT_STAGES.map((name, idx) => (
                    <option key={name} value={idx + 1}>
                      B{idx + 1}: {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end md:col-span-3">
                <Button
                  type="submit"
                  hoverScale={1}
                  tapScale={scale.press}
                  className="focus-ring min-h-[44px] cursor-pointer rounded-xl bg-[#fbc02d] px-5 py-2.5 text-sm font-bold text-[#071121] transition-colors hover:bg-[#e5a823]"
                >
                  Khởi tạo công trình
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Grid thẻ công trình dùng Animate UI Effects */}
        <Effects
          holdDelay={50}
          slide={{ direction: "up", offset: 14 }}
          fade={{ initialOpacity: 0, opacity: 1 }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {projects.map((p) => {
            const coverUrl = getProjectCoverUrl(p);
            const { pct, activeStage } = getProjectProgress(p);
            const photoCount = reports
              .filter((r) => r.projectId === p.id)
              .reduce((acc, r) => acc + r.photos.length, 0);

            return (
              <motion.div
                key={p.id}
                whileTap={{ transform: `scale(${scale.choice})` }}
                transition={pressSpring}
                className="group relative flex h-64 flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-[#071121] p-5 text-left text-white shadow-md transition-shadow hover:shadow-xl"
              >
                <img
                  src={coverUrl}
                  alt={p.name}
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-55 blur-[3px] transition-[transform,opacity,filter] duration-500 group-hover:scale-105 group-hover:opacity-65 group-hover:blur-[1.5px]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050d1a] via-[#071121]/75 to-[#071121]/45" />

                <button
                  type="button"
                  onClick={() => handleOpenProject(p.id)}
                  aria-label={`Mở công trình ${p.name}`}
                  className="focus-ring absolute inset-0 z-10 cursor-pointer rounded-3xl"
                />

                <div className="pointer-events-none relative z-20 flex items-center justify-between gap-2">
                  <span className="rounded-lg border border-[#fbc02d]/40 bg-[#071121]/85 px-2.5 py-1 font-mono text-[11px] font-bold text-[#fbc02d] backdrop-blur-md">
                    {p.code}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sky-100 backdrop-blur-md">
                      <Camera
                        className="h-3 w-3 text-[#fbc02d]"
                        aria-hidden={true}
                      />
                      {photoCount} ảnh
                    </span>
                    {canManageProjects && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirmDeleteId === p.id) {
                            deleteProject(p.id);
                            setConfirmDeleteId(null);
                          } else {
                            setConfirmDeleteId(p.id);
                          }
                        }}
                        aria-label={`Xóa công trình ${p.code}`}
                        className="focus-ring pointer-events-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rose-400/40 bg-rose-950/85 text-rose-200 transition-colors hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
                      </button>
                    )}
                  </div>
                </div>

                {confirmDeleteId === p.id && canManageProjects && (
                  <div className="pointer-events-auto relative z-30 flex items-center justify-between rounded-xl border border-rose-400/50 bg-rose-950/95 px-3 py-2 text-xs">
                    <span className="font-semibold text-rose-100">
                      Xóa {p.code}?
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(null);
                        }}
                        className="cursor-pointer rounded-lg bg-white/15 px-2.5 py-1 text-[11px]"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(p.id);
                          setConfirmDeleteId(null);
                        }}
                        className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        Xác nhận
                      </button>
                    </div>
                  </div>
                )}

                <div className="pointer-events-none relative z-20 space-y-2.5">
                  <div>
                    <span className="inline-block rounded-full bg-[#0266b4]/90 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Bước {String(activeStage.order).padStart(2, "0")} ·{" "}
                      {activeStage.name}
                    </span>
                    <h2 className="font-tech mt-1.5 line-clamp-2 text-lg font-bold leading-snug text-white">
                      {p.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-200">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-[#fbc02d]"
                        aria-hidden={true}
                      />
                      {p.address}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200">
                        HĐ: {(p.contractValueMillion / 1000).toFixed(2)} tỷ
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-[#fbc02d]">
                        {pct}%
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0ea5e9] to-[#fbc02d]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </Effects>
      </div>
    );
  }

  // ===========================================================================
  // MÀN HÌNH 2: CHI TIẾT CÔNG TRÌNH (ẢNH TIẾN ĐỘ ĐẦU TIÊN + ANIMATE UI TABS)
  // ===========================================================================
  const projectDrawings = drawings.filter((d) => d.projectId === project.id);
  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const projectReports = reports.filter((r) => r.projectId === project.id);
  const { done: doneCount, pct: progressPct } = getProjectProgress(project);
  const allProjectPhotos = projectReports.flatMap((r) =>
    r.photos.map((ph) => ({
      ...ph,
      reportDate: r.reportDate,
      reporterName: r.reporterName,
      stageName: STANDARD_PROJECT_STAGES[r.stageOrder - 1] ?? "Thi công",
      workSummary: r.workSummary,
      weather: r.weather,
      workerCount: r.workerCount,
    }))
  );

  const handleAddDrawing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditConstruction || (!drawingTitle.trim() && !pickedFile)) return;
    const fallbackName = `${drawingCat}_${project.code}_${drawingVersion}.${
      drawingCat === "WORD"
        ? "docx"
        : drawingCat === "EXCEL"
          ? "xlsx"
          : "pdf"
    }`;
    addProjectDrawing({
      projectId: project.id,
      category: drawingCat,
      title: drawingTitle.trim() || pickedFile?.name || "Tài liệu dự án",
      version: drawingVersion.trim() || "v1",
      fileName: pickedFile?.name || fallbackName,
      fileSizeKb: pickedFile?.sizeKb,
      fileMimeType: pickedFile?.mimeType,
      fileDataUrl: pickedFile?.dataUrl,
    });
    setDrawingTitle("");
    setPickedFile(null);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditConstruction || !taskTitle.trim()) return;
    addProjectTask({
      projectId: project.id,
      stageOrder: taskStageOrder,
      title: taskTitle.trim(),
      assigneeId: taskAssignee,
    });
    setTaskTitle("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          hoverScale={1}
          tapScale={scale.press}
          onClick={() => setSelectedId(null)}
          className="focus-ring inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#053b64] shadow-2xs transition-colors hover:border-[#0266b4]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden={true} />
          Tất cả công trình
        </Button>

        <div className="flex items-center gap-2">
          {!canEditConstruction && (
            <div className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-medium text-amber-900">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#b45309]" aria-hidden={true} />
              <span>{currentUser.department}: Chỉ được quyền xem</span>
            </div>
          )}

          {canManageProjects &&
            (confirmDeleteId === project.id ? (
              <div className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-1 text-xs">
                <span className="font-semibold text-rose-800">
                  Xóa công trình này?
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="cursor-pointer rounded-full bg-white px-2.5 py-1 font-medium text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteProject(project.id);
                    setConfirmDeleteId(null);
                    setSelectedId(null);
                  }}
                  className="cursor-pointer rounded-full bg-rose-600 px-2.5 py-1 font-bold text-white"
                >
                  Xóa
                </button>
              </div>
            ) : (
              <Button
                type="button"
                hoverScale={1}
                tapScale={scale.press}
                onClick={() => setConfirmDeleteId(project.id)}
                className="focus-ring inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
                Xóa công trình
              </Button>
            ))}
        </div>
      </div>

      {/* Thẻ chi tiết công trình */}
      <div className="swiss-card space-y-5 rounded-3xl p-5 md:p-6">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-[#071121] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#fbc02d]">
                {project.code}
              </span>
              <h1 className="font-tech text-xl font-bold text-[#053b64]">
                {project.name}
              </h1>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600">
              <MapPin className="h-3.5 w-3.5 text-[#0266b4]" aria-hidden={true} />
              {project.address} · Chủ đầu tư:{" "}
              <strong className="text-slate-900">{project.customerName}</strong>{" "}
              ({project.customerPhone})
            </p>
          </div>
          <div className="flex items-center gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                Tiến độ tổng
              </p>
              <p className="font-tech text-xl font-bold tabular-nums text-[#053b64]">
                {progressPct}%
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                Giá trị HĐ
              </p>
              <p className="font-tech text-xl font-bold tabular-nums text-[#0266b4]">
                {(project.contractValueMillion / 1000).toFixed(2)} tỷ
              </p>
            </div>
          </div>
        </div>

        {/* Animate UI Tabs: Ảnh tiến độ (đầu tiên) -> 9 bước -> Bản vẽ & Tài liệu -> Đầu việc */}
        <Tabs
          value={subTab}
          onValueChange={(v) => setSubTab(v as ProjectSubTab)}
          className="space-y-4"
        >
          <TabsHighlight
            transition={highlightSpring}
            className="rounded-xl bg-white shadow-xs ring-1 ring-slate-200/70"
            containerClassName="w-full"
          >
            <TabsList className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl bg-[#ebf0f5] p-1">
              {[
                {
                  id: "photos" as const,
                  label: "Ảnh tiến độ",
                  icon: Camera,
                  count: String(allProjectPhotos.length),
                },
                {
                  id: "stages" as const,
                  label: "Tiến độ 9 bước",
                  icon: Layers,
                  count: `${doneCount}/9`,
                },
                {
                  id: "drawings" as const,
                  label: "Bản vẽ & Tài liệu",
                  icon: FileText,
                  count: String(projectDrawings.length),
                },
                {
                  id: "tasks" as const,
                  label: "Đầu việc thi công",
                  icon: ClipboardList,
                  count: String(projectTasks.length),
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = subTab === tab.id;
                return (
                  <TabsHighlightItem key={tab.id} value={tab.id}>
                    <TabsTrigger
                      value={tab.id}
                      className={`focus-ring relative z-10 flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? "text-[#053b64]"
                          : "text-slate-600 hover:text-[#053b64]"
                      }`}
                    >
                      <Icon
                        aria-hidden={true}
                        className={`h-3.5 w-3.5 ${
                          active ? "text-[#0266b4]" : "text-slate-500"
                        }`}
                      />
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          active
                            ? "bg-sky-50 text-[#0266b4]"
                            : "bg-slate-200/90 text-slate-700"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </TabsTrigger>
                  </TabsHighlightItem>
                );
              })}
            </TabsList>
          </TabsHighlight>

          <TabsContents>
            {/* TAB 1: ẢNH CẬP NHẬT TIẾN ĐỘ */}
            <TabsContent value="photos" className="space-y-4">
              {allProjectPhotos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <Camera
                    className="mx-auto h-8 w-8 text-slate-500"
                    aria-hidden={true}
                  />
                  <p className="mt-2 text-sm font-semibold text-[#053b64]">
                    Chưa có ảnh thi công thực tế ngoài công trường
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Công trình đang ở giai đoạn chuẩn bị / thiết kế. Bạn có thể xem tiến độ 9 bước hoặc tải tài liệu Word, Excel, PDF.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <Button
                      type="button"
                      hoverScale={1}
                      tapScale={scale.press}
                      onClick={() => setSubTab("stages")}
                      className="focus-ring min-h-[40px] cursor-pointer rounded-xl bg-[#0266b4] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Xem 9 bước công trình
                    </Button>
                    <Button
                      type="button"
                      hoverScale={1}
                      tapScale={scale.press}
                      onClick={() => setSubTab("drawings")}
                      className="focus-ring min-h-[40px] cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                      Xem Bản vẽ &amp; Tài liệu
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {allProjectPhotos.map((ph) => (
                    <article
                      key={ph.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 transition-shadow hover:shadow-md"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxUrl(ph.url)}
                        aria-label={`Phóng to ảnh ${ph.caption || ph.stageName}`}
                        className="focus-ring group relative block w-full cursor-pointer overflow-hidden bg-slate-900"
                      >
                        <img
                          src={ph.url}
                          alt={ph.caption || "Ảnh tiến độ"}
                          className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute left-2.5 top-2.5 rounded-lg bg-[#071121]/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#fbc02d] backdrop-blur">
                          {ph.reportDate} · {ph.stageName}
                        </span>
                        <span className="absolute bottom-2.5 right-2.5 rounded-xl bg-black/65 p-1.5 text-white">
                          <ZoomIn className="h-3.5 w-3.5" aria-hidden={true} />
                        </span>
                      </button>
                      <div className="space-y-1.5 p-4 text-xs">
                        <p className="font-semibold text-[#053b64]">
                          {ph.caption || ph.stageName}
                        </p>
                        <p className="line-clamp-2 text-slate-700">
                          {ph.workSummary}
                        </p>
                        <div className="flex items-center justify-between pt-1 text-[11px] font-medium text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <CloudSun
                              className="h-3.5 w-3.5 text-[#d99316]"
                              aria-hidden={true}
                            />
                            {ph.weather}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users
                              className="h-3.5 w-3.5 text-[#0266b4]"
                              aria-hidden={true}
                            />
                            {ph.workerCount} thợ · {ph.reporterName}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* TAB 2: 9 GIAI ĐOẠN */}
            <TabsContent value="stages" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-600">
                  {canEditConstruction
                    ? "Nhấn vào từng giai đoạn để chuyển trạng thái: Chờ → Đang thực hiện → Hoàn thành."
                    : "Chế độ chỉ xem: bạn đang theo dõi tiến độ 9 giai đoạn chuẩn."}
                </p>
                {!canEditConstruction && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                    <Eye className="h-3.5 w-3.5" aria-hidden={true} /> Chỉ xem
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {project.stages.map((st) => {
                  const isDone = st.status === "DONE";
                  const isDoing = st.status === "IN_PROGRESS";
                  const style = isDone
                    ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                    : isDoing
                      ? "border-[#0ea5e9] bg-[#071121] text-white shadow-md"
                      : "border-slate-200 bg-slate-50 text-slate-700";
                  return (
                    <motion.button
                      key={st.id}
                      type="button"
                      whileTap={
                        canEditConstruction
                          ? { transform: `scale(${scale.choice})` }
                          : undefined
                      }
                      transition={pressSpring}
                      disabled={!canEditConstruction}
                      onClick={() =>
                        updateProjectStageStatus(
                          project.id,
                          st.order,
                          cycleStageStatus(st.status)
                        )
                      }
                      className={`focus-ring flex min-h-[64px] items-center justify-between rounded-2xl border p-3.5 text-left transition-colors ${style} ${
                        canEditConstruction
                          ? "cursor-pointer hover:opacity-95"
                          : "cursor-default"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                            isDoing
                              ? "bg-[#fbc02d] text-[#071121]"
                              : isDone
                                ? "bg-emerald-200/80 text-emerald-950"
                                : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {String(st.order).padStart(2, "0")}
                        </span>
                        <div>
                          <p className="text-sm font-semibold">{st.name}</p>
                          <p
                            className={`text-xs ${
                              isDoing ? "text-sky-200" : "text-slate-600"
                            }`}
                          >
                            {isDone
                              ? "Đã hoàn thành"
                              : isDoing
                                ? "Đang thực hiện"
                                : "Chưa tới bước"}
                          </p>
                        </div>
                      </div>
                      {isDone && (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-700"
                          aria-hidden={true}
                        />
                      )}
                      {isDoing && (
                        <Clock
                          className="h-4 w-4 text-[#fbc02d]"
                          aria-hidden={true}
                        />
                      )}
                      {!isDone && !isDoing && (
                        <Circle
                          className="h-4 w-4 text-slate-400"
                          aria-hidden={true}
                        />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </TabsContent>

            {/* TAB 3: BẢN VẼ & TÀI LIỆU WORD, EXCEL, PDF (UP / DOWN) */}
            <TabsContent value="drawings" className="space-y-4">
              {canEditConstruction && (
                <form
                  onSubmit={handleAddDrawing}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      ref={docInputRef}
                      type="file"
                      accept={`${ACCEPTED_DOCUMENT_TYPES},image/*`}
                      onChange={handlePickDocumentFile}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      hoverScale={1}
                      tapScale={scale.press}
                      onClick={() => docInputRef.current?.click()}
                      className="focus-ring inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#0266b4]/40 bg-white px-4 py-2 text-xs font-semibold text-[#0266b4] transition-colors hover:bg-sky-50"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden={true} />
                      {pickedFile
                        ? `Đã chọn: ${pickedFile.name} (${pickedFile.sizeKb} KB)`
                        : "Chọn file Word, Excel, PDF hoặc Ảnh từ máy"}
                    </Button>
                    {pickedFile && (
                      <button
                        type="button"
                        onClick={() => setPickedFile(null)}
                        className="cursor-pointer text-xs font-semibold text-rose-700 hover:underline"
                      >
                        Bỏ chọn
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <label
                        htmlFor="doc-category"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Loại tài liệu
                      </label>
                      <select
                        id="doc-category"
                        value={drawingCat}
                        onChange={(e) =>
                          setDrawingCat(e.target.value as DrawingCategory)
                        }
                        className="focus-ring min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium"
                      >
                        <option value="PDF">PDF</option>
                        <option value="WORD">Word (.doc/.docx)</option>
                        <option value="EXCEL">Excel (.xls/.xlsx)</option>
                        <option value="2D">2D Kiến trúc</option>
                        <option value="3D">3D Phối cảnh</option>
                        <option value="STRUCTURE">Kết cấu</option>
                        <option value="MEP">Điện nước MEP</option>
                        <option value="GPXD">Xin GPXD</option>
                        <option value="CONTRACT">Hợp đồng</option>
                      </select>
                    </div>
                    <div className="sm:col-span-5">
                      <label
                        htmlFor="doc-title"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Tên tài liệu / bản vẽ
                      </label>
                      <input
                        id="doc-title"
                        value={drawingTitle}
                        onChange={(e) => setDrawingTitle(e.target.value)}
                        placeholder="VD: Dự toán phần thô"
                        className="focus-ring min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="doc-version"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Phiên bản
                      </label>
                      <input
                        id="doc-version"
                        value={drawingVersion}
                        onChange={(e) => setDrawingVersion(e.target.value)}
                        placeholder="v1"
                        className="focus-ring min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                      />
                    </div>
                    <div className="flex items-end sm:col-span-2">
                      <Button
                        type="submit"
                        hoverScale={1}
                        tapScale={scale.press}
                        className="focus-ring inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0266b4] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#053b64]"
                      >
                        <FolderPlus className="h-3.5 w-3.5" aria-hidden={true} />
                        Tải lên
                      </Button>
                    </div>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {projectDrawings.map((d) => {
                  const kind = detectFileKindLabel(d.fileName);
                  return (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${DRAWING_BADGE[d.category]}`}
                          >
                            {d.category}
                          </span>
                          {kind.label !== d.category &&
                            kind.label !== "FILE" && (
                              <span
                                className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${kind.badgeClass}`}
                              >
                                {kind.label}
                              </span>
                            )}
                          <span className="font-semibold text-[#0f172a]">
                            {d.title}
                          </span>
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-700">
                            {d.version}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[11px] text-slate-600">
                          {d.fileName}
                          {d.fileSizeKb ? ` (${d.fileSizeKb} KB)` : ""} ·{" "}
                          {d.uploadedBy} ({d.createdAt})
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                          type="button"
                          hoverScale={1}
                          tapScale={scale.press}
                          onClick={() =>
                            triggerFileDownload(
                              d.fileDataUrl,
                              d.fileName,
                              `${d.title} (${d.version}) - Công trình ${project.code}`
                            )
                          }
                          aria-label={`Tải về ${d.fileName}`}
                          className="focus-ring inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0266b4] transition-colors hover:bg-sky-100"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden={true} />
                          Tải về
                        </Button>
                        {canEditConstruction && (
                          <button
                            type="button"
                            onClick={() => deleteProjectDrawing(d.id)}
                            aria-label={`Xóa ${d.title}`}
                            className="focus-ring flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden={true} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {projectDrawings.length === 0 && (
                  <p className="text-xs text-slate-600">
                    Chưa có bản vẽ hay file Word/Excel/PDF nào cho công trình này.
                  </p>
                )}
              </div>
            </TabsContent>

            {/* TAB 4: ĐẦU VIỆC */}
            <TabsContent value="tasks" className="space-y-3">
              {canEditConstruction && (
                <form
                  onSubmit={handleAddTask}
                  className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="task-title"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Nội dung đầu việc
                    </label>
                    <input
                      id="task-title"
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      placeholder="Thêm hạng mục / đầu việc thi công..."
                      className="focus-ring min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="task-stage"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Giai đoạn
                    </label>
                    <select
                      id="task-stage"
                      value={taskStageOrder}
                      onChange={(e) =>
                        setTaskStageOrder(Number(e.target.value))
                      }
                      className="focus-ring min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    >
                      {project.stages.map((s) => (
                        <option key={s.id} value={s.order}>
                          B{s.order}: {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="task-assignee"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Phụ trách
                    </label>
                    <select
                      id="task-assignee"
                      value={taskAssignee}
                      onChange={(e) => setTaskAssignee(e.target.value)}
                      className="focus-ring min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    >
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end sm:col-span-2">
                    <Button
                      type="submit"
                      hoverScale={1}
                      tapScale={scale.press}
                      className="focus-ring inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#fbc02d] px-3.5 py-2 text-xs font-bold text-[#071121] transition-colors hover:bg-[#e5a823]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden={true} />
                      Thêm việc
                    </Button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {projectTasks.map((t) => {
                  const assignee = users.find((u) => u.id === t.assigneeId);
                  return (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                    >
                      <button
                        type="button"
                        disabled={!canEditConstruction}
                        onClick={() => cycleTaskStatus(t.id)}
                        className={`focus-ring flex-1 rounded-lg text-left ${
                          canEditConstruction
                            ? "cursor-pointer"
                            : "cursor-default"
                        }`}
                      >
                        <p
                          className={`font-semibold ${
                            t.status === "DONE"
                              ? "text-slate-500 line-through"
                              : "text-[#0f172a]"
                          }`}
                        >
                          {t.title}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-600">
                          Giai đoạn {t.stageOrder} · Phụ trách:{" "}
                          {assignee?.fullName ?? "Chưa gán"} · Hạn: {t.dueDate}
                        </p>
                      </button>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                          type="button"
                          hoverScale={1}
                          tapScale={canEditConstruction ? scale.press : 1}
                          disabled={!canEditConstruction}
                          onClick={() => cycleTaskStatus(t.id)}
                          className={`focus-ring min-h-[36px] rounded-full px-3 py-1 text-[11px] font-semibold ${
                            t.status === "DONE"
                              ? "bg-emerald-100 text-emerald-900"
                              : t.status === "DOING"
                                ? "border border-[#0266b4]/30 bg-sky-50 text-[#0266b4]"
                                : "bg-slate-200 text-slate-800"
                          } ${canEditConstruction ? "cursor-pointer" : "cursor-default"}`}
                        >
                          {t.status === "DONE"
                            ? "Đã xong"
                            : t.status === "DOING"
                              ? "Đang làm"
                              : "Chờ làm"}
                        </Button>
                        {canEditConstruction && (
                          <button
                            type="button"
                            onClick={() => deleteProjectTask(t.id)}
                            aria-label={`Xóa đầu việc ${t.title}`}
                            className="focus-ring flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden={true} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {projectTasks.length === 0 && (
                  <p className="text-xs text-slate-600">
                    Chưa có đầu việc nào cho công trình này.
                  </p>
                )}
              </div>
            </TabsContent>
          </TabsContents>
        </Tabs>
      </div>

      {/* Lightbox Modal theo Animate UI Dialog rules (B7: rotateX tip + blur.surface + dismiss) */}
      <AnimatePresence>
        {lightboxUrl && (
          <motion.div
            initial={{ backgroundColor: "rgba(0,0,0,0)", backdropFilter: "blur(0px)" }}
            animate={{
              backgroundColor: "rgba(7,17,33,0.85)",
              backdropFilter: "blur(8px)",
              transition: overlayTween,
            }}
            exit={{
              backgroundColor: "rgba(0,0,0,0)",
              backdropFilter: "blur(0px)",
              transition: overlayTween,
            }}
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh tiến độ công trình"
          >
            <Button
              type="button"
              hoverScale={1}
              tapScale={scale.press}
              onClick={() => setLightboxUrl(null)}
              aria-label="Đóng ảnh phóng to"
              className="focus-ring absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <X className="h-6 w-6" aria-hidden={true} />
            </Button>
            <motion.img
              initial={{
                opacity: 0,
                filter: blur.surface,
                transform: reduceMotion
                  ? "none"
                  : `perspective(500px) rotateX(-16deg) scale(${scale.dialog})`,
              }}
              animate={{
                opacity: 1,
                filter: "blur(0px)",
                transform: "perspective(500px) rotateX(0deg) scale(1)",
                transition: { ...dialogSpring, opacity: dialogFade },
              }}
              exit={{
                opacity: 0,
                filter: blur.surface,
                transform: reduceMotion
                  ? "none"
                  : `perspective(500px) rotateX(-12deg) scale(${scale.dialog})`,
                transition: dismissTween,
              }}
              src={lightboxUrl}
              alt="Phóng to ảnh tiến độ"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-full rounded-3xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
