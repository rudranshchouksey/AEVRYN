import { Reveal } from "@/components/motion/reveal";
import { ArrowRight } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** Problems addressed: the situation a client recognises → how we respond. */
export function ProblemList({
  items,
  className,
}: {
  items: readonly { problem: string; response: string }[];
  className?: string;
}) {
  return (
    <ul className={cn("border-t border-line", className)}>
      {items.map((p, i) => (
        <Reveal as="li" key={p.problem} delay={i * 0.06} className="grid gap-4 border-b border-line py-8 md:grid-cols-12 md:items-baseline md:gap-6">
          <p className="font-display text-display-sm md:col-span-6">
            <span className="sr-only">Problem: </span>
            {p.problem}
          </p>
          <span aria-hidden="true" className="hidden text-creative md:col-span-1 md:block">
            <ArrowRight className="size-6" />
          </span>
          <p className="max-w-[48ch] text-fg-muted md:col-span-5">
            <span className="sr-only">How we help: </span>
            {p.response}
          </p>
        </Reveal>
      ))}
    </ul>
  );
}
