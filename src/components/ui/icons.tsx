import { cn } from "@/lib/cn";

/* Minimal line icons drawn on a 24px grid with currentColor strokes. Decorative: aria-hidden. */

type IconProps = { className?: string };
const base = "shrink-0";

export function ArrowRight({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={cn(base, "size-[1.1em]", className)}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowUpRight({ className }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={cn(base, "size-[1.1em]", className)}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/** Plus that becomes a minus when `open` (vertical stroke rotates flat). */
export function PlusMinus({ open, className }: IconProps & { open: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" className={cn(base, "size-[1em]", className)}>
      <path d="M4 12h16" />
      <path d="M12 4v16" className={cn("origin-center transition-transform duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)]", open && "rotate-90")} />
    </svg>
  );
}
