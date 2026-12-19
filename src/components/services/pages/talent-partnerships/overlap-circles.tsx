"use client";

import { useScroll, useTransform } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef } from "react";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

/*
 * Talent opening visual: Brand, Creator and Audience drift together as the
 * page scrolls until they overlap — and the shared centre is labelled "Fit".
 * Filled, overlapping circles (not rings). Reduced motion: shown overlapped.
 */
export function OverlapCircles({ highlight }: { highlight?: readonly ("brand" | "creator" | "audience")[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "center 0.4"] });
  const p = useTransform(scrollYProgress, (v) => (reduce || highlight ? 1 : v));
  const spread = useTransform(p, [0, 1], [70, 0]);
  const negSpread = useTransform(spread, (v) => -v);
  const fit = useTransform(p, [0.7, 1], [0, 1]);
  const on = (k: "brand" | "creator" | "audience") => !highlight || highlight.includes(k);

  return (
    <div ref={ref} aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[30rem]">
      <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible">
        <motion.g style={{ x: negSpread, y: negSpread }}>
          <circle cx="160" cy="165" r="105" className="transition-opacity duration-500" fill="var(--color-ivory)" opacity={on("brand") ? 0.95 : 0.35} />
          <text x="96" y="120" className="fill-ink font-sans text-[13px] tracking-[0.2em] uppercase">Brand</text>
        </motion.g>
        <motion.g style={{ x: spread, y: negSpread }}>
          <circle cx="240" cy="165" r="105" className="transition-opacity duration-500" fill="var(--color-persimmon)" opacity={on("creator") ? 0.85 : 0.3} />
          <text x="262" y="120" className="fill-ink font-sans text-[13px] tracking-[0.2em] uppercase">Creator</text>
        </motion.g>
        <motion.g style={{ y: spread }}>
          <circle cx="200" cy="235" r="105" className="transition-opacity duration-500" fill="var(--color-violet)" opacity={on("audience") ? 0.7 : 0.25} />
          <text x="200" y="318" textAnchor="middle" className="fill-ivory font-sans text-[13px] tracking-[0.2em] uppercase">Audience</text>
        </motion.g>
        <motion.g style={{ opacity: fit }}>
          <circle cx="200" cy="190" r="26" fill="var(--color-ink)" />
          <text x="200" y="196" textAnchor="middle" className="fill-ivory font-display text-[18px] italic">Fit</text>
        </motion.g>
      </svg>
    </div>
  );
}
