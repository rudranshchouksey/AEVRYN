"use client";

import { useEffect, type ReactNode } from "react";

/*
 * Route entrance, used by src/app/(site)/template.tsx (which re-mounts on
 * every navigation) and the 404 page. The very first load is NOT animated — content is visible in
 * the server HTML immediately (good for LCP and no-JS); only subsequent
 * client navigations fade and settle in (CSS, .page-enter).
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

  return <div className={animateIn ? "page-enter" : undefined}>{children}</div>;
}
