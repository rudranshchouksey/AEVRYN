import type { CSSProperties } from "react";
import { brand } from "@/content/brand";
import { wordmark } from "@/content/media";
import { cn } from "@/lib/cn";

/**
 * The AEVRYN logo, everywhere it appears.
 *
 * Until the approved artwork is registered in src/content/media.ts this is a
 * text-only placeholder in DM Sans (the interface face) — deliberately NOT
 * Fraunces, and NOT a recreation of the logo. With artwork, the SVG is used
 * as a mask filled with the current text colour, so it suits every surface.
 */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  if (wordmark) {
    const height = { sm: "h-3", md: "h-4 sm:h-[1.125rem]", lg: "h-6 sm:h-7" }[size];
    const mask = { aspectRatio: String(wordmark.ratio), mask: `url("${wordmark.src}") center / contain no-repeat` } as CSSProperties;
    return (
      <span className={cn("inline-block", className)}>
        <span aria-hidden="true" className={cn("block bg-current", height)} style={mask} />
        <span className="sr-only">{brand.name}</span>
      </span>
    );
  }
  const sizes = {
    sm: "text-[0.8125rem]",
    md: "text-[0.9375rem] sm:text-base",
    lg: "text-xl sm:text-2xl",
  } as const;
  return (
    <span data-logo-placeholder className={cn("inline-block font-sans font-medium uppercase leading-none tracking-[0.34em] -mr-[0.34em]", sizes[size], className)}>
      {brand.name}
    </span>
  );
}
