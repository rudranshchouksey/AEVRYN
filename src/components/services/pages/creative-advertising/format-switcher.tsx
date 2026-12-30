"use client";

import { LayoutGroup, LazyMotion } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, useState, type KeyboardEvent } from "react";
import { Logo } from "@/components/brand/logo";
import { taglineParts } from "@/content/brand";
import { hero } from "@/content/home";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

const layoutFeatures = () => import("@/components/providers/motion-features-layout").then((m) => m.default);

/*
 * "One idea, every format" — Creative & Advertising's signature.
 * A single line (AEVRYN's own — an illustration, not client work) is
 * re-composed for four formats. ARIA tabs choose the format; the frame
 * morphs its proportions and the type re-flows with a shared-layout
 * animation. The frame is sized from a common height so even a 9:16 story
 * fits the screen.
 */

type Format = { title: string; body: string; meta?: string };

const looks = [
  { ratio: 3, ground: "surface-persimmon bg-canvas text-fg", layout: "billboard" },
  { ratio: 1, ground: "surface-lilac bg-canvas text-fg", layout: "square" },
  { ratio: 9 / 16, ground: "surface-ink bg-canvas text-fg", layout: "story" },
  { ratio: 1 / 1.414, ground: "surface-ivory bg-canvas text-fg", layout: "print" },
] as const;

const springy = { duration: duration.slow, ease: ease.cinematic };

export function FormatSwitcher({ formats }: { formats: readonly Format[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotionSafe();
  const look = looks[active];
  const [made, seen] = taglineParts;
  const line = `${hero.headline.lead} ${hero.headline.tail}`;
  const t = reduce ? { duration: 0 } : springy;

  const onKeyDown = (e: KeyboardEvent) => {
    // Tabs are a vertical list on desktop and a 2×2 grid on phones: accept all four arrows.
    const next = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: formats.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + formats.length) % formats.length;
    setActive(i);
    refs.current[i]?.focus();
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
      <div className="lg:col-span-4">
        <div role="tablist" aria-label="Formats" className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-0 lg:border-t lg:border-line">
          {formats.map((f, i) => (
            <button
              key={f.title}
              ref={(el) => {
                refs.current[i] = el;
              }}
              id={`fmt-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={active === i}
              aria-controls="fmt-panel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKeyDown}
              className={cn(
                "flex min-h-12 items-baseline justify-between gap-4 rounded-md border px-4 py-3 text-left transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:px-0 lg:py-5",
                active === i ? "border-fg text-fg" : "border-line text-fg-muted hover:text-fg",
              )}
            >
              <span className="font-display text-[1.25rem] sm:text-[1.5rem]">{f.title}</span>
              <span className="eyebrow tabular-nums">{f.meta}</span>
            </button>
          ))}
        </div>
        <p className="mt-6 max-w-[40ch] text-fg-muted" aria-live="polite">
          {formats[active]?.body}
        </p>
      </div>

      <div id="fmt-panel" role="tabpanel" aria-labelledby={`fmt-tab-${active}`} className="flex items-center justify-center rounded-md bg-surface p-4 sm:p-8 lg:col-span-8 [--h:min(26rem,62vh)] sm:[--h:min(32rem,62vh)]">
        <LazyMotion features={layoutFeatures} strict>
        <LayoutGroup>
          <motion.div
            layout
            transition={t}
            className={cn("relative flex overflow-hidden shadow-[0_30px_60px_-35px_color-mix(in_oklab,var(--color-ink)_60%,transparent)]", look.ground)}
            style={{ aspectRatio: String(look.ratio), width: `min(100%, calc(var(--h) * ${look.ratio}))` }}
          >
            <motion.div
              layout
              transition={t}
              className={cn(
                "flex h-full w-full p-[5%]",
                look.layout === "billboard" && "items-center",
                look.layout === "square" && "flex-col items-center justify-center text-center",
                look.layout === "story" && "flex-col justify-between",
                look.layout === "print" && "flex-col justify-between",
              )}
            >
              <motion.p
                layout="position"
                transition={t}
                className={cn(
                  "font-display leading-[0.95] tracking-[-0.025em]",
                  look.layout === "billboard" && "text-[clamp(1.25rem,3.4vw,3.25rem)]",
                  look.layout === "square" && "max-w-[9ch] text-[clamp(1.5rem,4.5vw,3.5rem)]",
                  look.layout === "story" && "mt-[10%] text-[clamp(1.5rem,3.4vw,2.75rem)]",
                  look.layout === "print" && "text-[clamp(1.25rem,3vw,2.5rem)]",
                )}
              >
                {line} <em className="emphasis">{hero.headline.emphasis}</em>
              </motion.p>
              {look.layout === "print" && <p className="max-w-[34ch] text-[clamp(0.625rem,1.1vw,0.875rem)] opacity-80">{hero.body}</p>}
              {(look.layout === "story" || look.layout === "print") && (
                <motion.div layout="position" transition={t} className="flex items-end justify-between gap-3">
                  {/* Story is on Ink, where only the symbol reads; Print is on Ivory. */}
                  <Logo variant={look.layout === "story" ? "symbol" : "full"} className={look.layout === "story" ? "h-[clamp(1.25rem,2.4vw,1.75rem)]" : "h-[clamp(2rem,4.4vw,3.25rem)]"} />
                  <span className="text-[clamp(0.625rem,1vw,0.8125rem)] italic">
                    <span className="inline-block">{made}</span> <span className="inline-block">{seen}</span>
                  </span>
                </motion.div>
              )}
              {look.layout === "billboard" && (
                <motion.div layout="position" transition={t} className="ml-auto pl-4">
                  <Logo variant="full" className="h-[clamp(2rem,4.4vw,3.25rem)]" />
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </LayoutGroup>
        </LazyMotion>
      </div>
      <p className="text-small text-fg-muted lg:col-span-8 lg:col-start-5">Illustration using AEVRYN’s own line.</p>
    </div>
  );
}
