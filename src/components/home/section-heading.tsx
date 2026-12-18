import { Fragment } from "react";
import { Reveal, RevealLines } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";

/**
 * Editorial section opener: eyebrow, a headline that rises line by line with
 * its final word in italic emphasis, and an optional standfirst.
 */
export function SectionHeading({
  id,
  eyebrow,
  lines,
  emphasis,
  intro,
  className,
  size = "xl",
}: {
  id: string;
  eyebrow: string;
  lines: readonly string[];
  emphasis: string;
  intro?: string;
  className?: string;
  size?: "lg" | "xl";
}) {
  const last = lines.length - 1;
  return (
    <header className={cn("max-w-[56rem]", className)}>
      <p className="eyebrow text-fg-muted">{eyebrow}</p>
      <RevealLines as="h2" id={id} className={cn("mt-6", size === "xl" ? "text-display-xl" : "text-display-lg")}>
        {lines.map((line, i) =>
          <Fragment key={i}>
            {line}
            {i === last && (
              <>
                {" "}
                <span className="emphasis">{emphasis}</span>
              </>
            )}
          </Fragment>
        )}
      </RevealLines>
      {intro && (
        <Reveal delay={0.25}>
          <p className="mt-8 max-w-[46ch] text-lede text-fg-muted">{intro}</p>
        </Reveal>
      )}
    </header>
  );
}
