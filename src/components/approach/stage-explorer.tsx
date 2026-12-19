"use client";

import { AnimatePresence } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, useState, type KeyboardEvent } from "react";
import { PlusMinus } from "@/components/ui/icons";
import { pad } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";

/*
 * Stage explorer — Approach's signature.
 * Desktop: six stages along a timeline as ARIA tabs (arrow keys, Home/End);
 *   the panel answers four questions: what happens, what you receive, who's
 *   involved, and which decisions you make.
 * Phones/tablets: an accordion of the same six stages.
 * Both are in the DOM; CSS shows one (distinct ids, no hydration flash).
 */
type Stage = {
  title: string;
  summary: string;
  happens: readonly string[];
  receive: readonly string[];
  involved: { you: string; aevryn: string; partners?: string };
  decisions: readonly string[];
};

function Detail({ s }: { s: Stage }) {
  const who = [
    { k: "You", v: s.involved.you },
    { k: "AEVRYN", v: s.involved.aevryn },
    ...(s.involved.partners ? [{ k: "Specialist partners", v: s.involved.partners }] : []),
  ];
  const col = (title: string, items: readonly string[]) => (
    <div>
      <h4 className="eyebrow border-b border-line-strong pb-3">{title}</h4>
      <ul className="mt-2">
        {items.map((x) => (
          <li key={x} className="flex gap-3 border-b border-line py-2.5 text-small">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-creative" />
            {x}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
      {col("What happens", s.happens)}
      {col("What you receive", s.receive)}
      <div>
        <h4 className="eyebrow border-b border-line-strong pb-3">Who’s involved</h4>
        <dl className="mt-2">
          {who.map((w) => (
            <div key={w.k} className="border-b border-line py-2.5 text-small">
              <dt className="font-medium">{w.k}</dt>
              <dd className="text-fg-muted">{w.v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {col("Decisions you make", s.decisions)}
    </div>
  );
}

export function StageExplorer({ stages }: { stages: readonly Stage[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent) => {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: stages.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + stages.length) % stages.length;
    setActive(i);
    refs.current[i]?.focus();
  };
  const s = stages[active];

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block">
        <div role="tablist" aria-label="The six stages" className="relative grid grid-cols-6">
          <span aria-hidden="true" className="absolute top-[1.0625rem] right-[8%] left-[8%] h-px bg-line-strong" />
          <motion.span
            aria-hidden="true"
            className="absolute top-[1.0625rem] left-[8%] h-px origin-left bg-creative"
            animate={{ width: `${(active / (stages.length - 1)) * 84}%` }}
            transition={{ duration: duration.slow, ease: ease.cinematic }}
          />
          {stages.map((st, i) => (
            <button
              key={st.title}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`stage-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={active === i}
              aria-controls="stage-panel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKeyDown}
              className="group/st relative flex flex-col items-center gap-4 pb-2"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 flex size-[2.125rem] items-center justify-center rounded-full border text-[0.75rem] tabular-nums transition-colors duration-[var(--animate-duration-base)]",
                  i <= active ? "border-creative bg-creative text-ink" : "border-line-strong bg-canvas text-fg-muted group-hover/st:border-fg",
                )}
              >
                {pad(i + 1)}
              </span>
              <span className={cn("font-display text-[1.5rem] transition-colors", active === i ? "text-fg" : "text-fg-muted group-hover/st:text-fg")}>{st.title}</span>
            </button>
          ))}
        </div>
        <div id="stage-panel" role="tabpanel" aria-labelledby={`stage-tab-${active}`} className="mt-14 border-t border-line pt-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.cinematic } }}
              exit={{ opacity: 0, transition: { duration: duration.fast } }}
            >
              <h3 className="sr-only">{s.title}</h3>
              <p className="max-w-[46ch] font-display text-display-sm">{s.summary}</p>
              <div className="mt-10">
                <Detail s={s} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Phones & tablets */}
      <ol className="border-t border-line lg:hidden">
        {stages.map((st, i) => {
          const isOpen = open === i;
          const id = `stage-m-${i}`;
          return (
            <li key={st.title} className="border-b border-line">
              <h3>
                <button type="button" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onClick={() => setOpen(isOpen ? null : i)} className="flex min-h-16 w-full items-center gap-4 py-4 text-left">
                  <span className="eyebrow w-7 tabular-nums text-fg-muted">{pad(i + 1)}</span>
                  <span className="flex-1 font-display text-[1.625rem]">{st.title}</span>
                  <span aria-hidden="true" className={cn("inline-flex size-10 items-center justify-center rounded-full border transition-colors", isOpen ? "border-lilac bg-lilac text-ink" : "border-line-strong")}>
                    <PlusMinus open={isOpen} />
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={id}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1, transition: { duration: duration.base, ease: ease.cinematic } }}
                    exit={{ height: 0, opacity: 0, transition: { duration: duration.fast } }}
                    className="overflow-hidden"
                  >
                    <div className="pb-8">
                      <p className="font-display text-display-sm">{st.summary}</p>
                      <div className="mt-8">
                        <Detail s={st} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
    </>
  );
}
