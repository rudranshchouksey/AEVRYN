"use client";

import { useScroll, useTransform, type MotionValue } from "framer-motion";
import * as motion from "framer-motion/m";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";
import { useRef } from "react";
import { cn } from "@/lib/cn";

/*
 * Read-along paragraph: words brighten in reading order as the paragraph
 * travels up the viewport, so the scroll itself paces the sentence.
 * Text stays real, selectable and fully read by assistive tech. Dim words sit
 * at 30% — never invisible — and everything is full strength under reduced
 * motion or without JavaScript (data-reveal).
 */

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.3, 1]);
  return (
    <motion.span data-reveal style={{ opacity }}>
      {children}
    </motion.span>
  );
}

export function ScrollHighlight({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");

  if (reduce) return <p className={className}>{text}</p>;

  return (
    <p ref={ref} className={cn(className)}>
      {words.map((w, i) => {
        const start = i / words.length;
        return (
          <span key={i}>
            <Word progress={scrollYProgress} range={[start, Math.min(1, start + 2 / words.length)]}>
              {w}
            </Word>
            {i < words.length - 1 ? " " : null}
          </span>
        );
      })}
    </p>
  );
}
