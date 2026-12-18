import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { pad } from "@/content/navigation";
import { engagementModels } from "@/content/services-pages/shared";

/** The four confirmed ways to engage AEVRYN. No prices — by decision. */
export function EngagementModels() {
  return (
    <Stagger as="ol" className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {engagementModels.map((m, i) => (
        <StaggerItem as="li" key={m.title} className="flex flex-col bg-canvas p-7">
          <span className="eyebrow tabular-nums text-fg-muted">{pad(i + 1)}</span>
          <h3 className="mt-10 font-display text-display-sm">{m.title}</h3>
          <p className="mt-3 text-small text-fg-muted">{m.body}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
