"use client";

import { AnimatePresence } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, useState, type KeyboardEvent } from "react";
import { ButtonLink } from "@/components/ui/button";
import { PlusMinus } from "@/components/ui/icons";
import { TextLink } from "@/components/ui/text-link";
import { pad } from "@/content/navigation";
import { services } from "@/content/services";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";
import { ServiceMotif } from "./service-motif";

/*
 * Interactive service exploration — two purpose-built layouts, not one
 * scaled layout:
 *
 *  Desktop (lg+): an index of eight divisions beside a sticky "stage".
 *    ARIA tabs (vertical): hover (with a short intent delay), focus, click
 *    or arrow keys select a division; the stage swaps its motif, point of
 *    view, summary and link.
 *  Mobile/tablet: an accordion of chapters, one open at a time, each with
 *    its own motif — tap to read, tap the link to go deeper.
 *
 * Both exist in the DOM; CSS shows one (no hydration flash, distinct ids).
 */

const panelSwap = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.cinematic } },
  exit: { opacity: 0, y: -10, transition: { duration: duration.fast, ease: ease.exit } },
};

function DesktopExplorer() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const s = services[active];

  const hoverSelect = (i: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setActive(i), 110);
  };
  const cancelHover = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = services.length - 1;
    const next = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + services.length) % services.length;
    setActive(i);
    tabs.current[i]?.focus();
  };

  return (
    <div className="hidden lg:grid lg:grid-cols-12 lg:gap-6">
      <div role="tablist" aria-orientation="vertical" aria-label="Service divisions" className="col-span-5 border-t border-line">
        {services.map((svc, i) => {
          const selected = i === active;
          return (
            <button
              key={svc.slug}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`svc-tab-${svc.slug}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls="svc-panel"
              tabIndex={selected ? 0 : -1}
              onMouseEnter={() => hoverSelect(i)}
              onMouseLeave={cancelHover}
              onFocus={() => setActive(i)}
              onKeyDown={onKeyDown}
              onClick={() => setActive(i)}
              className="group/tab relative flex w-full items-baseline gap-5 border-b border-line py-[1.1rem] text-left"
            >
              <span className={cn("eyebrow w-7 shrink-0 tabular-nums transition-colors", selected ? "text-fg" : "text-fg-muted")}>{pad(svc.index)}</span>
              <span
                className={cn(
                  "font-display text-[clamp(1.375rem,0.9rem+1vw,2rem)] leading-tight tracking-[-0.015em] transition-[color,translate] duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)]",
                  selected ? "translate-x-2 text-fg" : "text-fg-muted group-hover/tab:text-fg",
                )}
              >
                {svc.name}
              </span>
              {/* Active marker: a Persimmon rule drawn under the selected row. */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute bottom-[-1px] left-0 h-[2px] bg-creative transition-[width] duration-[var(--animate-duration-slow)] ease-[var(--ease-cinematic)]",
                  selected ? "w-full" : "w-0",
                )}
              />
            </button>
          );
        })}
      </div>

      <div className="col-span-6 col-start-7">
        <div id="svc-panel" role="tabpanel" aria-labelledby={`svc-tab-${s.slug}`} className="sticky top-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={s.slug} {...panelSwap}>
              <ServiceMotif motif={s.motif} active className="aspect-[4/3] w-full rounded-md" />
              <p className="mt-8 eyebrow text-fg-muted">
                {pad(s.index)} — {s.name}
              </p>
              <p className="mt-4 max-w-[20ch] font-display text-display-md">{s.intro}</p>
              <p className="mt-5 max-w-[52ch] text-fg-muted">{s.summary}</p>
              <ButtonLink href={s.href} variant="secondary" className="mt-8">
                Explore {s.name}
              </ButtonLink>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function MobileExplorer() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ol className="border-t border-line lg:hidden">
      {services.map((svc, i) => {
        const isOpen = open === i;
        const panelId = `svc-m-${svc.slug}`;
        return (
          <li key={svc.slug} className="border-b border-line">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId : undefined}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-16 w-full items-center gap-4 py-4 text-left"
              >
                <span className="eyebrow w-7 shrink-0 tabular-nums text-fg-muted">{pad(svc.index)}</span>
                <span className="flex-1 font-display text-[1.375rem] leading-tight sm:text-[1.625rem]">{svc.name}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-[var(--animate-duration-base)]",
                    isOpen ? "border-lilac bg-lilac text-ink" : "border-line-strong",
                  )}
                >
                  <PlusMinus open={isOpen} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1, transition: { duration: duration.base, ease: ease.cinematic } }}
                  exit={{ height: 0, opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-6 pb-8 sm:grid-cols-2 sm:items-start sm:gap-8">
                    <ServiceMotif motif={svc.motif} active className="aspect-[16/10] w-full rounded-md" />
                    <div>
                      <p className="font-display text-display-sm">{svc.intro}</p>
                      <p className="mt-3 text-fg-muted">{svc.summary}</p>
                      <TextLink href={svc.href} className="mt-5 text-small font-medium" icon>
                        Explore {svc.name}
                      </TextLink>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ol>
  );
}

export function ServiceExplorer() {
  return (
    <>
      <DesktopExplorer />
      <MobileExplorer />
    </>
  );
}
