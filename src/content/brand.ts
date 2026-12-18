/**
 * Canonical brand copy. Import from here — never retype the name or tagline.
 * `npm run audit:brand` flags any tagline variant elsewhere in the codebase.
 */
export const brand = {
  name: "AEVRYN",
  tagline: "Made by two. Seen by everyone.",
  descriptor: "An independent, full-service creative and technology company.",
  markets: "India and international",
} as const;

/** The tagline's two sentences, derived (not retyped) for editorial layouts. */
export const taglineParts = brand.tagline
  .split(/(?<=\.)\s+/)
  .filter(Boolean) as [string, string];
