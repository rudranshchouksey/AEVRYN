"use client";

import { useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, useState } from "react";
import { pad } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

/*
 * "Anatomy of a product" — Technology & AI's signature.
 *
 * Desktop (motion allowed): five isometric plates, stacked tight, separate
 * into an exploded view as you scroll through a tall section (native sticky,
 * no hijacking). The layer nearest the current scroll point is described
 * alongside. Touch / narrow / reduced motion: a static exploded stack beside
 * a plain list — the same information, no scroll choreography.
 */

type Layer = { title: string; body: string };

const plateTone = [
  "bg-ivory border border-ink/35",
  "bg-lilac",
  "bg-violet",
  "bg-persimmon",
  "bg-ink border border-ivory/30",
];

function Plate({ i, progress, total, active }: { i: number; progress: MotionValue<number> | null; total: number; active: boolean }) {
  // Bottom layer (Infrastructure) sits lowest; the stack rises toward Interface.
  const depth = total - 1 - i;
  const settled = useMotionValue(1); // static stacks show the exploded state
  const z = useTransform(progress ?? settled, [0, 1], [depth * 14, depth * 86]);
  return (
    <motion.div
      style={{ z, transformStyle: "preserve-3d" }}
      className={cn(
        "absolute inset-0 rounded-lg shadow-[0_30px_50px_-30px_color-mix(in_oklab,var(--color-ink)_70%,transparent)] transition-[outline-color] duration-[var(--animate-duration-base)]",
        "outline outline-2 outline-offset-[6px]",
        active ? "outline-[var(--fg)]" : "outline-transparent",
        plateTone[i],
      )}
    />
  );
}

function Stack({ total, progress, active }: { total: number; progress: MotionValue<number> | null; active: number }) {
  return (
    <div className="relative mx-auto aspect-square w-[min(100%,24rem)] [perspective:1400px]">
      <div className="absolute inset-[18%] [transform:rotateX(58deg)_rotateZ(-40deg)] [transform-style:preserve-3d]">
        {Array.from({ length: total }).map((_, i) => (
          // No opacity on wrappers: opacity < 1 creates a flattening group and collapses the 3D stack.
          <div key={i} className="absolute inset-0 [transform-style:preserve-3d]">
            <Plate i={i} progress={progress} total={total} active={active === i} />
          </div>
        ))}
      </div>
    </div>
  );
}

function LayerList({ layers, active }: { layers: readonly Layer[]; active: number }) {
  return (
    <ol className="border-t border-line">
      {layers.map((l, i) => (
        <li key={l.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-line py-5" aria-current={active === i ? "step" : undefined}>
          <span className={cn("eyebrow pt-2 tabular-nums transition-colors", active === i ? "text-creative" : "text-fg-muted")}>{pad(i + 1)}</span>
          <div>
            <h3 className={cn("font-display text-display-sm transition-colors duration-[var(--animate-duration-base)]", active === -1 || active === i ? "text-fg" : "text-fg-muted")}>{l.title}</h3>
            <p className="mt-1.5 max-w-[46ch] text-fg-muted">{l.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function ScrollAnatomy({ layers }: { layers: readonly Layer[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(layers.length - 1, Math.floor(p * layers.length))));
  return (
    <div ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 grid h-screen grid-cols-12 items-center gap-6">
        <div className="col-span-6">
          <Stack total={layers.length} progress={scrollYProgress} active={active} />
        </div>
        <div className="col-span-5 col-start-8">
          <LayerList layers={layers} active={active} />
        </div>
      </div>
    </div>
  );
}

export function AnatomyStack({ layers }: { layers: readonly Layer[] }) {
  const reduce = useReducedMotionSafe();
  const desktop = useMediaQuery("(min-width: 64rem)");
  if (desktop && !reduce) return <ScrollAnatomy layers={layers} />;
  return (
    <div className="grid items-center gap-10 md:grid-cols-2">
      <Stack total={layers.length} progress={null} active={-1} />
      <LayerList layers={layers} active={-1} />
    </div>
  );
}
