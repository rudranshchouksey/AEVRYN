"use client";

import { useScroll, useTransform } from "framer-motion";
import * as motion from "framer-motion/m";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";
import { useRef } from "react";
import { PhotoSlot } from "@/components/media/photo-slot";
import { photos } from "@/content/media";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { tornPolygon } from "@/lib/torn-edge";

/*
 * Hero composition in the brand board's collage language: torn Lilac paper,
 * a photograph frame (clearly-labelled placeholder until approved photography
 * exists) and a strip of Persimmon tape. Entrance is CSS (see globals.css);
 * on desktop the three layers drift apart at different speeds as the page
 * scrolls — depth without spectacle. Static under reduced motion and on touch.
 */

const paperClip = tornPolygon({ seed: 7, amp: 2.2, steps: 26 });
const tapeClip = tornPolygon({ seed: 31, edges: { left: true, right: true }, steps: 8, amp: 6 });

export function HeroCollage() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const desktop = useMediaQuery("(min-width: 64rem) and (pointer: fine)");
  const on = desktop && !reduce;
  // Below 80rem the paper drifts with the frame, so it never slides under the caption.
  const wide = useMediaQuery("(min-width: 80rem)");

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yPaper = useTransform(scrollYProgress, [0, 1], on ? [0, wide ? 90 : -50] : [0, 0]);
  const yFrame = useTransform(scrollYProgress, [0, 1], on ? [0, -50] : [0, 0]);
  const yTape = useTransform(scrollYProgress, [0, 1], on ? [0, -130] : [0, 0]);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[17rem] py-6 sm:max-w-[24rem] sm:py-10 lg:max-w-none">
      {/* Torn Lilac paper — behind, offset left, slightly turned. Shorter below xl
          so the paper ends above the caption. */}
      <motion.div style={{ y: yPaper }} className="absolute -left-[8%] top-[4%] h-[70%] w-[78%] sm:h-[76%] lg:h-[70%] xl:h-[82%]" aria-hidden="true">
        <div className="hero-paper h-full w-full -rotate-6 bg-lilac" style={{ clipPath: paperClip }} />
      </motion.div>

      {/* Photograph frame. */}
      <motion.figure style={{ y: yFrame }} className="relative ml-auto w-[78%] rotate-2">
        <div className="hero-frame shadow-[0_40px_80px_-40px_color-mix(in_oklab,var(--color-ink)_55%,transparent)]">
          <PhotoSlot photo={photos.hero} label="Hero photography" kind="Photograph" tone="paper" sizes="(min-width: 1024px) 28vw, (min-width: 640px) 19rem, 14rem" priority className="aspect-[4/5] w-full" />
        </div>
        <figcaption className="hero-fade mt-8 text-small text-fg-muted xl:mt-4" style={{ "--d": "1500ms" } as React.CSSProperties}>
          Fig. 01 — Where every idea begins.
        </figcaption>
      </motion.figure>

      {/* Persimmon tape across the frame's corner. */}
      <motion.div style={{ y: yTape }} className="absolute right-[6%] top-[2%] w-[38%]" aria-hidden="true">
        <div className="hero-tape h-9 w-full rotate-[-14deg] bg-persimmon opacity-95 sm:h-11" style={{ clipPath: tapeClip }} />
      </motion.div>
    </div>
  );
}
