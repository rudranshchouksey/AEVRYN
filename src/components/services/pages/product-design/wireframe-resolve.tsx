"use client";

import { useScroll, useTransform, type MotionValue } from "framer-motion";
import * as motion from "framer-motion/m";
import { useEffect, useRef } from "react";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

/*
 * Product Design opening visual: an interface drawn as a blueprint (strokes
 * only) that resolves into a finished design — fills, colour, emphasis — as
 * the visitor scrolls through the opening. Works the same on touch.
 * Reduced motion: shown resolved.
 */

type Block = { x: number; y: number; w: number; h: number; r?: number; fill: string; at: number };

const blocks: Block[] = [
  { x: 40, y: 92, w: 230, h: 22, r: 4, fill: "var(--fg)", at: 0.05 },
  { x: 40, y: 124, w: 180, h: 10, r: 4, fill: "var(--line-strong)", at: 0.12 },
  { x: 40, y: 142, w: 150, h: 10, r: 4, fill: "var(--line-strong)", at: 0.16 },
  { x: 40, y: 172, w: 96, h: 30, r: 15, fill: "var(--accent)", at: 0.22 },
  { x: 300, y: 88, w: 180, h: 124, r: 8, fill: "var(--color-lilac)", at: 0.3 },
  { x: 40, y: 236, w: 136, h: 112, r: 8, fill: "var(--surface)", at: 0.4 },
  { x: 192, y: 236, w: 136, h: 112, r: 8, fill: "var(--surface)", at: 0.46 },
  { x: 344, y: 236, w: 136, h: 112, r: 8, fill: "var(--color-persimmon)", at: 0.52 },
];

function Rect({ b, progress }: { b: Block; progress: MotionValue<number> }) {
  const fillOpacity = useTransform(progress, [b.at, b.at + 0.25], [0, 1]);
  return (
    <motion.rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r ?? 0} fill={b.fill} style={{ fillOpacity }} stroke="var(--fg)" strokeOpacity={0.55} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
  );
}

export function WireframeResolve() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  // Progress starts at 0 when the page loads, wherever the wireframe sits:
  // the resolve begins at max(0, top − 75% viewport) and spans 60% of a viewport.
  // (A plain element offset would start part-way through on desktop, where
  // the drawing is already on screen — the blueprint would never be seen.)
  const range = useRef({ start: 0, span: 600 });
  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      range.current = { start: Math.max(0, top - window.innerHeight * 0.75), span: window.innerHeight * 0.6 };
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const { scrollY } = useScroll();
  const resolved = useTransform(scrollY, (y) => (reduce ? 1 : Math.min(1, Math.max(0, (y - range.current.start) / range.current.span))));
  const grid = useTransform(resolved, [0, 0.8], [1, 0.25]);

  return (
    <div ref={ref} aria-hidden="true" className="hero-frame relative">
      <motion.div
        style={{ opacity: grid }}
        className="absolute -inset-6 rounded-md bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:24px_24px]"
      />
      <svg viewBox="0 0 520 380" className="relative w-full">
        <rect x="16" y="16" width="488" height="348" rx="14" fill="var(--canvas)" stroke="var(--fg)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        <line x1="16" y1="58" x2="504" y2="58" stroke="var(--fg)" strokeOpacity={0.4} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={38 + i * 14} cy="37" r="4" fill="var(--line-strong)" />
        ))}
        {blocks.map((b, i) => (
          <Rect key={i} b={b} progress={resolved} />
        ))}
        {/* Annotation marks — a designer's red-pen pass */}
        <g stroke="var(--creative)" strokeWidth={1.25} fill="none" vectorEffect="non-scaling-stroke">
          <path d="M276 100 h16 M276 100 v8" />
          <circle cx="136" cy="187" r="24" strokeDasharray="3 4" />
        </g>
      </svg>
    </div>
  );
}
