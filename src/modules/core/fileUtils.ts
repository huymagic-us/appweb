export const ACCEPTED_DOCUMENT_TYPES =
  ".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export const ACCEPTED_CHAT_FILES = `image/*,${ACCEPTED_DOCUMENT_TYPES}`;

export function readFileAsDataUrl(file: File): Promise<{
  name: string;
  sizeKb: number;
  mimeType: string;
  dataUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc file"));
    reader.onload = () => {
      resolve({
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        mimeType: file.type || "application/octet-stream",
        dataUrl: String(reader.result),
      });
    };
    reader.readAsDataURL(file);
  });
}

export function triggerFileDownload(
  dataUrl: string | undefined,
  fileName: string,
  fallbackDescription?: string
) {
  const anchor = document.createElement("a");
  if (dataUrl) {
    anchor.href = dataUrl;
  } else {
    // Với tài liệu mẫu khởi tạo sẵn chưa upload file nhị phân, tạo file mô tả để tải thử
    const content =
      fallbackDescription ||
      `Tài liệu mẫu: ${fileName}\nHệ thống Xây Dựng Cửu Long`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    anchor.href = URL.createObjectURL(blob);
  }
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function detectFileKindLabel(fileName: string): {
  label: string;
  badgeClass: string;
} {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) {
    return {
      label: "WORD",
      badgeClass: "bg-blue-100 text-blue-800 border border-blue-200",
    };
  }
  if (lower.endsWith(".xls") || lower.endsWith(".xlsx")) {
    return {
      label: "EXCEL",
      badgeClass: "bg-emerald-100 text-emerald-800 border border-emerald-200",
    };
  }
  if (lower.endsWith(".pdf")) {
    return {
      label: "PDF",
      badgeClass: "bg-rose-100 text-rose-800 border border-rose-200",
    };
  }
  return {
    label: "FILE",
    badgeClass: "bg-slate-200 text-slate-800",
  };
}
