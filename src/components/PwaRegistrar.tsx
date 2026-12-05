"use client";

import { useEffect } from "react";

export function PwaRegistrar() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Bỏ qua nếu môi trường chặn Service Worker
      });
    }
  }, []);
  return null;
}
