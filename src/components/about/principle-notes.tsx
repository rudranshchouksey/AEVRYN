"use client";

import { useScroll, useTransform } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef } from "react";
import { cn } from "@/lib/cn";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";
import { tornPolygon } from "@/lib/torn-edge";

/*
 * The five brand-board principles as torn paper notes, pinned at slight
 * angles, that straighten as the section scrolls into view (desktop only).
 * A plain list on phones and under reduced motion.
 */
type Principle = { title: string; body: string };
const tones = ["bg-ivory text-ink", "bg-persimmon text-ink", "bg-ivory text-ink", "bg-ink text-ivory", "bg-ivory text-ink"];
const tilts = [-4, 3, -2, 4, -3];
const clips = [3, 11, 17, 23, 29].map((seed) => tornPolygon({ seed, amp: 1.8, steps: 16 }));

function Note({ p, i, progress, animate }: { p: Principle; i: number; progress: ReturnType<typeof useScroll>["scrollYProgress"]; animate: boolean }) {
  const rotate = useTransform(progress, [0, 1], animate ? [tilts[i], 0] : [0, 0]);
  return (
    <motion.li style={{ rotate, clipPath: clips[i] }} className={cn("flex min-h-[13rem] flex-col justify-between p-7", tones[i], i % 2 === 1 && "lg:translate-y-10")}>
      <span className="eyebrow">0{i + 1}</span>
      <div>
        <h3 className="font-display text-display-sm">{p.title}</h3>
        <p className="mt-2 text-small opacity-85">{p.body}</p>
      </div>
    </motion.li>
  );
}

export function PrincipleNotes({ items }: { items: readonly Principle[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotionSafe();
  const desktop = useMediaQuery("(min-width: 64rem)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "center 0.55"] });
  return (
    <ul ref={ref} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
      {items.map((p, i) => (
        <Note key={p.title} p={p} i={i} progress={scrollYProgress} animate={desktop && !reduce} />
      ))}
    </ul>
  );
}
