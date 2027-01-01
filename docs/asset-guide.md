# Logo and photography: what to supply

Send original files. The logo is never traced or redrawn from a JPEG.

| Asset | Format | Notes |
|---|---|---|
| Logo (supplied 2026-12-30) | SVG | `public/brand/AEVRYN_logo.svg`, `AEVRYN_symbol.svg`, `AEVRYN_logo_with_background.svg`. Used as-is |
| Logo without tagline (supplied 2027-01-01) | SVG | `AEVRYN_symbol_wordmark_horizontal.svg` (site header), `AEVRYN_symbol_wordmark_stacked.svg`. Used as-is |
| Still wanted: light logo variant | SVG | Ivory/light version for Ink surfaces; until then Ink uses the symbol or the background panel |
| Hero photo | JPEG or PNG, 4:5, at least 1600 × 2000 | Usage rights confirmed |
| Portraits of Divyani and Rudransh | JPEG or PNG, 4:5, at least 1600 × 2000 each | Usage rights confirmed |

For each photo also supply alt text (one sentence describing it), or
permission for a draft to be written for approval.

## Putting them in

1. Photos go in `public/media/`; set each entry in `src/content/media.ts`. `focus` (for example `"50% 30%"`) keeps the subject in frame
2. Logo files live in `public/brand/` and are registered in `logoArtwork` in `src/content/media.ts`. `<Logo>` and `<ThemedLogo>` (`src/components/brand/logo.tsx`) draw them unmodified; size with a height class only
3. Favicon and app icons come from `AEVRYN_symbol.svg`: run `node scripts/generate-icons.mjs` after the symbol changes (writes `public/favicon.ico` and `public/brand/icons/*.png`)
4. Share images (`src/app/og/[page]/route.tsx`) carry the symbol bottom-right

Sizes, AVIF/WebP versions and lazy loading are automatic, and the layout
doesn't move when a placeholder is replaced.
