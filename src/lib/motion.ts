import type { Transition } from "framer-motion";

/** JS mirror of the CSS motion tokens. Durations in seconds. */
export const ease = {
  cinematic: [0.22, 1, 0.36, 1],
  editorial: [0.65, 0, 0.35, 1],
} as const;

export const duration = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  cinematic: 1.4,
} as const;

export const transition = {
  reveal: { duration: duration.slow, ease: ease.cinematic },
  base: { duration: duration.base, ease: ease.cinematic },
  page: { duration: duration.base, ease: ease.editorial },
} satisfies Record<string, Transition>;

/** Stagger between lines / words in text reveals. */
export const stagger = { lines: 0.08, words: 0.035 } as const;
