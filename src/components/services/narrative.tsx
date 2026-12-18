import { Reveal } from "@/components/motion/reveal";
import { ScrollHighlight } from "@/components/motion/scroll-highlight";
import { cn } from "@/lib/cn";

/**
 * The page's story: a read-along lead (words brighten as you scroll) and
 * supporting paragraphs. "split" sets the lead beside a marginal label;
 * "wide" lets the lead run across the measure.
 */
export function Narrative({
  lead,
  body,
  label,
  id,
  layout = "split",
  className,
}: {
  lead: string;
  body: readonly string[];
  label: string;
  /** Heading id — the enclosing section is labelled by this h2. */
  id: string;
  layout?: "split" | "wide";
  className?: string;
}) {
  return (
    <div className={cn("grid gap-10 lg:grid-cols-12 lg:gap-6", className)}>
      <h2 id={id} className={cn("eyebrow font-sans text-fg-muted", layout === "split" ? "lg:col-span-3" : "lg:col-span-12")}>
        {label}
      </h2>
      <div className={layout === "split" ? "lg:col-span-8 lg:col-start-5" : "lg:col-span-10"}>
        <ScrollHighlight text={lead} className={cn("font-display leading-[1.25]", layout === "wide" ? "text-display-md" : "text-display-sm")} />
        <div className="mt-10 grid gap-6 md:grid-cols-2 md:gap-8">
          {body.map((p, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <p className="text-fg-muted">{p}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
