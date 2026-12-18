import { brand } from "@/content/brand";
import { cn } from "@/lib/cn";

/**
 * TEMPORARY text-only placeholder for the AEVRYN logo.
 *
 * Set in DM Sans (interface face) — deliberately NOT Fraunces, and NOT a
 * recreation of the approved logo. Replace the internals with the approved
 * production artwork (public/brand/logo/) once supplied; every usage site
 * renders through this component, so the swap happens in one place.
 */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "text-[0.8125rem]",
    md: "text-[0.9375rem] sm:text-base",
    lg: "text-xl sm:text-2xl",
  } as const;
  return (
    <span
      data-logo-placeholder
      className={cn(
        "inline-block font-sans font-medium uppercase leading-none tracking-[0.34em] -mr-[0.34em]",
        sizes[size],
        className,
      )}
    >
      {brand.name}
    </span>
  );
}
