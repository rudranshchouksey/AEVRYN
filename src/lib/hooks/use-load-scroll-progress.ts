"use client";

import { useScroll, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotionSafe } from "./use-reduced-motion-safe";

/**
 * Scroll progress (0→1) for an element that may already be on screen at
 * load: starts at 0 on load wherever the element sits, and reaches 1 after
 * `spanVh` of a viewport of scrolling. (Element offsets would begin part-way
 * through for above-the-fold visuals.) Returns 1 under reduced motion.
 * Extracted from the Stage 4 wireframe / countdown fixes.
 */
export function useLoadScrollProgress(ref: RefObject<HTMLElement | null>, { startVh = 0.8, spanVh = 0.7 } = {}): MotionValue<number> {
  const reduce = useReducedMotionSafe();
  const range = useRef({ start: 0, span: 600 });
  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      range.current = { start: Math.max(0, top - window.innerHeight * startVh), span: window.innerHeight * spanVh };
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [ref, startVh, spanVh]);
  const { scrollY } = useScroll();
  return useTransform(scrollY, (y) => (reduce ? 1 : Math.min(1, Math.max(0, (y - range.current.start) / range.current.span))));
}
