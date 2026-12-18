"use client";

import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

/*
 * Business Launch opening visual: five steps rise as the visitor scrolls,
 * a countdown runs from T – 90 to T – 0, and a Persimmon flag goes up on the
 * last step. A phase marker, not a promise — no dates or durations implied.
 * Reduced motion: risen, at T – 0.
 */

function Step({ i, p, last }: { i: number; p: MotionValue<number>; last: boolean }) {
  const scaleY = useTransform(p, [i * 0.13, i * 0.13 + 0.35], [0.08, 1]);
  return (
    <motion.div style={{ scaleY, height: `${(i + 1) * 20}%` }} className={cn("relative flex-1 origin-bottom rounded-t-sm", last ? "bg-fg" : "bg-lilac")} />
  );
}

export function LaunchCountdown() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.3"] });
  const p = useTransform(scrollYProgress, (v) => (reduce ? 1 : Math.min(1, Math.max(0, v))));
  const flag = useTransform(p, [0.85, 1], [0, 1]);
  const [t, setT] = useState(90);
  useMotionValueEvent(p, "change", (v) => setT(Math.round(90 - 90 * v)));

  return (
    <div ref={ref} aria-hidden="true">
      <p className="font-display text-[clamp(4rem,10vw,8.5rem)] leading-none tracking-[-0.03em] tabular-nums">
        T <span className="text-creative">–</span> {reduce ? 0 : t}
      </p>
      <div className="relative mt-16 flex h-[clamp(9rem,18vw,15rem)] items-end gap-2 sm:gap-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <Step key={i} i={i} p={p} last={i === 4} />
        ))}
        {/* Flag on the top step */}
        <motion.div style={{ opacity: flag }} className="absolute right-[10%] bottom-full flex items-start">
          <span className="h-12 w-px bg-fg" />
          <span className="h-5 w-8 bg-creative [clip-path:polygon(0_0,100%_0,78%_50%,100%_100%,0_100%)]" />
        </motion.div>
      </div>
    </div>
  );
}
