/**
 * Approved brand colours for NON-CSS contexts only (metadata themeColor,
 * generated OG images). Styling must use the CSS tokens in src/styles/tokens.css.
 * `npm run audit:brand` verifies these match the CSS primitives exactly.
 */
export const brandColors = {
  ink: "#211B27",
  ivory: "#F4F0E8",
  lilac: "#C9B8E8",
  persimmon: "#E4775C",
  graphite: "#6A626F",
  violet: "#6B4AE6",
} as const;

export type BrandColor = keyof typeof brandColors;
