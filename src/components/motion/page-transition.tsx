"use client";

import * as motion from "framer-motion/m";
import { useEffect, type ReactNode } from "react";
import { transition } from "@/lib/motion";

/*
 * Route entrance, used by src/app/template.tsx (which re-mounts on every
 * navigation). The very first load is NOT animated — content is visible in
 * the server HTML immediately (good for LCP and no-JS); only subsequent
 * client navigations fade and settle in.
 *
 * `hasNavigated` is client-only state: it is never read on the server
 * (so server output is always the visible state) and only written in an
 * effect after the first page has hydrated.
 */
let hasNavigated = false;

export function PageTransition({ children }: { children: ReactNode }) {
  const animateIn = typeof window !== "undefined" && hasNavigated;

  useEffect(() => {
    hasNavigated = true;
  }, []);

  return (
    <motion.div initial={animateIn ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={transition.page}>
      {children}
    </motion.div>
  );
}
