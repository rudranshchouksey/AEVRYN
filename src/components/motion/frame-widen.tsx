"use client";

import { useMotionTemplate, useScroll, useTransform } from "framer-motion";
import * as motion from "framer-motion/m";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";
import { useRef, type ReactNode } from "react";
import { useMediaQuery } from "@/lib/hooks/use-media-query";

/**
 * Section whose frame widens to full bleed as it rises into view — the
 * "cut to wide" between chapters. Scroll-linked (no pinning, no hijacking):
 * the frame is fully open by the time the section's top reaches the upper
 * fifth of the viewport. Under reduced motion the frame is open from the start.
 */
export function FrameWiden({ children, className, ...rest }: { children: ReactNode; className?: string } & React.AriaAttributes & { id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();
  const wide = useMediaQuery("(min-width: 48rem)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.2"] });
  // Under reduced motion the ranges collapse to zero: the frame is simply open.
  // (Keeping the style bound — rather than removing it — guarantees Framer
  // overwrites any value it already applied before the preference was known.)
  const inset = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : wide ? 5 : 3, 0]);
  const radius = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : wide ? 28 : 16, 0]);
  const clipPath = useMotionTemplate`inset(0% ${inset}% 0% ${inset}% round ${radius}px)`;

  return (
    <motion.section ref={ref} style={{ clipPath }} className={className} {...rest}>
      {children}
    </motion.section>
  );
}
