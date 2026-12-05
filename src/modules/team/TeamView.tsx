"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Phone,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { IOS_SPRING } from "../core/motion";
import { useAppStore } from "../core/store";
import { ROLE_META, UserRole } from "../core/types";

export function TeamView() {
  const { users, currentUser, permissions, addUser, deleteUser } =
    useAppStore();

  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("ENGINEER");
  const [title, setTitle] = useState("");

  if (!permissions.canManageMembers) {
    return (
      <div className="tech-card rounded-[24px] p-6 text-center text-sm text-slate-600">
        Chỉ Quản trị viên mới có quyền thêm mới hoặc xóa thành viên.
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    addUser({
      fullName: fullName.trim(),
      phone: phone.trim(),
      role,
      title: title.trim() || ROLE_META[role].label,
    });
    setFullName("");
    setPhone("");
    setTitle("");
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-tech text-2xl font-bold text-[#053b64]">
            Quản lý Thành viên ({users.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Quyền Quản trị viên: Thêm mới hoặc xóa nhân sự thuộc 4 phòng ban và gán quyền truy cập.
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0266b4] to-[#0ea5e9] px-4 py-2.5 text-sm font-semibold text-white shadow hover:brightness-110"
        >
          <UserPlus className="h-4 w-4" />
          {showForm ? "Đóng biểu mẫu" : "Thêm thành viên mới"}
        </motion.button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -8 }}
            transition={IOS_SPRING}
            onSubmit={handleSubmit}
            className="tech-card grid grid-cols-1 gap-3 overflow-hidden rounded-[24px] border-[#0ea5e9]/40 bg-sky-50/40 p-5 md:grid-cols-4"
          >
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Họ tên thành viên *"
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Số điện thoại *"
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium"
            >
              <option value="ADMIN">Phòng Quản trị</option>
              <option value="SALES">Phòng Marketing &amp; Sale</option>
              <option value="ENGINEER">Phòng Thiết kế &amp; Kỹ sư</option>
              <option value="SITE_TEAM">Phòng Thi công (Công trường)</option>
            </select>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Chức danh (VD: Kỹ sư giám sát)"
              className="rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <div className="flex items-center justify-between gap-3 md:col-span-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#0266b4]">
                <ShieldCheck className="h-4 w-4" />
                Quyền áp dụng: <strong>{ROLE_META[role].permissions.permissionSummary}</strong>
              </span>
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="submit"
                className="rounded-2xl bg-[#d99316] px-5 py-2.5 text-sm font-bold text-[#060d1a] hover:bg-[#fbc02d]"
              >
                Tạo thành viên
              </motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {users.map((u) => {
          const meta = ROLE_META[u.role];
          const isSelf = u.id === currentUser.id;
          return (
            <motion.div
              key={u.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={IOS_SPRING}
              className="tech-card flex flex-col justify-between gap-3 rounded-[24px] p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#060d1a] font-tech text-sm font-bold text-[#fbc02d]">
                    {u.fullName
                      .split(" ")
                      .slice(-2)
                      .map((w) => w[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="font-semibold text-[#053b64]">
                      {u.fullName}
                    </p>
                    <p className="text-xs text-slate-500">{u.title}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
              </div>

              <div className="space-y-1.5 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#0266b4]" />
                  {u.department}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-emerald-700" />
                  {u.phone}
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-[#053b64]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#d99316]" />
                  {meta.permissions.permissionSummary}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                {isSelf ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <UserCheck className="h-3.5 w-3.5" />
                    Đang đăng nhập
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">
                    Thành viên hoạt động
                  </span>
                )}
                {!isSelf && (
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    onClick={() => deleteUser(u.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa
                  </motion.button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
