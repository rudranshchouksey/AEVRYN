/**
 * Canonical brand copy. Import from here — never retype the name or tagline.
 * `npm run audit:brand` flags any tagline variant elsewhere in the codebase.
 */
const base = {
  name: "AEVRYN",
  tagline: "Made by two. Seen by everyone.",
  descriptor: "An independent, full-service creative and technology company.",
  markets: "India and international",
} as const;

export const brand = {
  ...base,
  /** Default page description for search and sharing, composed from the approved lines above. */
  description: `${base.name} is ${base.descriptor.charAt(0).toLowerCase()}${base.descriptor.slice(1)} Technology, design, brand, media and growth — for clients in ${base.markets} markets.`,
} as const;

/** The tagline's two sentences, derived (not retyped) for editorial layouts. */
export const taglineParts = brand.tagline
  .split(/(?<=\.)\s+/)
  .filter(Boolean) as [string, string];
