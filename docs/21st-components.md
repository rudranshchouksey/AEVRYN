# 21st.dev components — provenance and adaptation

Free tier: 2 code retrievals/day. Searches are free.

## Retrieved 2026-12-18

### #27229 Immersive Full Screen Navigation — hyperiux
https://21st.dev/@hyperiux/components/immersive-full-screen-nav
Used in: `src/components/layout/menu-overlay.tsx`, `src/lib/hooks/use-focus-trap.ts`, `.menu-roll*` in `globals.css`

Kept (structure/behaviour): clip-path curtain open/close; staggered index
reveal; character-roll hover via text-shadow duplicate; focus trap with
Escape and focus restore; reduced-motion → fade; scrollable panel on short
viewports.

Changed:
- GSAP → Framer Motion (no second animation library).
- Panel unmounted when closed. Original kept links tabbable inside an
  `aria-hidden` panel (keyboard users could reach invisible links).
- `role="dialog"` + `aria-modal` + label; rest of site made `inert`;
  panel portalled to `<body>`.
- Reduced-motion read via hook (original read it during render → SSR mismatch).
- State-aware labels ("Close menu"), no redundant `role="navigation"`.
- Scroll lock compensates scrollbar width (original caused layout shift).
- Added: Services disclosure with all eight divisions (desktop side panel,
  mobile inline accordion), current-page marker, thumb-zone CTA,
  safe-area padding, theme toggle.
- Removed: stock images, social icons, hard-coded colours/fonts. AEVRYN
  tokens only; two-layer Persimmon → Ink curtain.

### #24623 Scroll Horizontal Gallery — motion.dev
https://21st.dev/@motiondotdev/components/motion-scroll-horizontal
Reserved for Stage 6 (Work). Not yet integrated.

Pattern: tall section → sticky inner wrapper → `useScroll({ target })` →
`useTransform(progress, [0,1], [0, -distance])` on the track's `x`.

Planned adaptation:
- Window scroll, not the demo's nested scroll container.
- Distance measured from the real track width (ResizeObserver), not a
  fixed `ITEM_WIDTH`.
- Touch / narrow screens and reduced motion: native horizontal
  scroll-snap list instead of the pinned translate.
- Keyboard: every card is a focusable link; focusing a card scrolls it into view.
- `motion/react` import → `framer-motion` (already installed, same API).
- Placeholder frames clearly labelled until approved project media exists.

## Searched, not retrieved
Nav: 3D Fold Fullscreen Menu (#44651, gimmick); Motion Navigation Menu,
Fluid Menu, Circle Menu, floating menus (not full-screen/editorial).
Gallery: Horizontal Scroll Gallery (#20139, basic); Interactive Video
Portfolio Scroller (#24368, video-specific); Helix / 3D Parallax
Unfurling (off-brand gimmicks).
