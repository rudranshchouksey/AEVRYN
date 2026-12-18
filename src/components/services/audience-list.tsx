import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { audienceLabels } from "@/content/services-pages/shared";
import type { Audience } from "@/content/services-pages/types";
import { cn } from "@/lib/cn";

/** "Who it's for" — only the audiences relevant to this service, each with a specific note. */
export function AudienceList({
  items,
  className,
}: {
  items: readonly { audience: Audience; note: string }[];
  className?: string;
}) {
  return (
    <Stagger as="ul" className={cn("grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-3", className)}>
      {items.map((a) => (
        <StaggerItem as="li" key={a.audience} className="bg-canvas p-6">
          <h3 className="font-display text-[1.375rem] leading-tight">{audienceLabels[a.audience]}</h3>
          <p className="mt-2 text-small text-fg-muted">{a.note}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
