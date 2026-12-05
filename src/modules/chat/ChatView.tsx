"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Download,
  FileText,
  Hash,
  Paperclip,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import {
  ACCEPTED_CHAT_FILES,
  detectFileKindLabel,
  readFileAsDataUrl,
  triggerFileDownload,
} from "../core/fileUtils";
import { compressImageToDataUrl } from "../core/imageUtils";
import { IOS_SPRING } from "../core/motion";
import { useAppStore } from "../core/store";
import { ChannelType, ChatFileAttachment, ROLE_META } from "../core/types";

export function ChatView() {
  const {
    channels,
    messages,
    currentUser,
    permissions,
    users,
    createChatChannel,
    deleteChatChannel,
    deleteChatMessage,
    sendChatMessage,
  } = useAppStore();

  const [activeChannelId, setActiveChannelId] = useState(
    channels[1]?.id ?? channels[0]?.id ?? ""
  );
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [text, setText] = useState("");
  const [attachmentImg, setAttachmentImg] = useState<string | undefined>(
    undefined
  );
  const [attachmentFile, setAttachmentFile] = useState<
    ChatFileAttachment | undefined
  >(undefined);

  // Form tạo nhóm chat mới (chỉ Quản trị)
  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelType, setNewChannelType] =
    useState<ChannelType>("DEPARTMENT");

  const fileRef = useRef<HTMLInputElement>(null);
  const canManageChat = permissions.canManageChat;

  const activeChannel =
    channels.find((c) => c.id === activeChannelId) ?? channels[0];

  const channelMessages = messages.filter(
    (m) => m.channelId === activeChannel?.id
  );

  const handleAttachAnything = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith("image/")) {
      const dataUrl = await compressImageToDataUrl(file, 1024, 0.7);
      setAttachmentImg(dataUrl);
      setAttachmentFile(undefined);
    } else {
      const parsed = await readFileAsDataUrl(file);
      setAttachmentFile(parsed);
      setAttachmentImg(undefined);
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageChat || !newChannelName.trim()) return;
    const id = createChatChannel({
      name: newChannelName.trim(),
      type: newChannelType,
    });
    setNewChannelName("");
    setShowNewChannel(false);
    if (id) {
      setActiveChannelId(id);
      setMobileShowChat(true);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChannel || (!text.trim() && !attachmentImg && !attachmentFile))
      return;
    const fallbackText = attachmentFile
      ? `Đã gửi tài liệu: ${attachmentFile.name}`
      : "(Đã gửi ảnh đính kèm)";
    sendChatMessage({
      channelId: activeChannel.id,
      content: text.trim() || fallbackText,
      attachmentDataUrl: attachmentImg,
      attachmentFile,
    });
    setText("");
    setAttachmentImg(undefined);
    setAttachmentFile(undefined);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-tech text-2xl font-bold text-[#053b64]">
            Trao đổi Nội bộ &amp; Nhóm Công trình
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Nhắn tin theo công trình, gửi/tải ảnh và file Word, Excel, PDF trực tiếp.
          </p>
        </div>

        {canManageChat && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowNewChannel((v) => !v)}
            className="inline-flex items-center gap-1.5 self-start rounded-2xl bg-[#060d1a] px-3.5 py-2 text-xs font-semibold text-[#fbc02d] shadow-xs hover:bg-slate-900"
          >
            <Plus className="h-3.5 w-3.5" />
            {showNewChannel ? "Đóng" : "Tạo nhóm chat mới"}
          </motion.button>
        )}
      </div>

      {showNewChannel && canManageChat && (
        <form
          onSubmit={handleCreateChannel}
          className="tech-card flex flex-wrap items-center gap-2 rounded-2xl border-[#0ea5e9]/40 bg-sky-50/40 p-3.5"
        >
          <input
            required
            value={newChannelName}
            onChange={(e) => setNewChannelName(e.target.value)}
            placeholder="Tên nhóm chat mới (VD: Nhóm Vật tư - Nghiệm thu)..."
            className="min-w-[200px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs"
          />
          <select
            value={newChannelType}
            onChange={(e) => setNewChannelType(e.target.value as ChannelType)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
          >
            <option value="DEPARTMENT">Nhóm phòng ban</option>
            <option value="PROJECT">Nhóm công trình</option>
            <option value="GENERAL">Thông báo chung</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#0266b4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#053b64]"
          >
            Tạo nhóm
          </button>
        </form>
      )}

      <div className="tech-card grid h-[calc(100vh-250px)] min-h-[470px] grid-cols-1 overflow-hidden rounded-[26px] md:grid-cols-12">
        {/* Danh sách kênh */}
        <div
          className={`border-r border-slate-200/80 bg-slate-50/80 p-3.5 md:col-span-4 md:block ${
            mobileShowChat ? "hidden" : "block"
          }`}
        >
          <p className="mb-2.5 px-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Kênh dự án &amp; điều hành ({channels.length})
          </p>
          <div className="space-y-1.5">
            {channels.map((ch) => {
              const count = messages.filter((m) => m.channelId === ch.id).length;
              const isSelected = ch.id === activeChannel?.id;
              return (
                <div
                  key={ch.id}
                  className={`flex items-center justify-between gap-1 rounded-2xl px-3 py-2 text-xs transition ${
                    isSelected
                      ? "bg-[#060d1a] font-semibold text-[#fbc02d] shadow-sm"
                      : "text-slate-700 hover:bg-sky-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChannelId(ch.id);
                      setMobileShowChat(true);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <Hash className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{ch.name}</span>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        isSelected
                          ? "bg-sky-500/20 text-sky-200"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {count}
                    </span>
                    {canManageChat && ch.id !== "ch-general" && (
                      <button
                        type="button"
                        onClick={() => deleteChatChannel(ch.id)}
                        title="Xóa nhóm chat"
                        className="rounded-lg p-1 text-rose-400 hover:bg-rose-500/20 hover:text-rose-200"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Khung tin nhắn */}
        <div
          className={`flex h-full flex-col bg-white md:col-span-8 md:flex ${
            mobileShowChat ? "flex" : "hidden"
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMobileShowChat(false)}
                className="rounded-full bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 md:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <Hash className="h-4 w-4 text-[#0266b4]" />
              <h3 className="text-sm font-bold text-[#053b64]">
                {activeChannel?.name}
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">
              Hỗ trợ Word, Excel, PDF &amp; Ảnh
            </span>
          </div>

          <div className="flex-1 space-y-3.5 overflow-y-auto p-4 md:p-5">
            {channelMessages.map((msg) => {
              const isMe = msg.senderId === currentUser.id;
              const roleMeta = ROLE_META[msg.senderRole];
              const fileKind = msg.attachmentFile
                ? detectFileKindLabel(msg.attachmentFile.name)
                : null;
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={IOS_SPRING}
                  className={`group flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {msg.senderName}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[9px] font-semibold ${roleMeta.badgeClass}`}
                    >
                      {roleMeta.label}
                    </span>
                    <span>
                      {new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {canManageChat && (
                      <button
                        type="button"
                        onClick={() => deleteChatMessage(msg.id)}
                        title="Xóa đoạn chat này"
                        className="rounded p-0.5 text-slate-400 opacity-70 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-[20px] px-4 py-2.5 text-sm leading-relaxed ${
                      isMe
                        ? "rounded-br-md bg-gradient-to-br from-[#053b64] to-[#0266b4] text-white shadow-sm"
                        : "rounded-bl-md border border-slate-200/80 bg-slate-100/80 text-[#0b1628]"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.attachmentDataUrl && (
                      <img
                        src={msg.attachmentDataUrl}
                        alt="Ảnh đính kèm"
                        className="mt-2 max-h-56 rounded-2xl object-cover"
                      />
                    )}
                    {msg.attachmentFile && fileKind && (
                      <div
                        className={`mt-2 flex items-center justify-between gap-3 rounded-xl border p-2.5 text-xs ${
                          isMe
                            ? "border-white/20 bg-white/10 text-white"
                            : "border-slate-200 bg-white text-[#0b1628]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-[#fbc02d]" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">
                              {msg.attachmentFile.name}
                            </p>
                            <p className="text-[10px] opacity-75">
                              {fileKind.label} · {msg.attachmentFile.sizeKb} KB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            triggerFileDownload(
                              msg.attachmentFile!.dataUrl,
                              msg.attachmentFile!.name
                            )
                          }
                          className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                            isMe
                              ? "bg-[#fbc02d] text-[#060d1a]"
                              : "bg-sky-50 text-[#0266b4]"
                          }`}
                        >
                          <Download className="h-3 w-3" />
                          Tải
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {channelMessages.length === 0 && (
              <p className="text-center text-xs text-slate-400">
                Chưa có tin nhắn nào trong kênh này. Hãy bắt đầu trao đổi!
              </p>
            )}
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-slate-200/80 bg-slate-50/70 px-4 py-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Tag:
            </span>
            {users
              .filter((u) => u.id !== currentUser.id)
              .map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() =>
                    setText((prev) => `${prev ? prev + " " : ""}@${u.fullName} `)
                  }
                  className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 hover:border-[#0266b4] hover:text-[#0266b4]"
                >
                  @{u.fullName}
                </button>
              ))}
          </div>

          {(attachmentImg || attachmentFile) && (
            <div className="flex items-center gap-2 border-t border-slate-200 bg-sky-50/60 px-4 py-2">
              {attachmentImg ? (
                <img
                  src={attachmentImg}
                  alt="Preview"
                  className="h-12 w-12 rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#060d1a] text-[#fbc02d]">
                  <FileText className="h-5 w-5" />
                </div>
              )}
              <span className="flex-1 truncate text-xs text-slate-700">
                {attachmentFile
                  ? `${attachmentFile.name} (${attachmentFile.sizeKb} KB)`
                  : "Đã đính kèm ảnh (đã nén nhẹ)"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setAttachmentImg(undefined);
                  setAttachmentFile(undefined);
                }}
                className="rounded-lg p-1 text-rose-600 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-slate-200/80 p-3.5"
          >
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPTED_CHAT_FILES}
              onChange={handleAttachAnything}
              className="hidden"
            />
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={() => fileRef.current?.click()}
              title="Đính kèm ảnh hoặc file Word, Excel, PDF"
              className="rounded-full border border-slate-300 p-2.5 text-slate-600 hover:bg-slate-50"
            >
              <Paperclip className="h-4 w-4" />
            </motion.button>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Nhắn hoặc gửi Word/Excel/PDF vào #${activeChannel?.name ?? ""}...`}
              className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm focus:border-[#0266b4] focus:outline-none"
            />
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0266b4] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#053b64]"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Gửi</span>
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
}
