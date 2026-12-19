"use client";

import type { MotionStyle } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef } from "react";
import { useLoadScrollProgress } from "@/lib/hooks/use-load-scroll-progress";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { cn } from "@/lib/cn";

/*
 * About opening visual: the two founding disciplines start at opposite edges
 * and slide together as the page scrolls, meeting at a Persimmon "+".
 * Decorative (the h1 and standfirst carry the meaning). Static under
 * reduced motion — shown already together.
 *
 * The phrase is never cut off: travel is capped by the space available.
 *  - Phones: two lines, each travelling from its own edge of the column to
 *    the centre, and finishing early enough to be seen before scrolling away.
 *  - Wider: one line. 12.9em is the phrase's full width, so
 *    (100cqw - 12.9em) / 2 is the free space on either side.
 * `--p` is the progress, 0 (apart) → 1 (together).
 */
const word =
  "hero-fade w-fit whitespace-nowrap max-md:[transform:translateX(calc((1-var(--p))*var(--dir)*(50cqw-50%)))] md:[transform:translateX(calc((1-var(--p))*var(--dir)*max(0px,min(14vw,(100cqw-12.9em)/2))))]";

export function ConvergingColumns({ left, right }: { left: string; right: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const phone = useMediaQuery("(max-width: 47.99rem)");
  const p = useLoadScrollProgress(ref, { startVh: 0.95, spanVh: phone ? 0.16 : 0.55 });

  return (
    <div ref={ref} aria-hidden="true" className="[container-type:inline-size]">
      <motion.div
        style={{ "--p": p } as unknown as MotionStyle}
        className="flex flex-col items-center gap-1 py-4 font-display text-[clamp(1.75rem,9.2vw,3.5rem)] leading-[1.1] tracking-[-0.03em] md:flex-row md:justify-center md:gap-[clamp(0.75rem,2vw,2rem)] md:text-[clamp(1.75rem,1rem+3.8vw,5.5rem)] md:leading-none"
      >
        <span className={cn(word, "italic text-emphasis [--dir:-1]")}>{left}</span>
        <span className="hero-fade text-creative [transform:rotate(calc((1-var(--p))*-90deg))] md:opacity-[calc(0.35+0.65*var(--p))]">+</span>
        <span className={cn(word, "[--dir:1]")}>{right}</span>
      </motion.div>
    </div>
  );
}
