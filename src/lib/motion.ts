import type { Transition, Variants } from "framer-motion";

/**
 * AEVRYN motion language — JS mirror of the CSS motion tokens.
 * Principles: motion reveals, it never decorates. One gesture per moment,
 * long eases out, short distances. Durations in seconds.
 */

export const ease = {
  /** Long, soft settle — reveals and entrances. */
  cinematic: [0.22, 1, 0.36, 1],
  /** Symmetric — curtains, wipes, theme changes. */
  editorial: [0.65, 0, 0.35, 1],
  /** Quick exit. */
  exit: [0.4, 0, 1, 1],
} as const;

export const duration = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  cinematic: 1.2,
} as const;

export const stagger = { lines: 0.08, words: 0.035, items: 0.06 } as const;

export const transition = {
  reveal: { duration: duration.slow, ease: ease.cinematic },
  base: { duration: duration.base, ease: ease.cinematic },
  curtain: { duration: 0.75, ease: ease.editorial },
  page: { duration: duration.base, ease: ease.editorial },
} satisfies Record<string, Transition>;

/** Viewport trigger shared by all scroll reveals: fire once, a little before fully in view. */
export const revealViewport = { once: true, amount: 0.25, margin: "0px 0px -8% 0px" } as const;

/**
 * Viewport trigger for staggered lists. A fraction of a TALL list may never be
 * on screen at once (an 8-row index is ~900px), so lists start as soon as
 * their first rows enter; the stagger then paces the rest.
 */
export const revealViewportList = { once: true, amount: 0.02, margin: "0px 0px -6% 0px" } as const;

/* ── Variants ─────────────────────────────────────────────────────── */

/** Fade + short rise. Under reduced motion only the fade remains. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: transition.reveal },
};

export const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: duration.slow, ease: ease.cinematic } },
};

/** Text rises out of an overflow-hidden mask. */
export const maskUp: Variants = {
  hidden: { y: "110%" },
  visible: { y: "0%", transition: transition.reveal },
};

/** Container that staggers its children. */
export const staggerContainer = (each: number = stagger.items, delayChildren = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: each, delayChildren } },
});

/** Clip-path wipe, bottom → top. For images and panels. */
export const clipUp: Variants = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  visible: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: duration.cinematic, ease: ease.editorial } },
};

/** Return a copy of `variants` whose `visible` state starts after `delay` seconds. */
export function withDelay(variants: Variants, delay: number): Variants {
  if (!delay) return variants;
  const visible = variants.visible as { transition?: Transition } & Record<string, unknown>;
  return { ...variants, visible: { ...visible, transition: { ...visible.transition, delay } } };
}
