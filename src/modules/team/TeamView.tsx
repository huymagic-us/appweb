"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@animate-ui/react/primitives/buttons/button";
import {
  Phone,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  blur,
  scale,
  spring,
  transition,
  useTempoTransition,
} from "../core/motion";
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

  const reflowSpring = useTempoTransition(spring.reflow);
  const disclosureTween = useTempoTransition(transition.disclosure);
  const dismissTween = useTempoTransition(transition.dismiss);

  if (!permissions.canManageMembers) {
    return (
      <div className="swiss-card rounded-3xl p-6 text-center text-sm text-slate-700">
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
          <h1 className="font-tech text-2xl font-bold text-[#053b64]">
            Quản lý Thành viên ({users.length})
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Quyền Quản trị viên: Thêm mới hoặc xóa nhân sự thuộc 4 phòng ban và gán quyền truy cập.
          </p>
        </div>

        <Button
          type="button"
          hoverScale={1}
          tapScale={scale.press}
          onClick={() => setShowForm((v) => !v)}
          className="focus-ring inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0266b4] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#05528f]"
        >
          <UserPlus className="h-4 w-4" aria-hidden={true} />
          {showForm ? "Đóng biểu mẫu" : "Thêm thành viên mới"}
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0, filter: blur.disclosure }}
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
            onSubmit={handleSubmit}
            className="swiss-card grid grid-cols-1 gap-3.5 overflow-hidden rounded-2xl border-[#0266b4]/30 bg-sky-50/40 p-5 md:grid-cols-4"
          >
            <div>
              <label
                htmlFor="member-name"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Họ tên thành viên *
              </label>
              <input
                id="member-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="member-phone"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Số điện thoại *
              </label>
              <input
                id="member-phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0909..."
                className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="member-role"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Phòng ban &amp; Quyền
              </label>
              <select
                id="member-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium"
              >
                <option value="ADMIN">Phòng Quản trị</option>
                <option value="SALES">Phòng Marketing &amp; Sale</option>
                <option value="ENGINEER">Phòng Thiết kế &amp; Kỹ sư</option>
                <option value="SITE_TEAM">Phòng Thi công (Công trường)</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="member-title"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Chức danh
              </label>
              <input
                id="member-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Kỹ sư giám sát"
                className="focus-ring min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#0266b4]">
                <ShieldCheck className="h-4 w-4" aria-hidden={true} />
                Quyền áp dụng:{" "}
                <strong>{ROLE_META[role].permissions.permissionSummary}</strong>
              </span>
              <Button
                type="submit"
                hoverScale={1}
                tapScale={scale.press}
                className="focus-ring min-h-[44px] cursor-pointer rounded-xl bg-[#fbc02d] px-5 py-2.5 text-sm font-bold text-[#071121] transition-colors hover:bg-[#e5a823]"
              >
                Tạo thành viên
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {users.map((u) => {
          const meta = ROLE_META[u.role];
          const isSelf = u.id === currentUser.id;
          return (
            <motion.article
              key={u.id}
              layout
              transition={reflowSpring}
              className="swiss-card flex flex-col justify-between gap-3 rounded-3xl p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#071121] font-tech text-sm font-bold text-[#fbc02d]">
                    {u.fullName
                      .split(" ")
                      .slice(-2)
                      .map((w) => w[0])
                      .join("")}
                  </div>
                  <div>
                    <h2 className="font-semibold text-[#053b64]">
                      {u.fullName}
                    </h2>
                    <p className="text-xs text-slate-600">{u.title}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
              </div>

              <div className="space-y-1.5 rounded-2xl bg-slate-50 p-3 text-xs text-slate-700">
                <p className="flex items-center gap-1.5">
                  <Users
                    className="h-3.5 w-3.5 text-[#0266b4]"
                    aria-hidden={true}
                  />
                  {u.department}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone
                    className="h-3.5 w-3.5 text-emerald-700"
                    aria-hidden={true}
                  />
                  {u.phone}
                </p>
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#053b64]">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-[#d99316]"
                    aria-hidden={true}
                  />
                  {meta.permissions.permissionSummary}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                {isSelf ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <UserCheck className="h-3.5 w-3.5" aria-hidden={true} />
                    Đang đăng nhập
                  </span>
                ) : (
                  <span className="text-xs text-slate-600">
                    Thành viên hoạt động
                  </span>
                )}
                {!isSelf && (
                  <Button
                    type="button"
                    hoverScale={1}
                    tapScale={scale.press}
                    onClick={() => deleteUser(u.id)}
                    aria-label={`Xóa thành viên ${u.fullName}`}
                    className="focus-ring inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
                    Xóa
                  </Button>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
