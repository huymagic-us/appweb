"use client";

import React from "react";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";
import { AppStoreProvider } from "@/modules/core/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AnimateUIProvider tempo={0.95} checkAnimation="pop">
      <ReducedMotionConfig>
        <AppStoreProvider>{children}</AppStoreProvider>
      </ReducedMotionConfig>
    </AnimateUIProvider>
  );
}
