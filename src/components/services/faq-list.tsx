"use client";

import { AnimatePresence } from "framer-motion";
import * as motion from "framer-motion/m";
import { useId, useState } from "react";
import { PlusMinus } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";

/**
 * FAQ accordion (WAI-ARIA disclosure per question; several may be open).
 * Receives ONLY confirmed answers — filtering happens on the server in
 * <Faqs>, so drafts never reach the client bundle.
 */
export function FaqList({ items, className }: { items: readonly { q: string; a: string }[]; className?: string }) {
  const base = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <dl className={cn("border-t border-line", className)}>
      {items.map((f, i) => {
        const isOpen = open.has(i);
        const panel = `${base}-a${i}`;
        return (
          <div key={f.q} className="border-b border-line">
            <dt>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={isOpen ? panel : undefined}
                onClick={() => toggle(i)}
                className="group/faq flex min-h-16 w-full items-center gap-6 py-5 text-left"
              >
                <span className="flex-1 font-display text-[1.375rem] leading-snug sm:text-[1.625rem]">{f.q}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-[var(--animate-duration-base)]",
                    isOpen ? "border-lilac bg-lilac text-ink" : "border-line-strong group-hover/faq:border-fg",
                  )}
                >
                  <PlusMinus open={isOpen} />
                </span>
              </button>
            </dt>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.dd
                  id={panel}
                  key="a"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1, transition: { duration: duration.base, ease: ease.cinematic } }}
                  exit={{ height: 0, opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[62ch] pb-7 text-fg-muted">{f.a}</p>
                </motion.dd>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </dl>
  );
}
