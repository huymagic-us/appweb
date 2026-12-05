"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@animate-ui/react/primitives/buttons/button";
import {
  Tabs,
  TabsHighlight,
  TabsHighlightItem,
  TabsList,
  TabsTrigger,
} from "@animate-ui/react/primitives/tabs";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  CloudSun,
  ImagePlus,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import { compressImageToDataUrl } from "../core/imageUtils";
import {
  blur,
  scale,
  spring,
  transition,
  useShouldReduceMotion,
  useTempoTransition,
} from "../core/motion";
import { useAppStore } from "../core/store";
import { STANDARD_PROJECT_STAGES } from "../core/types";

export function SiteReportsView() {
  const {
    currentUser,
    permissions,
    projects,
    reports,
    addDailyReport,
    reviewDailyReport,
  } = useAppStore();

  const [mobileMode, setMobileMode] = useState<"form" | "history">("form");
  const [filterProjectId, setFilterProjectId] = useState<string>("ALL");
  const [projectId, setProjectId] = useState<string>(projects[0]?.id ?? "");
  const [stageOrder, setStageOrder] = useState<number>(7);
  const [weather, setWeather] = useState<"Nắng ráo" | "Âm u" | "Mưa">(
    "Nắng ráo"
  );
  const [workerCount, setWorkerCount] = useState<string>("10");
  const [workSummary, setWorkSummary] = useState<string>("");
  const [issuesNote, setIssuesNote] = useState<string>("");
  const [photos, setPhotos] = useState<{ id: string; url: string }[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useShouldReduceMotion();
  const highlightSpring = useTempoTransition(spring.highlight);
  const reflowSpring = useTempoTransition(spring.reflow);
  const dialogSpring = useTempoTransition(spring.dialog);
  const dialogFade = useTempoTransition(transition.dialogFade);
  const overlayTween = useTempoTransition(transition.overlay);
  const dismissTween = useTempoTransition(transition.dismiss);

  const canSubmit = permissions.canSubmitSiteReport;
  const canReview = permissions.canReviewSiteReport;

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setCompressing(true);
    try {
      const compressed = await Promise.all(
        files.map(async (f, idx) => ({
          id: `up-${Date.now()}-${idx}`,
          url: await compressImageToDataUrl(f, 1280, 0.72),
        }))
      );
      setPhotos((prev) => [...prev, ...compressed]);
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !projectId || !workSummary.trim()) return;
    addDailyReport({
      projectId,
      stageOrder,
      weather,
      workerCount: Number(workerCount) || 0,
      workSummary: workSummary.trim(),
      issuesNote: issuesNote.trim() || undefined,
      photos,
    });
    setWorkSummary("");
    setIssuesNote("");
    setPhotos([]);
    setMobileMode("history");
  };

  const visibleReports =
    filterProjectId === "ALL"
      ? reports
      : reports.filter((r) => r.projectId === filterProjectId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-tech text-2xl font-bold text-[#053b64]">
            Báo cáo Ảnh Tiến độ Công trường
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Ghi nhận ảnh hiện trường hằng ngày (tự động nén nhẹ 4G) và phê duyệt trực tuyến.
          </p>
        </div>

        {canReview && !canSubmit && (
          <div className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-medium text-[#053b64]">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-[#0266b4]"
              aria-hidden={true}
            />
            <span>
              <strong>Quyền Kỹ sư:</strong> Kiểm tra &amp; phê duyệt báo cáo tiến độ từ đội thi công.
            </span>
          </div>
        )}
      </div>

      {/* Mobile Tabs với Animate UI TabsHighlight */}
      {canSubmit && (
        <Tabs
          value={mobileMode}
          onValueChange={(v) => setMobileMode(v as "form" | "history")}
          className="lg:hidden"
        >
          <TabsHighlight
            transition={highlightSpring}
            className="rounded-xl bg-white shadow-xs"
            containerClassName="w-full"
          >
            <TabsList className="flex gap-1 rounded-2xl bg-[#ebf0f5] p-1">
              <TabsHighlightItem value="form" className="flex-1">
                <TabsTrigger
                  value="form"
                  className={`focus-ring relative z-10 min-h-[42px] w-full cursor-pointer rounded-xl py-2 text-xs font-semibold ${
                    mobileMode === "form" ? "text-[#053b64]" : "text-slate-600"
                  }`}
                >
                  Chụp &amp; Gửi báo cáo
                </TabsTrigger>
              </TabsHighlightItem>
              <TabsHighlightItem value="history" className="flex-1">
                <TabsTrigger
                  value="history"
                  className={`focus-ring relative z-10 min-h-[42px] w-full cursor-pointer rounded-xl py-2 text-xs font-semibold ${
                    mobileMode === "history"
                      ? "text-[#053b64]"
                      : "text-slate-600"
                  }`}
                >
                  Lịch sử ({visibleReports.length})
                </TabsTrigger>
              </TabsHighlightItem>
            </TabsList>
          </TabsHighlight>
        </Tabs>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {canSubmit && (
          <form
            onSubmit={handleSubmitReport}
            className={`swiss-card space-y-4 rounded-3xl p-5 lg:col-span-5 lg:block ${
              mobileMode === "form" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="flex items-center gap-3 border-b border-slate-200 pb-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#071121] text-[#fbc02d]">
                <Camera className="h-5 w-5" aria-hidden={true} />
              </div>
              <div>
                <h2 className="font-tech text-base font-bold text-[#053b64]">
                  Gửi báo cáo hôm nay
                </h2>
                <p className="text-xs text-slate-600">
                  Phụ trách: {currentUser.fullName}
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="report-project"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Công trình
                </label>
                <select
                  id="report-project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="report-stage"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Hạng mục / Giai đoạn
                  </label>
                  <select
                    id="report-stage"
                    value={stageOrder}
                    onChange={(e) => setStageOrder(Number(e.target.value))}
                    className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    {STANDARD_PROJECT_STAGES.map((name, idx) => (
                      <option key={name} value={idx + 1}>
                        {idx + 1}. {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="report-workers"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Số thợ tại công trình
                  </label>
                  <input
                    id="report-workers"
                    type="number"
                    min={0}
                    value={workerCount}
                    onChange={(e) => setWorkerCount(e.target.value)}
                    className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1 block text-xs font-semibold text-slate-700">
                  Thời tiết
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(["Nắng ráo", "Âm u", "Mưa"] as const).map((w) => (
                    <Button
                      key={w}
                      type="button"
                      hoverScale={1}
                      tapScale={scale.press}
                      onClick={() => setWeather(w)}
                      className={`focus-ring min-h-[42px] cursor-pointer rounded-xl border py-2 text-xs font-semibold transition-colors ${
                        weather === w
                          ? "border-[#0266b4] bg-[#071121] text-[#fbc02d]"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {w}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  multiple
                  onChange={handleFilesSelected}
                  className="hidden"
                />
                <Button
                  type="button"
                  hoverScale={1}
                  tapScale={scale.press}
                  onClick={() => fileInputRef.current?.click()}
                  className="focus-ring flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#0266b4]/50 bg-sky-50 py-4 text-sm font-semibold text-[#0266b4] transition-colors hover:bg-sky-100"
                >
                  <ImagePlus className="h-5 w-5" aria-hidden={true} />
                  {compressing
                    ? "Đang nén ảnh..."
                    : "Chụp ảnh / Chọn ảnh hiện trường"}
                </Button>

                {photos.length > 0 && (
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {photos.map((ph) => (
                      <div
                        key={ph.id}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200"
                      >
                        <img
                          src={ph.url}
                          alt="Ảnh công trường"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) =>
                              prev.filter((item) => item.id !== ph.id)
                            )
                          }
                          aria-label="Xóa ảnh đã chọn"
                          className="focus-ring absolute right-1 top-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="report-summary"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Công việc đã làm hôm nay *
                </label>
                <textarea
                  id="report-summary"
                  required
                  rows={3}
                  value={workSummary}
                  onChange={(e) => setWorkSummary(e.target.value)}
                  placeholder="VD: Đổ xong bê tông cột tầng 2, đang lắp dựng cốp pha dầm..."
                  className="focus-ring w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="report-issues"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Phát sinh / Vướng mắc cần kỹ sư hỗ trợ (nếu có)
                </label>
                <input
                  id="report-issues"
                  value={issuesNote}
                  onChange={(e) => setIssuesNote(e.target.value)}
                  placeholder="VD: Thiếu thép phi 16, cần nghiệm thu trước 9h sáng..."
                  className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <Button
                type="submit"
                hoverScale={1}
                tapScale={scale.press}
                className="focus-ring flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#fbc02d] py-3 text-sm font-bold text-[#071121] shadow-xs transition-colors hover:bg-[#e5a823]"
              >
                <Send className="h-4 w-4" aria-hidden={true} />
                Gửi báo cáo tiến độ
              </Button>
            </div>
          </form>
        )}

        <div
          className={`space-y-4 ${
            canSubmit ? "lg:col-span-7" : "lg:col-span-12"
          } ${
            !canSubmit || mobileMode === "history" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-tech text-lg font-bold text-[#053b64]">
              Dòng thời gian Công trường ({visibleReports.length})
            </h2>
            <select
              aria-label="Lọc báo cáo theo công trình"
              value={filterProjectId}
              onChange={(e) => setFilterProjectId(e.target.value)}
              className="focus-ring min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="ALL">Tất cả công trình</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {visibleReports.map((rep) => {
              const proj = projects.find((p) => p.id === rep.projectId);
              const stageName =
                STANDARD_PROJECT_STAGES[rep.stageOrder - 1] ?? "Thi công";
              return (
                <motion.article
                  key={rep.id}
                  layout
                  transition={reflowSpring}
                  className="swiss-card space-y-3 rounded-3xl p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#071121] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#fbc02d]">
                          {proj?.code ?? "CT"}
                        </span>
                        <span className="text-sm font-bold text-[#053b64]">
                          {proj?.name}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {rep.reportDate} · Giai đoạn:{" "}
                        <strong className="text-slate-900">{stageName}</strong>{" "}
                        · Báo cáo bởi{" "}
                        <strong className="text-slate-900">
                          {rep.reporterName}
                        </strong>
                      </p>
                    </div>

                    {rep.reviewStatus === "APPROVED" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden={true}
                        />
                        Đã duyệt ({rep.reviewedBy})
                      </span>
                    )}
                    {rep.reviewStatus === "SUBMITTED" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                        Chờ kỹ sư duyệt
                      </span>
                    )}
                    {rep.reviewStatus === "ISSUE_FLAGGED" && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">
                        <AlertTriangle
                          className="h-3.5 w-3.5"
                          aria-hidden={true}
                        />
                        Cần xử lý
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5 text-xs text-slate-700">
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1">
                      <CloudSun
                        className="h-3.5 w-3.5 text-[#d99316]"
                        aria-hidden={true}
                      />
                      {rep.weather}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1">
                      <Users
                        className="h-3.5 w-3.5 text-[#0266b4]"
                        aria-hidden={true}
                      />
                      {rep.workerCount} thợ/phụ
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#0f172a]">
                    {rep.workSummary}
                  </p>

                  {rep.issuesNote && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs text-rose-900">
                      <strong>Vướng mắc / Đề xuất:</strong> {rep.issuesNote}
                    </div>
                  )}

                  {rep.photos.length > 0 && (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {rep.photos.map((ph) => (
                        <button
                          key={ph.id}
                          type="button"
                          onClick={() => setLightboxUrl(ph.url)}
                          aria-label={`Phóng to ${ph.caption || "ảnh báo cáo"}`}
                          className="focus-ring group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-left"
                        >
                          <img
                            src={ph.url}
                            alt={ph.caption || "Ảnh báo cáo"}
                            className="h-40 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute bottom-2 right-2 rounded-xl bg-black/65 p-1.5 text-white">
                            <ZoomIn className="h-3.5 w-3.5" aria-hidden={true} />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {canReview && rep.reviewStatus === "SUBMITTED" && (
                    <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3">
                      <Button
                        type="button"
                        hoverScale={1}
                        tapScale={scale.press}
                        onClick={() => reviewDailyReport(rep.id, "APPROVED")}
                        className="focus-ring min-h-[40px] cursor-pointer rounded-xl bg-[#0266b4] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#053b64]"
                      >
                        Duyệt báo cáo
                      </Button>
                      <Button
                        type="button"
                        hoverScale={1}
                        tapScale={scale.press}
                        onClick={() =>
                          reviewDailyReport(rep.id, "ISSUE_FLAGGED")
                        }
                        className="focus-ring min-h-[40px] cursor-pointer rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"
                      >
                        Đánh dấu cần xử lý
                      </Button>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lightbox Modal theo Animate UI Dialog rules (B7) */}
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
            aria-label="Phóng to ảnh hiện trường"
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
              alt="Phóng to ảnh hiện trường"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-full rounded-3xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
