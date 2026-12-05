"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@animate-ui/react/primitives/buttons/button";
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
import {
  blur,
  scale,
  spring,
  transition,
  useShouldReduceMotion,
  useTempoTransition,
} from "../core/motion";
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

  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelType, setNewChannelType] =
    useState<ChannelType>("DEPARTMENT");

  const fileRef = useRef<HTMLInputElement>(null);
  const canManageChat = permissions.canManageChat;
  const reduceMotion = useShouldReduceMotion();
  const popSpring = useTempoTransition(spring.pop);
  const disclosureTween = useTempoTransition(transition.disclosure);
  const dismissTween = useTempoTransition(transition.dismiss);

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
          <h1 className="font-tech text-2xl font-bold text-[#053b64]">
            Trao đổi Nội bộ &amp; Nhóm Công trình
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Nhắn tin theo công trình, gửi/tải ảnh và file Word, Excel, PDF trực tiếp.
          </p>
        </div>

        {canManageChat && (
          <Button
            type="button"
            hoverScale={1}
            tapScale={scale.press}
            onClick={() => setShowNewChannel((v) => !v)}
            className="focus-ring inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 self-start rounded-xl bg-[#071121] px-4 py-2 text-xs font-semibold text-[#fbc02d] shadow-xs transition-colors hover:bg-slate-900"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden={true} />
            {showNewChannel ? "Đóng" : "Tạo nhóm chat mới"}
          </Button>
        )}
      </div>

      <AnimatePresence>
        {showNewChannel && canManageChat && (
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
            onSubmit={handleCreateChannel}
            className="swiss-card flex flex-wrap items-end gap-2.5 overflow-hidden rounded-2xl border-[#0266b4]/30 bg-sky-50/40 p-4"
          >
            <div className="min-w-[200px] flex-1">
              <label
                htmlFor="new-channel-name"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Tên nhóm chat mới *
              </label>
              <input
                id="new-channel-name"
                required
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="VD: Nhóm Vật tư - Nghiệm thu"
                className="focus-ring min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="new-channel-type"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Loại kênh
              </label>
              <select
                id="new-channel-type"
                value={newChannelType}
                onChange={(e) =>
                  setNewChannelType(e.target.value as ChannelType)
                }
                className="focus-ring min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="DEPARTMENT">Nhóm phòng ban</option>
                <option value="PROJECT">Nhóm công trình</option>
                <option value="GENERAL">Thông báo chung</option>
              </select>
            </div>
            <Button
              type="submit"
              hoverScale={1}
              tapScale={scale.press}
              className="focus-ring min-h-[42px] cursor-pointer rounded-xl bg-[#0266b4] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#053b64]"
            >
              Tạo nhóm
            </Button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="swiss-card grid h-[calc(100vh-250px)] min-h-[480px] grid-cols-1 overflow-hidden rounded-3xl md:grid-cols-12">
        {/* Danh sách kênh */}
        <div
          className={`border-r border-slate-200 bg-slate-50/90 p-3.5 md:col-span-4 md:block ${
            mobileShowChat ? "hidden" : "block"
          }`}
        >
          <p className="mb-2.5 px-2 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Kênh dự án &amp; điều hành ({channels.length})
          </p>
          <div className="space-y-1.5">
            {channels.map((ch) => {
              const count = messages.filter((m) => m.channelId === ch.id).length;
              const isSelected = ch.id === activeChannel?.id;
              return (
                <div
                  key={ch.id}
                  className={`flex min-h-[44px] items-center justify-between gap-1 rounded-2xl px-3 py-2 text-xs transition-colors ${
                    isSelected
                      ? "bg-[#071121] font-semibold text-[#fbc02d] shadow-sm"
                      : "text-slate-700 hover:bg-sky-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChannelId(ch.id);
                      setMobileShowChat(true);
                    }}
                    className="focus-ring flex min-h-[36px] min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg text-left"
                  >
                    <Hash
                      className="h-3.5 w-3.5 shrink-0 opacity-80"
                      aria-hidden={true}
                    />
                    <span className="truncate">{ch.name}</span>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        isSelected
                          ? "bg-sky-500/25 text-sky-100"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {count}
                    </span>
                    {canManageChat && ch.id !== "ch-general" && (
                      <button
                        type="button"
                        onClick={() => deleteChatChannel(ch.id)}
                        aria-label={`Xóa nhóm chat ${ch.name}`}
                        className="focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-rose-400 transition-colors hover:bg-rose-500/20 hover:text-rose-200"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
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
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileShowChat(false)}
                aria-label="Quay lại danh sách kênh chat"
                className="focus-ring flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 md:hidden"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden={true} />
              </button>
              <Hash className="h-4 w-4 text-[#0266b4]" aria-hidden={true} />
              <h2 className="text-sm font-bold text-[#053b64]">
                {activeChannel?.name}
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-600">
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
                  initial={{
                    opacity: 0,
                    transform: reduceMotion
                      ? "none"
                      : `translateY(8px) scale(${scale.toast})`,
                  }}
                  animate={{
                    opacity: 1,
                    transform: "translateY(0px) scale(1)",
                    transition: popSpring,
                  }}
                  className={`group flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] text-slate-600">
                    <span className="font-semibold text-slate-800">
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
                        aria-label="Xóa đoạn chat này"
                        className="focus-ring flex h-6 w-6 cursor-pointer items-center justify-center rounded text-slate-500 opacity-80 transition-colors hover:bg-rose-50 hover:text-rose-700 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden={true} />
                      </button>
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isMe
                        ? "rounded-br-sm bg-gradient-to-br from-[#053b64] to-[#0266b4] text-white shadow-sm"
                        : "rounded-bl-sm border border-slate-200 bg-slate-100 text-[#0f172a]"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.attachmentDataUrl && (
                      <img
                        src={msg.attachmentDataUrl}
                        alt="Ảnh đính kèm"
                        className="mt-2 max-h-56 rounded-xl object-cover"
                      />
                    )}
                    {msg.attachmentFile && fileKind && (
                      <div
                        className={`mt-2 flex items-center justify-between gap-3 rounded-xl border p-2.5 text-xs ${
                          isMe
                            ? "border-white/25 bg-white/10 text-white"
                            : "border-slate-200 bg-white text-[#0f172a]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText
                            className="h-4 w-4 shrink-0 text-[#fbc02d]"
                            aria-hidden={true}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">
                              {msg.attachmentFile.name}
                            </p>
                            <p className="text-[11px] opacity-85">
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
                          aria-label={`Tải ${msg.attachmentFile.name}`}
                          className={`focus-ring inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            isMe
                              ? "bg-[#fbc02d] text-[#071121]"
                              : "bg-sky-50 text-[#0266b4]"
                          }`}
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden={true} />
                          Tải
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {channelMessages.length === 0 && (
              <p className="text-center text-xs text-slate-600">
                Chưa có tin nhắn nào trong kênh này. Hãy bắt đầu trao đổi!
              </p>
            )}
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-slate-200 bg-slate-50 px-4 py-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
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
                  className="focus-ring min-h-[30px] shrink-0 cursor-pointer rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0266b4] hover:text-[#0266b4]"
                >
                  @{u.fullName}
                </button>
              ))}
          </div>

          {(attachmentImg || attachmentFile) && (
            <div className="flex items-center gap-2 border-t border-slate-200 bg-sky-50/70 px-4 py-2">
              {attachmentImg ? (
                <img
                  src={attachmentImg}
                  alt="Preview"
                  className="h-12 w-12 rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#071121] text-[#fbc02d]">
                  <FileText className="h-5 w-5" aria-hidden={true} />
                </div>
              )}
              <span className="flex-1 truncate text-xs font-medium text-slate-800">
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
                aria-label="Xóa tệp đính kèm"
                className="focus-ring flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" aria-hidden={true} />
              </button>
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-slate-200 p-3.5"
          >
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPTED_CHAT_FILES}
              onChange={handleAttachAnything}
              className="hidden"
            />
            <Button
              type="button"
              hoverScale={1}
              tapScale={scale.press}
              onClick={() => fileRef.current?.click()}
              aria-label="Đính kèm ảnh hoặc file Word, Excel, PDF"
              className="focus-ring flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-300 text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Paperclip className="h-4 w-4" aria-hidden={true} />
            </Button>
            <input
              aria-label="Nội dung tin nhắn"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Nhắn hoặc gửi Word/Excel/PDF vào #${activeChannel?.name ?? ""}...`}
              className="focus-ring min-h-[44px] flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm"
            />
            <Button
              type="submit"
              hoverScale={1}
              tapScale={scale.press}
              aria-label="Gửi tin nhắn"
              className="focus-ring inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full bg-[#0266b4] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#053b64]"
            >
              <Send className="h-4 w-4" aria-hidden={true} />
              <span className="hidden sm:inline">Gửi</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
