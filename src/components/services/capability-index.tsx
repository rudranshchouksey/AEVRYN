import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { pad } from "@/content/navigation";
import { cn } from "@/lib/cn";

/**
 * Capabilities. Three art-directable layouts:
 *  "rows"    — full-width numbered rows, title left / description right
 *  "columns" — two-column index with hairline rules
 *  "stack"   — large titles stacked, descriptions tucked beneath
 */
export function CapabilityIndex({
  items,
  layout = "rows",
  className,
}: {
  items: readonly { title: string; body: string }[];
  layout?: "rows" | "columns" | "stack";
  className?: string;
}) {
  if (layout === "columns") {
    return (
      <Stagger as="ol" className={cn("grid gap-x-10 border-t border-line sm:grid-cols-2", className)}>
        {items.map((c, i) => (
          <StaggerItem as="li" key={c.title} className="border-b border-line py-6">
            <p className="eyebrow tabular-nums text-fg-muted">{pad(i + 1)}</p>
            <h3 className="mt-3 font-display text-display-sm">{c.title}</h3>
            <p className="mt-2 max-w-[44ch] text-fg-muted">{c.body}</p>
          </StaggerItem>
        ))}
      </Stagger>
    );
  }
  if (layout === "stack") {
    return (
      <Stagger as="ol" className={cn("space-y-10", className)}>
        {items.map((c, i) => (
          <StaggerItem as="li" key={c.title} className="grid gap-3 sm:grid-cols-[4rem_1fr]">
            <span className="eyebrow pt-3 tabular-nums text-fg-muted">{pad(i + 1)}</span>
            <div>
              <h3 className="font-display text-display-md">{c.title}</h3>
              <p className="mt-3 max-w-[52ch] text-fg-muted">{c.body}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    );
  }
  return (
    <Stagger as="ol" className={cn("border-t border-line", className)}>
      {items.map((c, i) => (
        <StaggerItem as="li" key={c.title} className="grid gap-3 border-b border-line py-7 md:grid-cols-12 md:gap-6">
          <span className="eyebrow tabular-nums text-fg-muted md:col-span-1 md:pt-2">{pad(i + 1)}</span>
          <h3 className="font-display text-display-sm md:col-span-5">{c.title}</h3>
          <p className="max-w-[52ch] text-fg-muted md:col-span-6">{c.body}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
