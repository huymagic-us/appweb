"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BottomNavigation,
  BottomNavigationHighlight,
  BottomNavigationHighlightItem,
  BottomNavigationItem,
  BottomNavigationLabel,
} from "@animate-ui/react/primitives/bottom-navigation";
import { Button } from "@animate-ui/react/primitives/buttons/button";
import {
  Highlight,
  HighlightItem,
} from "@animate-ui/react/primitives/effects/highlight";
import {
  Building2,
  Camera,
  CheckCircle2,
  Cpu,
  Download,
  LayoutDashboard,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { ChatView } from "@/modules/chat/ChatView";
import {
  blur,
  scale,
  spring,
  transition,
  useShouldReduceMotion,
  useTempoTransition,
} from "@/modules/core/motion";
import { useAppStore } from "@/modules/core/store";
import { AppTab, ROLE_META, UserRole } from "@/modules/core/types";
import { CrmView } from "@/modules/crm/CrmView";
import { DashboardView } from "@/modules/dashboard/DashboardView";
import { ProjectsView } from "@/modules/projects/ProjectsView";
import { SiteReportsView } from "@/modules/site-reports/SiteReportsView";
import { TeamView } from "@/modules/team/TeamView";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}[] = [
  {
    id: "dashboard",
    label: "Tổng quan",
    mobileLabel: "Tổng quan",
    icon: LayoutDashboard,
  },
  {
    id: "crm",
    label: "Khách hàng & Tư vấn",
    mobileLabel: "Khách hàng",
    icon: Users,
  },
  {
    id: "projects",
    label: "Công trình (9 bước)",
    mobileLabel: "Công trình",
    icon: Building2,
  },
  {
    id: "reports",
    label: "Báo cáo công trường",
    mobileLabel: "Báo cáo",
    icon: Camera,
  },
  {
    id: "chat",
    label: "Trao đổi nội bộ",
    mobileLabel: "Nhắn tin",
    icon: MessageSquare,
  },
  {
    id: "team",
    label: "Quản lý thành viên",
    mobileLabel: "Thành viên",
    icon: UserCog,
  },
];

export function AppShell() {
  const {
    currentRole,
    currentUser,
    permissions,
    projects,
    reports,
    customers,
    toastMessage,
    dismissToast,
    setRole,
    resetDemoData,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [focusedProjectId, setFocusedProjectId] = useState<string | undefined>(
    undefined
  );
  const [projectsViewSeq, setProjectsViewSeq] = useState(0);
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const reduceMotion = useShouldReduceMotion();
  const panelOut = useTempoTransition(transition.panelOut);
  const panelIn = useTempoTransition(transition.panelIn);
  const toastSpring = useTempoTransition(spring.toast);
  const dismissTween = useTempoTransition(transition.dismiss);
  const highlightSpring = useTempoTransition(spring.highlight);
  const morphSpring = useTempoTransition(spring.morph);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const allowedTabs = ROLE_META[currentRole].allowedTabs;
  const visibleNav = NAV_ITEMS.filter((item) => allowedTabs.includes(item.id));
  const effectiveTab: AppTab = allowedTabs.includes(activeTab)
    ? activeTab
    : "dashboard";
  const activeNavMeta =
    NAV_ITEMS.find((i) => i.id === effectiveTab) ?? NAV_ITEMS[0];

  const pendingReportsCount = reports.filter(
    (r) => r.reviewStatus === "SUBMITTED"
  ).length;
  const openLeadsCount = customers.filter(
    (c) => c.stage !== "WON" && c.stage !== "LOST"
  ).length;
  const activeProjectsCount = projects.filter(
    (p) => p.status === "ACTIVE"
  ).length;

  const getBadgeCount = (tab: AppTab) => {
    if (tab === "reports" && pendingReportsCount > 0)
      return pendingReportsCount;
    if (tab === "crm" && openLeadsCount > 0) return openLeadsCount;
    return 0;
  };

  const handleNavigate = (tab: AppTab, projectId?: string) => {
    setFocusedProjectId(projectId);
    if (tab === "projects") {
      setProjectsViewSeq((s) => s + 1);
    }
    setActiveTab(tab);
  };

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  // Dynamic Island Live Capsule (dùng Animate UI spring.morph + ReducedMotion)
  const renderDynamicIsland = () => {
    const isShowingToast = Boolean(toastMessage);
    const expanded = isShowingToast || islandExpanded;
    return (
      <div className="flex justify-center py-1">
        <motion.button
          type="button"
          layout
          aria-expanded={expanded}
          aria-label="Trạng thái hệ thống Xây Dựng Cửu Long"
          onClick={() => setIslandExpanded((v) => !v)}
          transition={morphSpring}
          style={{ borderRadius: expanded ? 22 : 9999 }}
          className={`focus-ring flex min-h-[34px] cursor-pointer items-center justify-center gap-2.5 overflow-hidden bg-[#071121] text-white shadow-[0_8px_22px_-6px_rgba(7,17,33,0.55)] ring-1 ring-white/15 ${
            expanded ? "min-w-[250px] max-w-[92%] px-4 py-2" : "w-[144px] px-3"
          }`}
        >
          {isShowingToast ? (
            <motion.div
              key="toast-island"
              layout="position"
              initial={{ opacity: 0, filter: blur.icon }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={panelIn}
              className="flex items-center gap-2 text-xs font-semibold"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#fbc02d]"
                aria-hidden={true}
              />
              <span className="truncate">{toastMessage}</span>
            </motion.div>
          ) : expanded ? (
            <motion.div
              key="expanded-island"
              layout="position"
              initial={{ opacity: 0, filter: blur.icon }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={panelIn}
              className="flex w-full items-center justify-between gap-3 text-xs"
            >
              <span className="flex items-center gap-1.5 font-semibold text-[#fbc02d]">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Cửu Long Live
              </span>
              <span className="font-mono text-[11px] text-sky-200">
                {activeProjectsCount} công trình · {pendingReportsCount} chờ duyệt
              </span>
            </motion.div>
          ) : (
            <div className="flex w-full items-center justify-between">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="font-mono text-[10px] font-semibold tracking-wider text-sky-100">
                CỬU LONG
              </span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#13223a] ring-1 ring-white/20" />
            </div>
          )}
        </motion.button>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc] text-[#0f172a] md:flex-row">
      {/* Live region cho trình đọc màn hình (Animate UI A17) */}
      <div className="sr-only" role="status" aria-live="polite">
        {toastMessage ?? ""}
      </div>

      {/* Sidebar Desktop - Swiss Dark Command Rail + Animate UI Highlight */}
      <aside className="cuulong-command-surface hidden w-72 shrink-0 flex-col border-r border-sky-400/15 text-white md:flex">
        <div className="border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-[0_0_18px_rgba(251,192,45,0.22)] ring-1 ring-[#fbc02d]/50">
              <img
                src="/images/logo-cuu-long.png"
                alt="Logo Xây Dựng Cửu Long"
                width={48}
                height={48}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="font-tech truncate text-sm font-bold tracking-wide text-[#fbc02d]">
                XÂY DỰNG CỬU LONG
              </p>
              <p className="truncate text-[11px] text-sky-200">
                Chúng tôi hết lòng, chúng ta hài lòng
              </p>
            </div>
          </div>
        </div>

        {/* Bộ chuyển vai trò phòng ban */}
        <div className="border-b border-white/10 p-4">
          <label
            htmlFor="desktop-role-select"
            className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-200"
          >
            <Cpu className="h-3.5 w-3.5 text-[#fbc02d]" aria-hidden={true} />
            Phân quyền phòng ban
          </label>
          <select
            id="desktop-role-select"
            value={currentRole}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="focus-ring min-h-[44px] w-full cursor-pointer rounded-xl border border-white/20 bg-[#0d1c33] px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-sky-400/50"
          >
            <option value="ADMIN">1. Quản trị (Toàn quyền)</option>
            <option value="SALES">2. Sale / Marketing</option>
            <option value="ENGINEER">3. Thiết kế &amp; Kỹ sư</option>
            <option value="SITE_TEAM">4. Đội thi công (Công trình)</option>
          </select>

          <div className="mt-3 rounded-xl border border-white/10 bg-[#0c192e] p-3">
            <p className="text-xs font-semibold text-white">
              {currentUser.fullName}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300">
              {currentUser.title}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#fbc02d]">
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-sky-300"
                aria-hidden={true}
              />
              <span>{permissions.permissionSummary}</span>
            </div>
          </div>
        </div>

        {/* Navigation với Animate UI Highlight (gliding surface) */}
        <nav aria-label="Điều hướng chính" className="flex-1 p-3.5">
          <Highlight
            mode="parent"
            controlledItems
            value={effectiveTab}
            transition={highlightSpring}
            className="rounded-xl border border-[#fbc02d]/40 bg-gradient-to-r from-[#0266b4]/65 to-[#0266b4]/30 shadow-[0_0_20px_-6px_rgba(14,165,233,0.55)]"
            containerClassName="flex flex-col gap-1"
          >
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active = effectiveTab === item.id;
              const badge = getBadgeCount(item.id);
              return (
                <HighlightItem key={item.id} value={item.id} asChild>
                  <Button
                    type="button"
                    hoverScale={1}
                    tapScale={scale.press}
                    onClick={() => handleNavigate(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={`focus-ring flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "text-white"
                        : "text-slate-200 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        aria-hidden={true}
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-[#fbc02d]" : "text-sky-300"
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                          active
                            ? "bg-[#fbc02d] text-[#071121]"
                            : "bg-sky-500/25 text-sky-100"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </Button>
                </HighlightItem>
              );
            })}
          </Highlight>
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4">
          {installPrompt && (
            <Button
              type="button"
              hoverScale={1}
              tapScale={scale.press}
              onClick={handleInstallClick}
              className="focus-ring flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0266b4] px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#05528f]"
            >
              <Download className="h-4 w-4" aria-hidden={true} />
              Cài đặt Web App (PWA)
            </Button>
          )}
          <Button
            type="button"
            hoverScale={1}
            tapScale={scale.press}
            onClick={resetDemoData}
            className="focus-ring flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-sky-100 transition-colors hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
            Khôi phục dữ liệu mẫu
          </Button>
        </div>
      </aside>

      {/* Header Mobile (Sticky Glass + Safe Area) */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 pb-2.5 backdrop-blur-xl md:hidden">
        {renderDynamicIsland()}
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-xs ring-1 ring-[#e2e8f0]">
              <img
                src="/images/logo-cuu-long.png"
                alt="Logo Xây Dựng Cửu Long"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="font-tech truncate text-xs font-bold text-[#053b64]">
                Xây Dựng Cửu Long
              </p>
              <p className="truncate text-[11px] font-medium text-[#0266b4]">
                {permissions.permissionSummary}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <select
              aria-label="Chọn tài khoản phòng ban"
              value={currentRole}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="focus-ring min-h-[40px] cursor-pointer rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#053b64]"
            >
              <option value="ADMIN">Quản trị</option>
              <option value="SALES">Sale/MKT</option>
              <option value="ENGINEER">Kỹ sư</option>
              <option value="SITE_TEAM">Thi công</option>
            </select>
            {installPrompt && (
              <Button
                type="button"
                hoverScale={1}
                tapScale={scale.press}
                onClick={handleInstallClick}
                aria-label="Cài đặt ứng dụng PWA"
                className="focus-ring flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#0266b4] text-white"
              >
                <Download className="h-4 w-4" aria-hidden={true} />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Khung bên phải: Top Context Bar (Desktop) + Nội dung chính */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="hidden items-center justify-between border-b border-slate-200 bg-white px-8 py-3 md:flex">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-[#053b64]">
              Xây Dựng Cửu Long
            </span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#0266b4]">
              {activeNavMeta.label}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {renderDynamicIsland()}
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
              {currentUser.department}
            </span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto px-4 py-5 pb-28 md:px-8 md:py-7 md:pb-10">
          <div className="mx-auto max-w-6xl">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={`${effectiveTab}-${currentRole}`}
                initial={{
                  opacity: 0,
                  filter: blur.panel,
                }}
                animate={{
                  opacity: 1,
                  filter: "blur(0px)",
                  transition: panelIn,
                }}
                exit={{
                  opacity: 0,
                  filter: blur.panel,
                  transition: panelOut,
                }}
              >
                {effectiveTab === "dashboard" && (
                  <DashboardView onNavigate={handleNavigate} />
                )}
                {effectiveTab === "crm" && (
                  <CrmView
                    onOpenProject={(pid) => handleNavigate("projects", pid)}
                  />
                )}
                {effectiveTab === "projects" && (
                  <ProjectsView
                    key={`${focusedProjectId ?? "all"}-${projectsViewSeq}`}
                    initialProjectId={focusedProjectId}
                  />
                )}
                {effectiveTab === "reports" && <SiteReportsView />}
                {effectiveTab === "chat" && <ChatView />}
                {effectiveTab === "team" && <TeamView />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Edge Toast theo chuẩn Animate UI spring.toast + transition.dismiss */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{
              opacity: 0,
              filter: blur.surface,
              transform: `scale(${reduceMotion ? 1 : scale.toast}) translateY(${reduceMotion ? 0 : 12}px)`,
            }}
            animate={{
              opacity: 1,
              filter: "blur(0px)",
              transform: "scale(1) translateY(0px)",
              transition: toastSpring,
            }}
            exit={{
              opacity: 0,
              filter: blur.surface,
              transform: `scale(${reduceMotion ? 1 : scale.toast}) translateY(${reduceMotion ? 0 : 10}px)`,
              transition: dismissTween,
            }}
            className="fixed bottom-6 right-6 z-50 hidden items-center gap-2.5 rounded-2xl border border-sky-400/30 bg-[#071121] px-4 py-3 text-xs font-semibold text-white shadow-2xl md:flex"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[#fbc02d]"
              aria-hidden={true}
            />
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Đóng thông báo"
              className="focus-ring ml-1 cursor-pointer rounded p-1 text-slate-300 transition-colors hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden={true} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation dùng Animate UI BottomNavigation primitive */}
      <BottomNavigation
        value={effectiveTab}
        onValueChange={(val) => handleNavigate(val as AppTab)}
        scrollBehavior="none"
        className="ios-glass-dock safe-pb fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-[26px] px-1.5 pt-1.5 md:hidden"
      >
        <BottomNavigationHighlight
          transition={highlightSpring}
          className="rounded-[20px] bg-[#0266b4]/12 ring-1 ring-[#0266b4]/20"
        >
          {visibleNav.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = effectiveTab === item.id;
            const badge = getBadgeCount(item.id);
            return (
              <BottomNavigationHighlightItem key={item.id} value={item.id}>
                <BottomNavigationItem
                  value={item.id}
                  tapScale={scale.press}
                  asChild
                >
                  <button
                    type="button"
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className="focus-ring relative flex min-h-[48px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[20px] px-1 py-1 text-[11px] font-semibold"
                  >
                    <div className="relative">
                      <Icon
                        aria-hidden={true}
                        className={`h-5 w-5 transition-colors ${
                          active ? "text-[#0266b4]" : "text-slate-600"
                        }`}
                      />
                      {badge > 0 && (
                        <span className="absolute -right-2.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#fbc02d] px-1 text-[9px] font-bold text-[#071121]">
                          {badge}
                        </span>
                      )}
                    </div>
                    <BottomNavigationLabel
                      show="always"
                      className={`truncate ${
                        active ? "text-[#0266b4]" : "text-slate-600"
                      }`}
                    >
                      {item.mobileLabel}
                    </BottomNavigationLabel>
                  </button>
                </BottomNavigationItem>
              </BottomNavigationHighlightItem>
            );
          })}
        </BottomNavigationHighlight>
      </BottomNavigation>
    </div>
  );
}
