"use client";

import type { Variants } from "framer-motion";
import * as motion from "framer-motion/m";
import { useReducedMotionSafe } from "@/lib/hooks/use-reduced-motion-safe";
import { Children, Fragment, type ReactNode } from "react";
import { clipUp, ease, fade, fadeUp, maskUp, revealViewport, revealViewportList, stagger, staggerContainer, withDelay } from "@/lib/motion";

/*
 * Scroll-reveal primitives. Every element carries data-reveal so the
 * <noscript> rule in the root layout can show content without JavaScript.
 * Reduced motion: MotionConfig strips transforms (fades remain); clip-path
 * wipes are skipped explicitly via useReducedMotionSafe (hydration-safe).
 */

type Tag = "div" | "section" | "article" | "header" | "footer" | "li" | "ul" | "ol" | "p" | "span" | "figure";
type HeadingTag = "h1" | "h2" | "h3" | "h4" | "p" | "span";

/* ── Reveal: fade + rise on entering the viewport ──────────────────── */

export function Reveal({
  children,
  as = "div",
  variant = "fadeUp",
  delay = 0,
  className,
}: {
  children: ReactNode;
  as?: Tag;
  variant?: "fadeUp" | "fade";
  delay?: number;
  className?: string;
}) {
  const Component = motion[as];
  const variants = withDelay(variant === "fade" ? fade : fadeUp, delay);
  return (
    <Component data-reveal className={className} variants={variants} initial="hidden" whileInView="visible" viewport={revealViewport}>
      {children}
    </Component>
  );
}

/* ── Stagger: children reveal in sequence ──────────────────────────── */

export function Stagger({
  children,
  as = "div",
  each = stagger.items,
  delay = 0,
  className,
}: {
  children: ReactNode;
  as?: Tag;
  each?: number;
  delay?: number;
  className?: string;
}) {
  const Component = motion[as];
  return (
    <Component data-reveal className={className} variants={staggerContainer(each, delay)} initial="hidden" whileInView="visible" viewport={revealViewportList}>
      {children}
    </Component>
  );
}

export function StaggerItem({ children, as = "div", className }: { children: ReactNode; as?: Tag; className?: string }) {
  const Component = motion[as];
  return (
    <Component data-reveal className={className} variants={fadeUp}>
      {children}
    </Component>
  );
}

/* ── RevealWords: headline words rise from masks ───────────────────── */

/**
 * Splits plain text into words that rise from individual masks.
 * Screen readers get the intact sentence; the split copy is aria-hidden.
 */
export function RevealWords({
  text,
  as = "h2",
  className,
  delay = 0,
  immediate = false,
  id,
}: {
  text: string;
  id?: string;
  as?: HeadingTag;
  className?: string;
  delay?: number;
  /** Animate on mount rather than on scroll (for above-the-fold headlines). */
  immediate?: boolean;
}) {
  const Component = motion[as];
  const words = text.split(/\s+/).filter(Boolean);
  const trigger = immediate ? { animate: "visible" } : { whileInView: "visible", viewport: revealViewport };
  return (
    <Component id={id} data-reveal className={className} variants={staggerContainer(stagger.words, delay)} initial="hidden" {...trigger}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom -mb-[0.08em]">
            <motion.span data-reveal className="inline-block" variants={maskUp}>
              {word}
            </motion.span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Component>
  );
}

/* ── RevealLines: pre-composed lines (may contain emphasis) ─────────── */

/**
 * Each child is one visual line rising from its own mask. Use when a
 * headline mixes roman and italic emphasis:
 *   <RevealLines as="h2"><>{taglineParts[0]}</><><span className="emphasis">{taglineParts[1]}</span></></RevealLines>
 */
export function RevealLines({
  children,
  as = "h2",
  className,
  delay = 0,
  immediate = false,
  id,
}: {
  children: ReactNode;
  id?: string;
  as?: HeadingTag;
  className?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const Component = motion[as];
  const trigger = immediate ? { animate: "visible" } : { whileInView: "visible", viewport: revealViewport };
  return (
    <Component id={id} data-reveal className={className} variants={staggerContainer(stagger.lines, delay)} initial="hidden" {...trigger}>
      {Children.map(children, (line, i) => (
        <Fragment key={i}>
          {/* A real space between lines, so the accessible name reads "only the", not "onlythe". */}
          {i > 0 && " "}
          <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
            <motion.span data-reveal className="block" variants={maskUp}>
              {line}
            </motion.span>
          </span>
        </Fragment>
      ))}
    </Component>
  );
}

/* ── ClipReveal: media wipes into view ─────────────────────────────── */

/** Inner media settles from a slight zoom as the wipe opens. */
const settle: Variants = {
  hidden: { scale: 1.12 },
  visible: { scale: 1, transition: { duration: 1.6, ease: ease.cinematic } },
};

export function ClipReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotionSafe();
  if (reduce) return <div className={className}>{children}</div>;
  // The viewport trigger sits on an UNCLIPPED wrapper: Chrome's
  // IntersectionObserver treats an element's own clip-path as visibility,
  // so a box starting at inset(100%) would never report itself in view.
  return (
    <motion.div data-reveal className={className} initial="hidden" whileInView="visible" viewport={revealViewport}>
      <motion.div data-reveal className="h-full w-full overflow-hidden rounded-[inherit]" variants={withDelay(clipUp, delay)}>
        <motion.div className="h-full w-full" variants={withDelay(settle, delay)}>
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
