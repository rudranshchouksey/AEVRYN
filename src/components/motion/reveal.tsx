import { Children, Fragment, type CSSProperties, type ReactNode } from "react";
import { duration, ease, stagger } from "@/lib/motion";

/*
 * Scroll-reveal primitives. These are plain elements: the movement is CSS
 * (globals.css, "Scroll reveals") and one observer for the whole page marks
 * what has come into view (reveal-observer.tsx). Nothing here needs
 * hydrating, which keeps phones responsive while a page loads.
 *
 * Every element carries data-reveal so the <noscript> rule in the root layout
 * can show content without JavaScript. Under reduced motion nothing moves.
 *
 *   data-reveal      what the element does when shown
 *   data-reveal-on   this element is the trigger: "block" or "list"
 *   data-each/-delay pacing for the elements it triggers, in seconds
 */

type Tag = "div" | "section" | "article" | "header" | "footer" | "li" | "ul" | "ol" | "p" | "span" | "figure";
type HeadingTag = "h1" | "h2" | "h3" | "h4" | "p" | "span";

const after = (delay: number) => (delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined);

/* ── Reveal: fade + rise on entering the viewport ──────────────────── */

export function Reveal({
  children,
  as: Component = "div",
  variant = "fadeUp",
  delay = 0,
  className,
}: {
  children: ReactNode;
  as?: Tag;
  variant?: "fadeUp" | "fade";
  delay?: number;
  className?: string;
}) {
  return (
    <Component data-reveal={variant === "fade" ? "fade" : "up"} data-reveal-on="block" className={className} style={after(delay)}>
      {children}
    </Component>
  );
}

/* ── Stagger: children reveal in sequence ──────────────────────────── */

export function Stagger({
  children,
  as: Component = "div",
  each = stagger.items,
  delay = 0,
  className,
}: {
  children: ReactNode;
  as?: Tag;
  each?: number;
  delay?: number;
  className?: string;
}) {
  return (
    <Component data-reveal="group" data-reveal-on="list" data-each={each} data-delay={delay || undefined} className={className}>
      {children}
    </Component>
  );
}

export function StaggerItem({ children, as: Component = "div", className }: { children: ReactNode; as?: Tag; className?: string }) {
  return (
    <Component data-reveal="up" className={className}>
      {children}
    </Component>
  );
}

/* ── RevealWords: headline words rise from masks ───────────────────── */

/**
 * Splits plain text into words that rise from individual masks.
 * Screen readers get the intact sentence; the split copy is aria-hidden.
 */
export function RevealWords({ text, as: Component = "h2", className, delay = 0, id }: { text: string; id?: string; as?: HeadingTag; className?: string; delay?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Component id={id} data-reveal="group" data-reveal-on="block" data-each={stagger.words} data-delay={delay || undefined} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom -mb-[0.08em]">
            <span data-reveal="mask" className="inline-block">
              {word}
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Component>
  );
}

/* ── RevealLines: pre-composed lines (may contain emphasis) ─────────── */

/**
 * Each child is one visual line rising from its own mask. Use when a
 * headline mixes roman and italic emphasis:
 *   <RevealLines as="h2"><>{taglineParts[0]}</><><span className="emphasis">{taglineParts[1]}</span></></RevealLines>
 */
export function RevealLines({ children, as: Component = "h2", className, delay = 0, id }: { children: ReactNode; id?: string; as?: HeadingTag; className?: string; delay?: number }) {
  return (
    <Component id={id} data-reveal="group" data-reveal-on="block" data-each={stagger.lines} data-delay={delay || undefined} className={className}>
      {Children.map(children, (line, i) => (
        <Fragment key={i}>
          {/* A real space between lines, so the accessible name reads "only the", not "onlythe". */}
          {i > 0 && " "}
          <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
            <span data-reveal="mask" className="block">
              {line}
            </span>
          </span>
        </Fragment>
      ))}
    </Component>
  );
}

/* ── ClipReveal: media wipes into view ─────────────────────────────── */

export function ClipReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  // The viewport trigger sits on an UNCLIPPED wrapper: Chrome's
  // IntersectionObserver treats an element's own clip-path as visibility,
  // so a box starting at inset(100%) would never report itself in view.
  return (
    <div data-reveal="group" data-reveal-on="block" data-delay={delay || undefined} className={className}>
      <div data-reveal="clip" className="h-full w-full overflow-hidden rounded-[inherit]">
        <div data-reveal="settle" className="h-full w-full">
          {children}
        </div>
      </div>
    </div>
  );
}

/** The CSS timings, from the shared motion language so the two can't drift apart. */
const bezier = (e: readonly number[]) => `cubic-bezier(${e.join(",")})`;
export const revealTimings = `:root{--reveal-time:${duration.slow}s;--reveal-wipe:${duration.cinematic}s;--reveal-ease:${bezier(ease.cinematic)};--reveal-wipe-ease:${bezier(ease.editorial)}}`;
