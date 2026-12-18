import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ArrowRight } from "./icons";

/*
 * Buttons. Hover/focus is a fill that sweeps up from the baseline — an
 * editorial "ink rising" gesture rather than a colour fade.
 *   primary   Violet → Lilac sweep, label turns Ink   (both themes, ≥4.9:1 at rest, 9:1 on hover)
 *   secondary Outline → foreground sweep, label inverts
 * Pure CSS (server-renderable). Under reduced motion the global rule makes the
 * sweep instant — the colour change remains, the movement does not.
 */

type Variant = "primary" | "secondary";
type Size = "md" | "lg";

const root =
  "group/btn relative isolate inline-flex select-none items-center justify-center gap-3 overflow-hidden rounded-pill font-sans font-medium " +
  "transition-[color,border-color] duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)] " +
  "disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, { base: string; sweep: string; hoverText: string }> = {
  primary: { base: "bg-accent text-accent-fg", sweep: "bg-lilac", hoverText: "group-hover/btn:text-ink group-focus-visible/btn:text-ink" },
  secondary: { base: "border border-line-strong text-fg", sweep: "bg-fg", hoverText: "group-hover/btn:text-canvas group-focus-visible/btn:text-canvas" },
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-6 text-small",
  lg: "min-h-14 px-8 text-body",
};

function Inner({ variant, icon, children }: { variant: Variant; icon?: "arrow" | null; children: ReactNode }) {
  const v = variants[variant];
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-10 translate-y-[101%] rounded-[inherit] transition-transform duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)]",
          "group-hover/btn:translate-y-0 group-focus-visible/btn:translate-y-0",
          v.sweep,
        )}
      />
      <span className={cn("relative transition-colors duration-[var(--animate-duration-base)]", v.hoverText)}>
        {children}
      </span>
      {icon === "arrow" && (
        <ArrowRight
          className={cn(
            "relative transition-[transform,color] duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)] group-hover/btn:translate-x-1",
            v.hoverText,
          )}
        />
      )}
    </>
  );
}

export function buttonClasses({ variant = "primary", size = "md", className }: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(root, variants[variant].base, sizes[size], className);
}

type Shared = { variant?: Variant; size?: Size; icon?: "arrow" | null; className?: string; children: ReactNode };

export function ButtonLink({ href, variant = "primary", size, icon = "arrow", className, children, ...rest }: Shared & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  return (
    <Link href={href} className={buttonClasses({ variant, size, className })} {...rest}>
      <Inner variant={variant} icon={icon}>{children}</Inner>
    </Link>
  );
}

export function Button({ variant = "primary", size, icon = null, className, children, type = "button", ...rest }: Shared & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...rest}>
      <Inner variant={variant} icon={icon}>{children}</Inner>
    </button>
  );
}
