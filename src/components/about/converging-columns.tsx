"use client";

import { motion, useTransform } from "framer-motion";
import { useRef } from "react";
import { useLoadScrollProgress } from "@/lib/hooks/use-load-scroll-progress";

/*
 * About opening visual: the two founding disciplines start at opposite edges
 * and slide together as the page scrolls, meeting at a Persimmon "+".
 * Decorative (the h1 and standfirst carry the meaning). Static under
 * reduced motion — shown already together.
 */
export function ConvergingColumns({ left, right }: { left: string; right: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useLoadScrollProgress(ref, { startVh: 0.95, spanVh: 0.55 });
  const xLeft = useTransform(p, [0, 1], ["-14vw", "0vw"]);
  const xRight = useTransform(p, [0, 1], ["14vw", "0vw"]);
  const plus = useTransform(p, [0, 1], [0.35, 1]);
  const rotate = useTransform(p, [0, 1], [-90, 0]);

  return (
    <div ref={ref} aria-hidden="true" className="flex items-center justify-center gap-[clamp(0.75rem,2vw,2rem)] overflow-hidden py-4 font-display text-[clamp(1.75rem,1rem+3.8vw,5.5rem)] leading-none tracking-[-0.03em]">
      <motion.span style={{ x: xLeft }} className="hero-fade italic text-emphasis">
        {left}
      </motion.span>
      <motion.span style={{ opacity: plus, rotate }} className="hero-fade text-creative">
        +
      </motion.span>
      <motion.span style={{ x: xRight }} className="hero-fade whitespace-nowrap">
        {right}
      </motion.span>
    </div>
  );
}
