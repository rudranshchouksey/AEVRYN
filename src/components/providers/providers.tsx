"use client";

import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "./theme-provider";

/**
 * reducedMotion="user": Framer Motion disables transform/layout animation for
 * visitors with prefers-reduced-motion, keeping opacity fades only.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
}
