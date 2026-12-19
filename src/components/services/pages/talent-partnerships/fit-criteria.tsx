"use client";

import { AnimatePresence } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, useState, type KeyboardEvent } from "react";
import { pad } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";
import { OverlapCircles } from "./overlap-circles";

/*
 * "Fit, not follower counts" — Talent's signature. Four criteria as ARIA
 * tabs; each shows the question it asks and highlights the relationship it
 * tests in the overlap diagram. No follower numbers anywhere.
 */
type Criterion = { title: string; body: string };
const relations = [["creator", "audience"], ["brand", "creator"], ["creator"], ["creator", "audience", "brand"]] as const;

export function FitCriteria({ criteria }: { criteria: readonly Criterion[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent) => {
    const next = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: criteria.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + criteria.length) % criteria.length;
    setActive(i);
    refs.current[i]?.focus();
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
      <div className="lg:col-span-5">
        <div role="tablist" aria-label="Fit criteria" className="border-t border-line">
          {criteria.map((c, i) => (
            <button
              key={c.title}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`fit-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={active === i}
              aria-controls="fit-panel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKeyDown}
              className={cn("flex min-h-14 w-full items-baseline gap-5 border-b border-line py-4 text-left transition-colors", active === i ? "text-fg" : "text-fg-muted hover:text-fg")}
            >
              <span className="eyebrow tabular-nums">{pad(i + 1)}</span>
              <span className="font-display text-[1.5rem] leading-tight sm:text-[1.75rem]">{c.title}</span>
            </button>
          ))}
        </div>
        <div id="fit-panel" role="tabpanel" aria-labelledby={`fit-tab-${active}`} className="mt-8 min-h-[7rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.cinematic } }} exit={{ opacity: 0, transition: { duration: duration.fast } }} className="font-display text-display-sm">
              {criteria[active]?.body}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      <div className="lg:col-span-6 lg:col-start-7">
        <OverlapCircles highlight={relations[active] ?? undefined} />
      </div>
    </div>
  );
}
