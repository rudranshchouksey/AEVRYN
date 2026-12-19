"use client";

import { AnimatePresence, useMotionValueEvent, useScroll } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

/*
 * "The launch runway" — Business Launch's signature. Phases laid along a
 * runway centre-line (dashed, Persimmon). On desktop a sticky marker shows
 * the current phase marker (T – 90 … T + 100) as the visitor scrolls; on
 * phones each phase carries its own marker. Native scroll only.
 */
type Phase = { title: string; body: string; meta?: string };

export function LaunchRunway({ phases }: { phases: readonly Phase[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotionSafe();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.55", "end 0.55"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(phases.length - 1, Math.max(0, Math.floor(p * phases.length)))));

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
      <div className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-32" aria-hidden="true">
          <p className="eyebrow text-fg-muted">Phase marker</p>
          <div className="relative mt-4 h-[clamp(5rem,8vw,7.5rem)] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={active}
                initial={reduce ? { opacity: 0 } : { y: "100%" }}
                animate={reduce ? { opacity: 1 } : { y: "0%" }}
                exit={reduce ? { opacity: 0 } : { y: "-100%" }}
                transition={{ duration: duration.base, ease: ease.cinematic }}
                className="absolute inset-0 font-display text-[clamp(4rem,7vw,6.5rem)] leading-none tabular-nums"
              >
                {phases[active]?.meta}
              </motion.p>
            </AnimatePresence>
          </div>
          <p className="mt-3 font-display text-display-sm italic text-emphasis">{phases[active]?.title}</p>
        </div>
      </div>

      <ol ref={ref} className="relative lg:col-span-7 lg:col-start-6">
        {/* Runway centre-line */}
        <span aria-hidden="true" className="absolute top-2 bottom-2 left-[0.6rem] w-0 border-l-2 border-dashed border-creative" />
        {phases.map((ph, i) => (
          <li key={ph.title} aria-current={active === i ? "step" : undefined} className="relative pb-16 pl-12 last:pb-0 lg:pb-28">
            <span aria-hidden="true" className={cn("absolute top-1.5 left-0 size-[1.3rem] rounded-sm border-2 transition-colors duration-[var(--animate-duration-base)]", active >= i ? "border-creative bg-creative" : "border-line-strong bg-canvas")} />
            <p className="eyebrow tabular-nums text-fg-muted">{ph.meta}</p>
            <h3 className={cn("mt-2 font-display text-display-md transition-colors", active === i || reduce ? "text-fg" : "text-fg-muted")}>{ph.title}</h3>
            <p className="mt-3 max-w-[50ch] text-fg-muted">{ph.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
