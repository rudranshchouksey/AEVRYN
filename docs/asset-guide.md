# Logo and photography: what to supply

Send original files. The logo is never traced or redrawn from a JPEG.

| Asset | Format | Notes |
|---|---|---|
| Wordmark | SVG, one colour, text converted to outlines | Drawn in the surrounding text colour, so one file suits every background |
| Symbol / icon | SVG, plus a 180 × 180 PNG | Must read at 16px |
| Hero photo | JPEG or PNG, 4:5, at least 1600 × 2000 | Usage rights confirmed |
| Portraits of Divyani and Rudransh | JPEG or PNG, 4:5, at least 1600 × 2000 each | Usage rights confirmed |

For each photo also supply alt text (one sentence describing it), or
permission for a draft to be written for approval.

## Putting them in

1. Photos go in `public/media/`; set each entry in `src/content/media.ts`. `focus` (for example `"50% 30%"`) keeps the subject in frame
2. The wordmark goes in `public/brand/logo/`; set `wordmark` in the same file. Header, footer and menu switch over together
3. Replace `src/app/icon.svg`, and add the PNG as `src/app/apple-icon.png`
4. Share images (`src/app/og/[page]/route.tsx`) set the name as text; swap in the logo there

Sizes, AVIF/WebP versions and lazy loading are automatic, and the layout
doesn't move when a placeholder is replaced.
