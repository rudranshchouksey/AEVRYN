"use client";

import { AnimatePresence, useMotionValueEvent, useScroll } from "framer-motion";
import * as motion from "framer-motion/m";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";
import { useRef, useState } from "react";
import { approach } from "@/content/home";
import { pad } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";

/*
 * Scroll-driven approach. No pinning: the left column is plain CSS sticky,
 * and the page scrolls normally. As the list travels up the viewport a
 * Persimmon line fills the rail, the current stage brightens, and on desktop
 * a large numeral beside the headline turns to match — "where we are" at a
 * glance. Under reduced motion the line is full and nothing animates.
 */
type Step = { readonly title: string; readonly body: string };

export function ApproachTimeline({ steps = approach.steps }: { steps?: readonly Step[] } = {}) {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotionSafe();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.6", "end 0.6"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length))));
  });

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
      {/* Sticky stage numeral (desktop) */}
      <div className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-32" aria-hidden="true">
          <div className="relative h-[clamp(8rem,14vw,13rem)] overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={active}
                initial={reduce ? { opacity: 0 } : { y: "100%" }}
                animate={reduce ? { opacity: 1 } : { y: "0%" }}
                exit={reduce ? { opacity: 0 } : { y: "-100%" }}
                transition={{ duration: duration.base, ease: ease.cinematic }}
                className="emphasis absolute inset-0 font-display text-[clamp(8rem,14vw,13rem)] leading-none tracking-[-0.04em]"
              >
                {pad(active + 1)}
              </motion.span>
            </AnimatePresence>
          </div>
          <p className="mt-4 eyebrow text-fg-muted">
            Stage {pad(active + 1)} of {pad(steps.length)} — {steps[active].title}
          </p>
        </div>
      </div>

      {/* Steps with a filling rail */}
      <div className="relative lg:col-span-7 lg:col-start-6">
        <div aria-hidden="true" className="absolute bottom-0 left-[0.4375rem] top-0 w-px bg-line lg:left-[0.5rem]">
          <motion.div className="h-full w-full origin-top bg-creative" style={{ scaleY: reduce ? 1 : scrollYProgress }} />
        </div>
        <ol ref={listRef} className="space-y-14 lg:space-y-24">
          {steps.map((s, i) => {
            const on = i <= active || reduce;
            return (
              <li key={s.title} className="relative pl-10 lg:pl-14" aria-current={i === active ? "step" : undefined}>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-[0.6em] size-[0.9375rem] rounded-full border transition-colors duration-[var(--animate-duration-base)] lg:size-[1.0625rem]",
                    on ? "border-creative bg-creative" : "border-line-strong bg-canvas",
                  )}
                />
                <p className="eyebrow tabular-nums text-fg-muted">{pad(i + 1)}</p>
                <h3
                  className={cn(
                    "mt-2 font-display text-display-md transition-colors duration-[var(--animate-duration-base)]",
                    i === active || reduce ? "text-fg" : "text-fg-muted",
                  )}
                >
                  {s.title}
                </h3>
                <p className="mt-3 max-w-[52ch] text-fg-muted">{s.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
