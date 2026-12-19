"use client";

import { useScroll, useTransform } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, type CSSProperties } from "react";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";
import { tornPolygon } from "@/lib/torn-edge";

/*
 * Creative & Advertising opening: the h1 itself set as two posters pasted up
 * slightly crooked — Persimmon, then Ink — which square up as the page
 * scrolls, like a fly-poster being smoothed flat. Entrance is CSS; the
 * straightening is scroll-linked on desktop only. Reduced motion: squared.
 */

const tape = tornPolygon({ seed: 44, edges: { left: true, right: true }, steps: 8, amp: 6 });
const v = (n: number) => ({ "--i": n }) as CSSProperties;

export function PosterHeadline({ first, second, emphasis, id }: { first: string; second: string; emphasis: string; id: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotionSafe();
  const desktop = useMediaQuery("(min-width: 64rem)");
  const on = desktop && !reduce;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.3", "end start"] });
  const rotA = useTransform(scrollYProgress, [0, 0.7], on ? [-3.5, 0] : [0, 0]);
  const rotB = useTransform(scrollYProgress, [0, 0.7], on ? [2.5, 0] : [0, 0]);
  const xB = useTransform(scrollYProgress, [0, 0.7], on ? [36, 0] : [0, 0]);

  return (
    <h1 ref={ref} id={id} className="relative grid gap-3 font-display text-[clamp(2.75rem,1rem+7vw,9.5rem)] leading-[0.92] tracking-[-0.035em] sm:gap-4">
      <motion.span style={{ rotate: rotA }} className="hero-line relative block w-fit origin-bottom-left overflow-hidden bg-persimmon px-5 pt-3 pb-4 text-ink sm:px-8 sm:pt-5 sm:pb-6">
        <span className="block" style={v(0)}>
          {first}
        </span>
        <span aria-hidden="true" className="absolute -top-1 right-8 h-6 w-24 rotate-6 bg-ivory/80" style={{ clipPath: tape }} />
      </motion.span>{" "}
      <motion.span style={{ rotate: rotB, x: xB }} className="hero-line surface-ink relative block w-fit origin-top-left overflow-hidden bg-canvas px-5 pt-3 pb-5 text-fg sm:ml-[8%] sm:px-8 sm:pt-5 sm:pb-7">
        <span className="block" style={v(1)}>
          {second} <em className="emphasis">{emphasis}</em>
        </span>
      </motion.span>
    </h1>
  );
}
