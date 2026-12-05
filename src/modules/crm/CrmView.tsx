"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRightCircle,
  Calendar,
  ChevronRight,
  MapPin,
  MessageSquareText,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  Plus,
  Search,
  UserPlus,
} from "lucide-react";
import { IOS_SPRING } from "../core/motion";
import { useAppStore } from "../core/store";
import { InteractionType, LeadStage } from "../core/types";

const LEAD_STAGE_META: Record<
  LeadStage,
  { label: string; color: string }
> = {
  NEW_LEAD: { label: "Khách mới", color: "bg-slate-100 text-slate-700" },
  CONSULTING: { label: "Đang tư vấn", color: "bg-sky-50 text-[#0266b4] border border-sky-200" },
  SITE_SURVEY: { label: "Hẹn khảo sát", color: "bg-indigo-50 text-indigo-900 border border-indigo-200" },
  QUOTING: { label: "Đang báo giá", color: "bg-amber-50 text-amber-900 border border-amber-300" },
  WON: { label: "Đã chốt HĐ", color: "bg-emerald-50 text-emerald-900 border border-emerald-200" },
  LOST: { label: "Không chốt", color: "bg-rose-50 text-rose-800 border border-rose-200" },
};

const INTERACTION_LABELS: Record<InteractionType, string> = {
  CALL_OUT: "Gọi ra tư vấn",
  CALL_IN: "Khách gọi đến",
  MEETING: "Gặp trực tiếp",
  ZALO_NOTE: "Trao đổi Zalo",
};

interface CrmViewProps {
  onOpenProject: (projectId: string) => void;
}

export function CrmView({ onOpenProject }: CrmViewProps) {
  const {
    permissions,
    customers,
    interactions,
    addCustomer,
    updateCustomerStage,
    addInteraction,
    convertCustomerToProject,
  } = useAppStore();

  const [selectedId, setSelectedId] = useState<string>(customers[0]?.id ?? "");
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<LeadStage | "ALL">("ALL");
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newArea, setNewArea] = useState("80");
  const [newBudget, setNewBudget] = useState("2000");
  const [newSource, setNewSource] = useState("Facebook Ads");
  const [newReq, setNewReq] = useState("");

  const [logType, setLogType] = useState<InteractionType>("CALL_OUT");
  const [logSummary, setLogSummary] = useState("");
  const [logFollowUp, setLogFollowUp] = useState("");

  const filtered = customers.filter((c) => {
    const matchStage = stageFilter === "ALL" || c.stage === stageFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q);
    return matchStage && matchQuery;
  });

  const selectedCustomer =
    customers.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  const customerLogs = selectedCustomer
    ? interactions.filter((i) => i.customerId === selectedCustomer.id)
    : [];

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permissions.canManageCrm || !newName.trim() || !newPhone.trim()) return;
    addCustomer({
      fullName: newName.trim(),
      phone: newPhone.trim(),
      address: newAddress.trim() || "Chưa rõ địa chỉ đất",
      landAreaM2: Number(newArea) || 0,
      budgetMillion: Number(newBudget) || 0,
      leadSource: newSource,
      requirements: newReq.trim() || "Chưa ghi chú yêu cầu chi tiết",
    });
    setNewName("");
    setNewPhone("");
    setNewAddress("");
    setNewReq("");
    setShowAddForm(false);
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permissions.canManageCrm || !selectedCustomer || !logSummary.trim())
      return;
    addInteraction({
      customerId: selectedCustomer.id,
      type: logType,
      summary: logSummary.trim(),
      nextFollowUp: logFollowUp || undefined,
    });
    setLogSummary("");
    setLogFollowUp("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-tech text-2xl font-bold text-[#053b64]">
            Khách hàng &amp; Nhật ký Cuộc gọi
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Theo dõi tư vấn, nhu cầu chủ đầu tư và chuyển đổi sang công trình thi công.
          </p>
        </div>
        {permissions.canManageCrm && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0266b4] to-[#0ea5e9] px-4 py-2.5 text-sm font-semibold text-white shadow hover:brightness-110"
          >
            <UserPlus className="h-4 w-4" />
            {showAddForm ? "Đóng biểu mẫu" : "Thêm khách hàng"}
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {showAddForm && permissions.canManageCrm && (
          <motion.form
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={IOS_SPRING}
            onSubmit={handleCreateCustomer}
            className="tech-card grid grid-cols-1 gap-3 overflow-hidden rounded-[24px] border-[#0ea5e9]/40 bg-sky-50/40 p-5 md:grid-cols-3"
          >
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Họ tên khách hàng *"
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="Số điện thoại *"
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Địa chỉ khu đất dự kiến xây"
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              value={newArea}
              onChange={(e) => setNewArea(e.target.value)}
              placeholder="Diện tích đất (m2)"
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              value={newBudget}
              onChange={(e) => setNewBudget(e.target.value)}
              placeholder="Ngân sách dự kiến (triệu)"
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <select
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            >
              <option>Facebook Ads</option>
              <option>TikTok</option>
              <option>Website</option>
              <option>Khách cũ giới thiệu</option>
              <option>Hotline công ty</option>
            </select>
            <textarea
              value={newReq}
              onChange={(e) => setNewReq(e.target.value)}
              placeholder="Yêu cầu cụ thể (số tầng, công năng, phong cách, tiến độ mong muốn)..."
              rows={2}
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm md:col-span-2"
            />
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="submit"
              className="rounded-2xl bg-[#d99316] px-4 py-2.5 text-sm font-bold text-[#060d1a] hover:bg-[#fbc02d]"
            >
              Lưu hồ sơ khách
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Bộ lọc phễu + tìm kiếm */}
      <div
        className={`flex-col gap-2.5 md:flex md:flex-row md:items-center ${
          mobileShowDetail ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, số điện thoại, địa điểm khu đất..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm"
          />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {(["ALL", "NEW_LEAD", "CONSULTING", "SITE_SURVEY", "QUOTING", "WON"] as const).map(
            (st) => {
              const active = stageFilter === st;
              return (
                <motion.button
                  key={st}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setStageFilter(st)}
                  className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#060d1a] text-[#fbc02d]"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-[#0266b4]"
                  }`}
                >
                  {st === "ALL" ? "Tất cả" : LEAD_STAGE_META[st].label}
                </motion.button>
              );
            }
          )}
        </div>
      </div>

      {/* Master-Detail */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          className={`space-y-2.5 lg:col-span-5 lg:block ${
            mobileShowDetail ? "hidden lg:block" : "block"
          }`}
        >
          {filtered.map((c) => {
            const active = selectedCustomer?.id === c.id;
            const meta = LEAD_STAGE_META[c.stage];
            return (
              <motion.button
                key={c.id}
                whileTap={{ scale: 0.98 }}
                transition={IOS_SPRING}
                onClick={() => {
                  setSelectedId(c.id);
                  setMobileShowDetail(true);
                }}
                className={`w-full rounded-[22px] border p-4 text-left transition ${
                  active
                    ? "border-[#0266b4] bg-white shadow-md ring-1 ring-[#0ea5e9]/35"
                    : "border-slate-200/80 bg-white/90 hover:border-[#0266b4]/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#0b1628]">{c.fullName}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {c.phone} · {c.leadSource}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.color}`}
                    >
                      {meta.label}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400 lg:hidden" />
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                  {c.requirements}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                  <span>{c.landAreaM2} m²</span>
                  <span className="font-mono font-bold tabular-nums text-[#0266b4]">
                    ~{(c.budgetMillion / 1000).toFixed(2)} tỷ
                  </span>
                </div>
              </motion.button>
            );
          })}
          {filtered.length === 0 && (
            <div className="rounded-[22px] border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              Không có khách hàng phù hợp bộ lọc.
            </div>
          )}
        </div>

        {/* Chi tiết khách hàng */}
        <div
          className={`lg:col-span-7 lg:block ${
            mobileShowDetail ? "block" : "hidden lg:block"
          }`}
        >
          {selectedCustomer ? (
            <motion.div
              key={selectedCustomer.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={IOS_SPRING}
              className="tech-card space-y-5 rounded-[26px] p-5 md:p-6"
            >
              <button
                onClick={() => setMobileShowDetail(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 lg:hidden"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Quay lại danh sách khách
              </button>

              <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-tech text-xl font-bold text-[#053b64]">
                    {selectedCustomer.fullName}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <a
                      href={`tel:${selectedCustomer.phone.replace(/\s+/g, "")}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Gọi {selectedCustomer.phone}
                    </a>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#d99316]" />
                      {selectedCustomer.address}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    disabled={!permissions.canManageCrm}
                    value={selectedCustomer.stage}
                    onChange={(e) =>
                      updateCustomerStage(
                        selectedCustomer.id,
                        e.target.value as LeadStage
                      )
                    }
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                  >
                    {Object.entries(LEAD_STAGE_META).map(([key, val]) => (
                      <option key={key} value={key}>
                        {val.label}
                      </option>
                    ))}
                  </select>

                  {selectedCustomer.convertedProjectId ? (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() =>
                        onOpenProject(selectedCustomer.convertedProjectId!)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#060d1a] px-3.5 py-2 text-xs font-semibold text-[#fbc02d] hover:bg-slate-900"
                    >
                      <ArrowRightCircle className="h-3.5 w-3.5" />
                      Xem công trình
                    </motion.button>
                  ) : (
                    permissions.canManageCrm && (
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          const pid = convertCustomerToProject(
                            selectedCustomer.id
                          );
                          if (pid) onOpenProject(pid);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#d99316] px-3.5 py-2 text-xs font-bold text-[#060d1a] hover:bg-[#fbc02d]"
                      >
                        <ArrowRightCircle className="h-3.5 w-3.5" />
                        Chốt → Tạo công trình
                      </motion.button>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0266b4]">
                  Yêu cầu thiết kế &amp; thi công từ chủ nhà
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#0b1628]">
                  {selectedCustomer.requirements}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span>
                    Diện tích đất:{" "}
                    <strong>{selectedCustomer.landAreaM2} m²</strong>
                  </span>
                  <span>
                    Ngân sách:{" "}
                    <strong>
                      {selectedCustomer.budgetMillion.toLocaleString("vi-VN")} triệu
                    </strong>
                  </span>
                  <span>
                    Nguồn: <strong>{selectedCustomer.leadSource}</strong>
                  </span>
                </div>
              </div>

              {permissions.canManageCrm && (
                <form
                  onSubmit={handleAddLog}
                  className="space-y-3 rounded-2xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#053b64]">
                      Ghi nhanh nhật ký cuộc gọi / tư vấn
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(INTERACTION_LABELS) as InteractionType[]).map(
                        (t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setLogType(t)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                              logType === t
                                ? "bg-[#060d1a] text-[#fbc02d]"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {INTERACTION_LABELS[t]}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                  <textarea
                    required
                    value={logSummary}
                    onChange={(e) => setLogSummary(e.target.value)}
                    rows={2}
                    placeholder="Nội dung đã gọi tư vấn, yêu cầu thay đổi hoặc báo giá..."
                    className="w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs text-slate-600">
                      <Calendar className="h-3.5 w-3.5 text-[#0266b4]" />
                      Hẹn gọi lại:
                      <input
                        type="date"
                        value={logFollowUp}
                        onChange={(e) => setLogFollowUp(e.target.value)}
                        className="rounded-xl border border-slate-300 px-2.5 py-1 text-xs"
                      />
                    </label>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0266b4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#053b64]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Lưu nhật ký
                    </motion.button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                <h4 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Lịch sử cuộc gọi &amp; trao đổi ({customerLogs.length})
                </h4>
                {customerLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/75 p-3.5"
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white">
                      {log.type === "CALL_OUT" && (
                        <PhoneOutgoing className="h-3.5 w-3.5 text-emerald-700" />
                      )}
                      {log.type === "CALL_IN" && (
                        <PhoneIncoming className="h-3.5 w-3.5 text-[#0266b4]" />
                      )}
                      {(log.type === "MEETING" || log.type === "ZALO_NOTE") && (
                        <MessageSquareText className="h-3.5 w-3.5 text-[#d99316]" />
                      )}
                    </div>
                    <div className="flex-1 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-semibold text-[#0b1628]">
                          {INTERACTION_LABELS[log.type]} · {log.userName}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(log.createdAt).toLocaleString("vi-VN")}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-700">{log.summary}</p>
                      {log.nextFollowUp && (
                        <p className="mt-1.5 font-mono text-[11px] font-semibold text-[#0266b4]">
                          Nhắc gọi lại: {log.nextFollowUp}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                {customerLogs.length === 0 && (
                  <p className="text-xs text-slate-400">
                    Chưa có cuộc gọi nào được ghi nhận cho khách này.
                  </p>
                )}
              </div>
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
