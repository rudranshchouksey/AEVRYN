/**
 * Approved brand artwork and photography. Everything here is null until
 * AEVRYN supplies the file; then set the entry and the site uses it
 * everywhere. See docs/asset-guide.md for formats, sizes and alt text.
 */
export type Photo = {
  /** Path under /public, e.g. "/media/hero.jpg". */
  src: string;
  alt: string;
  /** CSS object-position that keeps the subject in frame, e.g. "50% 30%". */
  focus?: string;
};

export const photos: Record<"hero" | "divyani" | "rudransh", Photo | null> = {
  hero: null,
  divyani: null,
  rudransh: null,
};

/**
 * Single-colour wordmark SVG. It is drawn in the surrounding text colour, so
 * one file works on Ivory, Ink, Lilac and Persimmon. `ratio` = width ÷ height.
 */
export const wordmark: { src: string; ratio: number } | null = null as { src: string; ratio: number } | null;
