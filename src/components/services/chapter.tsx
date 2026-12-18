import type { ReactNode } from "react";
import { SectionHeading } from "@/components/home/section-heading";
import { cn } from "@/lib/cn";

/**
 * One chapter of a service page: a labelled section on a chosen ground with
 * an editorial heading. Pages choose order, ground and layout per chapter —
 * this only removes repetition, not art direction.
 */
export type Ground = "canvas" | "ink" | "lilac" | "persimmon" | "surface";

const grounds: Record<Ground, string> = {
  canvas: "paper",
  surface: "paper bg-surface",
  ink: "surface-ink paper bg-band text-fg",
  lilac: "surface-lilac bg-canvas text-fg",
  persimmon: "surface-persimmon bg-canvas text-fg",
};

export function Chapter({
  id,
  eyebrow,
  lines,
  emphasis,
  intro,
  ground = "canvas",
  size = "lg",
  headerClassName,
  className,
  rule = false,
  children,
}: {
  id: string;
  eyebrow: string;
  lines: readonly string[];
  emphasis: string;
  intro?: string;
  ground?: Ground;
  size?: "lg" | "xl";
  headerClassName?: string;
  className?: string;
  /** Hairline at the top — for consecutive chapters on the same ground. */
  rule?: boolean;
  children: ReactNode;
}) {
  return (
    // overflow-x: clip (not hidden): wide inner content — e.g. a scrollable
    // table — can't widen the mobile layout viewport, while sticky children
    // keep working because clip doesn't create a scroll container.
    <section aria-labelledby={id} className={cn(grounds[ground], "overflow-x-clip", rule && "border-t border-line")}>
      <div className={cn("container-site py-section", className)}>
        <SectionHeading id={id} eyebrow={eyebrow} lines={lines} emphasis={emphasis} intro={intro} size={size} className={headerClassName} />
        <div className="mt-section-sm">{children}</div>
      </div>
    </section>
  );
}
