"use client";

import { useScroll, useTransform } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef } from "react";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

/*
 * Marketing opening visual: a momentum line drawn across the full width as
 * the visitor scrolls through the opening — rising, with markers where
 * decisions were made. No axis values: a shape, not a claim.
 */
const d = "M0 250 C 120 248, 200 236, 300 214 S 470 196, 560 160 S 720 118, 820 96 S 940 52, 1000 30";
const marks = [
  [300, 214],
  [560, 160],
  [820, 96],
] as const;

export function MomentumLine() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "end 0.25"] });
  const length = useTransform(scrollYProgress, (p) => (reduce ? 1 : Math.min(1, 0.08 + p * 1.1)));
  const m0 = useTransform(length, [0.25, 0.32], [0, 1]);
  const m1 = useTransform(length, [0.52, 0.6], [0, 1]);
  const m2 = useTransform(length, [0.78, 0.86], [0, 1]);
  const markOpacity = [m0, m1, m2];

  return (
    <div ref={ref} aria-hidden="true" className="relative">
      <svg viewBox="0 0 1000 280" preserveAspectRatio="none" className="h-[clamp(9rem,22vw,18rem)] w-full overflow-visible">
        {[70, 140, 210].map((y) => (
          <line key={y} x1="0" x2="1000" y1={y} y2={y} stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <motion.path d={d} fill="none" stroke="var(--emphasis)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ pathLength: length }} />
        {marks.map(([x, y], i) => (
          <motion.g key={x} style={{ opacity: markOpacity[i] }}>
            <line x1={x} x2={x} y1={y} y2="280" stroke="var(--creative)" strokeWidth="1" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
            <circle cx={x} cy={y} r="7" fill="var(--creative)" />
          </motion.g>
        ))}
      </svg>
    </div>
  );
}
