"use client";

import { useReducedMotion } from "framer-motion";
import { useIsClient } from "./use-media-query";

/**
 * Hydration-safe reduced-motion preference.
 *
 * Framer's useReducedMotion can report `true` on the client's very first
 * render, while the server (which can't know the preference) rendered the
 * motion version — branching markup on it causes a hydration mismatch.
 * This returns `false` through hydration, then the real preference.
 * Use it wherever the preference changes rendered markup, not just motion.
 */
export function useReducedMotionSafe(): boolean {
  const reduce = useReducedMotion();
  const isClient = useIsClient();
  return isClient && !!reduce;
}
