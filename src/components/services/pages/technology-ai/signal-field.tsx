"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";

/**
 * Interactive dot lattice behind the Technology & AI opening. Nodes light up
 * around the pointer (fine pointers only); a slow pulse sweeps through for
 * touch, idle and reduced-motion visitors (static band under reduced motion).
 */
export function SignalField({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const fine = useMediaQuery("(pointer: fine)");
  const interactive = fine && !reduce;

  const onMove = (e: PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
    el.dataset.pointer = "on";
  };
  const onLeave = () => {
    if (ref.current) delete ref.current.dataset.pointer;
  };

  return (
    <div className={className} onPointerMove={interactive ? onMove : undefined} onPointerLeave={interactive ? onLeave : undefined}>
      <div ref={ref} aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div className="signal-dots" />
        <div className="signal-pulse" />
        <div className="signal-lit" />
        {/* Fade the lattice out toward the reading area */}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--band)_8%,transparent_55%)]" />
      </div>
      {children}
    </div>
  );
}
