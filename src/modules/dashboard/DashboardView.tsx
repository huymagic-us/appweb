"use client";

import React from "react";
import { motion } from "motion/react";
import { Button } from "@animate-ui/react/primitives/buttons/button";
import { Effects } from "@animate-ui/react/primitives/effects/effect";
import { CountingNumber } from "@animate-ui/react/primitives/texts/counting-number";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardList,
  Lock,
  MessageSquare,
  PhoneCall,
  Users,
} from "lucide-react";
import {
  scale,
  spring,
  useTempoTransition,
} from "../core/motion";
import { useAppStore } from "../core/store";
import { AppTab } from "../core/types";

interface DashboardViewProps {
  onNavigate: (tab: AppTab, projectId?: string) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const {
    currentUser,
    permissions,
    customers,
    projects,
    reports,
    tasks,
    interactions,
  } = useAppStore();

  const choiceSpring = useTempoTransition(spring.press);
  const progressSpring = useTempoTransition(spring.progress);
  const numberSpring = useTempoTransition(spring.number);

  const activeProjects = projects.filter((p) => p.status === "ACTIVE");
  const pendingReports = reports.filter((r) => r.reviewStatus === "SUBMITTED");
  const openLeads = customers.filter(
    (c) => c.stage !== "WON" && c.stage !== "LOST"
  );
  const myTasks = tasks.filter(
    (t) =>
      (currentUser.role === "ADMIN" || t.assigneeId === currentUser.id) &&
      t.status !== "DONE"
  );

  const getCurrentStageName = (p: (typeof projects)[number]) => {
    const inProgress = p.stages.find((s) => s.status === "IN_PROGRESS");
    if (inProgress)
      return `${String(inProgress.order).padStart(2, "0")} · ${inProgress.name}`;
    const doneCount = p.stages.filter((s) => s.status === "DONE").length;
    return doneCount === 9 ? "09 · Hoàn thành bàn giao" : "01 · Tư vấn";
  };

  const getProgressPct = (p: (typeof projects)[number]) => {
    const done = p.stages.filter((s) => s.status === "DONE").length;
    const doing = p.stages.some((s) => s.status === "IN_PROGRESS") ? 0.5 : 0;
    return Math.min(100, Math.round(((done + doing) / 9) * 100));
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner - Không ẩn nội dung chính lần đầu (Animate UI C5) */}
      <section
        aria-label="Tổng quan vai trò"
        className="cuulong-command-surface relative overflow-hidden rounded-3xl border border-sky-400/20 p-6 text-white shadow-[0_18px_40px_-20px_rgba(2,102,180,0.45)] md:p-7"
      >
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_0_24px_rgba(251,192,45,0.28)] ring-2 ring-[#fbc02d]/60 sm:flex">
              <img
                src="/images/logo-cuu-long.png"
                alt="Xây Dựng Cửu Long"
                width={64}
                height={64}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-200">
                  <Activity
                    className="h-3 w-3 text-emerald-400"
                    aria-hidden={true}
                  />
                  {currentUser.department}
                </span>
                <span className="font-mono text-xs text-[#fbc02d]">
                  {currentUser.title}
                </span>
              </div>
              <h1 className="font-tech mt-2 text-2xl font-bold text-white md:text-3xl">
                Xin chào, {currentUser.fullName}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-200">
                {currentUser.role === "ADMIN" &&
                  "Trung tâm điều hành Xây Dựng Cửu Long — Toàn quyền giám sát phễu khách hàng, tiến độ 9 bước công trình và báo cáo hiện trường."}
                {currentUser.role === "SALES" &&
                  "Quản lý cuộc gọi tư vấn, yêu cầu thiết kế chủ nhà và theo dõi tiến độ công trình ở chế độ chỉ xem."}
                {currentUser.role === "ENGINEER" &&
                  "Điều phối kỹ thuật: cập nhật 9 giai đoạn, thêm bớt bản vẽ/hạng mục thi công và phê duyệt nhật ký công trường."}
                {currentUser.role === "SITE_TEAM" &&
                  "Theo dõi bản vẽ mới nhất, đầu việc được giao và gửi báo cáo ảnh tiến độ công trường hằng ngày."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {permissions.canSubmitSiteReport && (
              <Button
                type="button"
                hoverScale={1}
                tapScale={scale.press}
                onClick={() => onNavigate("reports")}
                className="focus-ring flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-[#d99316] to-[#fbc02d] px-5 py-2.5 text-sm font-bold text-[#071121] shadow-sm transition-colors hover:brightness-105"
              >
                <Camera className="h-4 w-4" aria-hidden={true} />
                Gửi báo cáo tiến độ
              </Button>
            )}
            {permissions.canManageCrm && (
              <Button
                type="button"
                hoverScale={1}
                tapScale={scale.press}
                onClick={() => onNavigate("crm")}
                className="focus-ring flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl bg-[#0266b4] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#05528f]"
              >
                <PhoneCall className="h-4 w-4" aria-hidden={true} />
                Ghi cuộc gọi / Khách mới
              </Button>
            )}
            <Button
              type="button"
              hoverScale={1}
              tapScale={scale.press}
              onClick={() => onNavigate("chat")}
              className="focus-ring flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
            >
              <MessageSquare
                className="h-4 w-4 text-[#fbc02d]"
                aria-hidden={true}
              />
              Nhắn tin nội bộ
            </Button>
          </div>
        </div>
      </section>

      {/* KPI Cards dùng Animate UI Effects + CountingNumber + Swiss Contrast */}
      <Effects
        holdDelay={55}
        slide={{ direction: "up", offset: 12 }}
        fade={{ initialOpacity: 0, opacity: 1 }}
        className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-4"
      >
        {[
          <motion.button
            key="kpi-projects"
            type="button"
            whileTap={{ transform: `scale(${scale.choice})` }}
            transition={choiceSpring}
            onClick={() => onNavigate("projects")}
            className="swiss-card focus-ring flex min-h-[120px] cursor-pointer flex-col justify-between rounded-2xl p-5 text-left transition-shadow hover:shadow-md"
          >
            <div className="flex w-full items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Công trình chạy
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0266b4]">
                <Building2 className="h-4 w-4" aria-hidden={true} />
              </span>
            </div>
            <p className="font-tech mt-2 text-3xl font-bold tabular-nums text-[#053b64]">
              <CountingNumber
                number={activeProjects.length}
                padStart
                transition={numberSpring}
              />
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
              {!permissions.canEditConstruction && (
                <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden={true} />
              )}
              {permissions.canEditConstruction
                ? "Quy chuẩn 9 giai đoạn"
                : "Chế độ chỉ xem"}
            </p>
          </motion.button>,

          currentUser.role === "ADMIN" || currentUser.role === "SALES" ? (
            <motion.button
              key="kpi-crm"
              type="button"
              whileTap={{ transform: `scale(${scale.choice})` }}
              transition={choiceSpring}
              onClick={() => onNavigate("crm")}
              className="swiss-card focus-ring flex min-h-[120px] cursor-pointer flex-col justify-between rounded-2xl p-5 text-left transition-shadow hover:shadow-md"
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  Khách tư vấn
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-[#0266b4]">
                  <Users className="h-4 w-4" aria-hidden={true} />
                </span>
              </div>
              <p className="font-tech mt-2 text-3xl font-bold tabular-nums text-[#053b64]">
                <CountingNumber
                  number={openLeads.length}
                  padStart
                  transition={numberSpring}
                />
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {interactions.length} nhật ký cuộc gọi
              </p>
            </motion.button>
          ) : null,

          currentUser.role === "ADMIN" ||
          currentUser.role === "ENGINEER" ||
          currentUser.role === "SITE_TEAM" ? (
            <motion.button
              key="kpi-reports"
              type="button"
              whileTap={{ transform: `scale(${scale.choice})` }}
              transition={choiceSpring}
              onClick={() => onNavigate("reports")}
              className="swiss-card focus-ring flex min-h-[120px] cursor-pointer flex-col justify-between rounded-2xl p-5 text-left transition-shadow hover:shadow-md"
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  Chờ phê duyệt
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#b45309]">
                  <Camera className="h-4 w-4" aria-hidden={true} />
                </span>
              </div>
              <p className="font-tech mt-2 text-3xl font-bold tabular-nums text-[#053b64]">
                <CountingNumber
                  number={pendingReports.length}
                  padStart
                  transition={numberSpring}
                />
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Tổng {reports.length} báo cáo ảnh
              </p>
            </motion.button>
          ) : null,

          <motion.button
            key="kpi-tasks"
            type="button"
            whileTap={{ transform: `scale(${scale.choice})` }}
            transition={choiceSpring}
            onClick={() => onNavigate("projects")}
            className="swiss-card focus-ring flex min-h-[120px] cursor-pointer flex-col justify-between rounded-2xl p-5 text-left transition-shadow hover:shadow-md"
          >
            <div className="flex w-full items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Việc ưu tiên
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-[#053b64]">
                <ClipboardList className="h-4 w-4" aria-hidden={true} />
              </span>
            </div>
            <p className="font-tech mt-2 text-3xl font-bold tabular-nums text-[#053b64]">
              <CountingNumber
                number={myTasks.length}
                padStart
                transition={numberSpring}
              />
            </p>
            <p className="mt-1 text-xs text-slate-600">Hạng mục đang mở</p>
          </motion.button>,
        ].filter((el): el is React.ReactElement => el !== null)}
      </Effects>

      {/* Tiến độ công trình + Nhật ký mới */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="swiss-card space-y-4 rounded-3xl p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
            <div>
              <h2 className="font-tech text-lg font-bold text-[#053b64]">
                Tiến độ Công trình (9 Giai đoạn)
              </h2>
              <p className="text-xs text-slate-600">
                {permissions.canEditConstruction
                  ? "Chọn công trình để điều phối giai đoạn, bản vẽ và đầu việc."
                  : "Quyền tài khoản hiện tại: Chỉ xem tiến độ công trình."}
              </p>
            </div>
            <Button
              type="button"
              hoverScale={1}
              tapScale={scale.press}
              onClick={() => onNavigate("projects")}
              className="focus-ring inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-[#0266b4] transition-colors hover:bg-sky-100"
            >
              Xem tất cả
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden={true} />
            </Button>
          </div>

          <div className="space-y-3">
            {projects.map((p) => {
              const pct = getProgressPct(p);
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  whileTap={{ transform: `scale(${scale.choice})` }}
                  transition={choiceSpring}
                  onClick={() => onNavigate("projects", p.id)}
                  className="focus-ring w-full cursor-pointer rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-[#0266b4] hover:bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-[#071121] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#fbc02d]">
                        {p.code}
                      </span>
                      <span className="font-semibold text-[#0f172a]">
                        {p.name}
                      </span>
                    </div>
                    <span className="rounded-full border border-[#0266b4]/25 bg-sky-50 px-3 py-0.5 font-mono text-xs font-semibold text-[#0266b4]">
                      {getCurrentStageName(p)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{p.address}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <motion.div
                        initial={{ transform: "scaleX(0)" }}
                        animate={{ transform: `scaleX(${pct / 100})` }}
                        transition={progressSpring}
                        style={{ transformOrigin: "left center" }}
                        className="h-full w-full rounded-full bg-gradient-to-r from-[#0266b4] via-[#0ea5e9] to-[#d99316]"
                      />
                    </div>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#053b64]">
                      {pct}%
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="swiss-card space-y-4 rounded-3xl p-6">
          <div className="border-b border-slate-200 pb-3.5">
            <h2 className="font-tech text-lg font-bold text-[#053b64]">
              {currentUser.role === "SALES"
                ? "Nhật ký Tư vấn mới"
                : "Báo cáo Hiện trường"}
            </h2>
          </div>

          {currentUser.role === "SALES" ? (
            <div className="space-y-3">
              {interactions.slice(0, 4).map((item) => {
                const cust = customers.find((c) => c.id === item.customerId);
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                  >
                    <p className="font-semibold text-[#0f172a]">
                      {cust?.fullName ?? "Khách hàng"}
                    </p>
                    <p className="mt-1 text-slate-700 line-clamp-2">
                      {item.summary}
                    </p>
                    {item.nextFollowUp && (
                      <p className="mt-2 font-mono text-[11px] font-semibold text-[#0266b4]">
                        Lịch gọi lại: {item.nextFollowUp}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {reports.slice(0, 3).map((rep) => {
                const proj = projects.find((p) => p.id === rep.projectId);
                return (
                  <motion.button
                    key={rep.id}
                    type="button"
                    whileTap={{ transform: `scale(${scale.choice})` }}
                    transition={choiceSpring}
                    onClick={() => onNavigate("reports")}
                    className="focus-ring w-full cursor-pointer rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-left text-xs transition-colors hover:border-[#0266b4] hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[#053b64]">
                        {proj?.code} · {rep.reportDate}
                      </span>
                      {rep.reviewStatus === "APPROVED" ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden={true}
                          />{" "}
                          Đã duyệt
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                          <AlertTriangle
                            className="h-3.5 w-3.5"
                            aria-hidden={true}
                          />{" "}
                          Chờ duyệt
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-slate-700 line-clamp-2">
                      {rep.workSummary}
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium text-slate-600">
                      {rep.photos.length} ảnh · {rep.workerCount} thợ ·{" "}
                      {rep.reporterName}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
