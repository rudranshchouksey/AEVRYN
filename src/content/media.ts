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
 * Approved AEVRYN logo artwork, served unmodified from /public/brand.
 * width/height are each file's own declared size, so every placement keeps
 * the original aspect ratio. Never recolour, crop or redraw these.
 *  - full:   stacked logo (symbol, wordmark, tagline), transparent, ink wordmark — light surfaces only
 *  - horizontal: symbol beside wordmark, no tagline, transparent, ink wordmark — light surfaces only; the site header
 *  - stacked: symbol above wordmark, no tagline, transparent, ink wordmark — light surfaces only
 *  - symbol: standalone symbol — works on light and dark
 *  - tile:   the full logo on its own background panel — any surface
 */
export const logoArtwork = {
  full: { src: "/brand/AEVRYN_logo.svg", width: 2160, height: 1408 },
  horizontal: { src: "/brand/AEVRYN_symbol_wordmark_horizontal.svg", width: 4063, height: 825 },
  stacked: { src: "/brand/AEVRYN_symbol_wordmark_stacked.svg", width: 1869, height: 1142 },
  symbol: { src: "/brand/AEVRYN_symbol.svg", width: 1100, height: 760 },
  tile: { src: "/brand/AEVRYN_logo_with_background.svg", width: 2160, height: 1408 },
} as const;

export type LogoVariant = keyof typeof logoArtwork;
