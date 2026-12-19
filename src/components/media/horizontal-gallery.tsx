"use client";

import { useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import * as motion from "framer-motion/m";
import { Children, useCallback, useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { ArrowRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { useMediaQuery } from "@/lib/hooks/use-media-query";

/*
 * Reusable horizontal gallery.
 *
 * Adapted from 21st.dev "Scroll Horizontal Gallery" (motion.dev, #24623) per
 * the plan in docs/21st-components.md:
 *
 *  PINNED  (desktop, fine pointer, motion allowed): a tall section with a
 *          sticky viewport; native vertical scroll drives the track's x.
 *          Scroll length = the track's real overflow (ResizeObserver), so
 *          one wheel-notch moves the work by one notch — never hijacked.
 *          Keyboard: focusing a card scrolls the page to bring it on screen.
 *  NATIVE  (touch, narrow screens, reduced motion, before hydration):
 *          a scroll-snap row the visitor swipes, plus previous/next buttons.
 */

type Props = {
  /** Section heading block; stays visible while the work moves. */
  header: ReactNode;
  /** One element per item; each is wrapped in an <li>. */
  children: ReactNode;
  label: string;
  className?: string;
};

function Progress({ value }: { value: MotionValue<number> }) {
  return (
    <div aria-hidden="true" className="h-px w-full bg-line">
      <motion.div className="h-px origin-left bg-creative" style={{ scaleX: value }} />
    </div>
  );
}

function PinnedGallery({ header, children, label, className }: Props) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  // Keyboard: bring a focused card into view by scrolling the page to the matching point.
  const onFocus = useCallback(
    (e: FocusEvent<HTMLUListElement>) => {
      const section = sectionRef.current;
      const li = (e.target as HTMLElement).closest("li");
      if (!section || !li || distance === 0) return;
      const target = Math.min(1, Math.max(0, (li.offsetLeft - window.innerWidth * 0.08) / distance));
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + target * distance, behavior: "auto" });
    },
    [distance],
  );

  return (
    <div ref={sectionRef} className={cn("relative", className)} style={{ height: `calc(100vh + ${distance}px)` }}>
      {/* overflow-clip (not hidden): a clipped box can't be scrolled programmatically, so the
          browser's own focus-scroll can't shift the track on top of our translate. */}
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-10 overflow-clip py-24">
        <div className="container-site">{header}</div>
        <motion.ul ref={trackRef} aria-label={label} onFocus={onFocus} style={{ x }} className="flex w-max items-end gap-8 px-[var(--spacing-gutter)] xl:gap-12">
          {Children.map(children, (child) => (
            <li className="shrink-0">{child}</li>
          ))}
        </motion.ul>
        <div className="container-site">
          <Progress value={scrollYProgress} />
        </div>
      </div>
    </div>
  );
}

function NativeGallery({ header, children, label, className }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const { scrollXProgress } = useScroll({ container: scroller });

  useMotionValueEvent(scrollXProgress, "change", (p) => setEdge({ start: p <= 0.01, end: p >= 0.99 }));

  const step = (dir: 1 | -1) => {
    const el = scroller.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: "smooth" });
  };

  return (
    <div className={cn("py-section-sm", className)}>
      <div className="container-site">{header}</div>
      {/* The scroller is a focusable, labelled region so keyboard users can
          reach it and scroll with the arrow keys even when the cards contain
          no links (axe: scrollable-region-focusable). */}
      <div
        ref={scroller}
        role="region"
        aria-label={`${label} — scroll horizontally`}
        tabIndex={0}
        className="mt-10 overflow-x-auto overscroll-x-contain pb-4 [scroll-padding-inline:var(--spacing-gutter)] [scrollbar-width:none] focus-visible:outline-offset-[-2px] [&::-webkit-scrollbar]:hidden"
      >
        <ul aria-label={label} className="flex w-max snap-x snap-mandatory items-end gap-4 px-[var(--spacing-gutter)] sm:gap-6">
          {Children.map(children, (child) => (
            <li className="shrink-0 snap-start">{child}</li>
          ))}
        </ul>
      </div>
      <div className="container-site mt-6 flex items-center gap-6">
        <div className="flex-1">
          <Progress value={scrollXProgress} />
        </div>
        <div className="flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              disabled={dir === -1 ? edge.start : edge.end}
              aria-label={dir === -1 ? "Previous projects" : "Next projects"}
              className="inline-flex size-11 items-center justify-center rounded-full border border-line-strong transition-[border-color,opacity] hover:border-fg disabled:opacity-35"
            >
              <ArrowRight className={dir === -1 ? "rotate-180" : undefined} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HorizontalGallery(props: Props) {
  const pinned = useMediaQuery("(min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  return pinned ? <PinnedGallery {...props} /> : <NativeGallery {...props} />;
}
