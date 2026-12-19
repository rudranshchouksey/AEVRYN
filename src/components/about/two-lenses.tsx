"use client";

import { AnimatePresence } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";

/*
 * "Two lenses" — About's signature. One brief, seen through each founding
 * discipline. ARIA tabs (arrow keys, Home/End) choose the brief; both lenses
 * show side by side (stacked on phones). Perspectives, not biography.
 */
type Lens = { question: string; design: string; technology: string };

export function TwoLenses({ items, people }: { items: readonly Lens[]; people: readonly { name: string; focus: string }[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent) => {
    const next = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + items.length) % items.length;
    setActive(i);
    refs.current[i]?.focus();
  };
  const item = items[active];
  const lenses = [
    { who: people[0], text: item?.design, tone: "surface-lilac" },
    { who: people[1], text: item?.technology, tone: "surface-ink" },
  ];

  return (
    <div>
      <div role="tablist" aria-label="Briefs" className="flex flex-wrap gap-2">
        {items.map((it, i) => (
          <button
            key={it.question}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`lens-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls="lens-panel"
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={onKeyDown}
            className={cn(
              "min-h-11 rounded-pill border px-5 text-small font-medium transition-colors duration-[var(--animate-duration-base)]",
              active === i ? "border-fg bg-fg text-canvas" : "border-line-strong hover:border-fg",
            )}
          >
            {it.question}
          </button>
        ))}
      </div>
      <div id="lens-panel" role="tabpanel" aria-labelledby={`lens-tab-${active}`} className="mt-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.cinematic } }}
            exit={{ opacity: 0, transition: { duration: duration.fast } }}
            className="grid gap-4 md:grid-cols-2"
          >
            {lenses.map((l) => (
              <article key={l.who?.name} className={cn(l.tone, "flex min-h-[18rem] flex-col justify-between rounded-md bg-canvas p-7 text-fg sm:p-9")}>
                <p className="eyebrow text-fg-muted">
                  {l.who?.focus} lens · {l.who?.name}
                </p>
                <p className="mt-8 font-display text-display-sm">{l.text}</p>
              </article>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
