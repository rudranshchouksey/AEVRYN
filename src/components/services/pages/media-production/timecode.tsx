"use client";

import { useEffect, useRef } from "react";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

/** Decorative running timecode (HH:MM:SS:FF at 25 fps). Static under reduced motion. Writes to the DOM directly — no re-renders. */
export function Timecode({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotionSafe();
  useEffect(() => {
    if (reduce) return;
    const start = performance.now();
    let raf = 0;
    const p = (n: number) => String(n).padStart(2, "0");
    const tick = (now: number) => {
      const frames = Math.floor(((now - start) / 1000) * 25);
      const f = frames % 25;
      const s = Math.floor(frames / 25);
      if (ref.current) ref.current.textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(f)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);
  return (
    <span ref={ref} aria-hidden="true" className={className}>
      00:00:00:00
    </span>
  );
}
