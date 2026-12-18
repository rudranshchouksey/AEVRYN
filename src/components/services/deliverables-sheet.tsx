import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";

/**
 * Deliverables as a specimen sheet: grouped, ruled columns of concrete
 * outputs — what you actually receive.
 */
export function DeliverablesSheet({
  groups,
  className,
}: {
  groups: readonly { group: string; items: readonly string[] }[];
  className?: string;
}) {
  return (
    <div className={cn("grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8", className)}>
      {groups.map((g, i) => (
        <Reveal key={g.group} delay={i * 0.08}>
          <h3 className="eyebrow border-b border-line-strong pb-3">{g.group}</h3>
          <ul className="mt-2">
            {g.items.map((item) => (
              <li key={item} className="flex items-baseline gap-3 border-b border-line py-3">
                <span aria-hidden="true" className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-creative" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </div>
  );
}
