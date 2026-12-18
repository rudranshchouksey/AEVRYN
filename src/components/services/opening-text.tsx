import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Breadcrumbs } from "./breadcrumbs";

/**
 * Text block for a page opening: breadcrumb, eyebrow, an h1 whose lines rise
 * from masks (CSS — plays from server HTML, no hydration wait), standfirst.
 * Each service page places it inside its own art-directed composition.
 */
const v = (n: number) => ({ "--i": n }) as CSSProperties;
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function OpeningText({
  crumbs,
  eyebrow,
  headline,
  emphasis,
  tail,
  standfirst,
  size = "xl",
  className,
  id = "page-title",
}: {
  crumbs: readonly { label: string; href?: string }[];
  eyebrow: string;
  headline: readonly string[];
  emphasis: string;
  tail?: string;
  standfirst: string;
  size?: "xl" | "2xl";
  className?: string;
  id?: string;
}) {
  const last = headline.length - 1;
  return (
    <div className={className}>
      <div className="hero-fade" style={d(300)}>
        <Breadcrumbs items={crumbs} />
      </div>
      <p className="hero-fade mt-10 eyebrow text-fg-muted" style={d(450)}>
        {eyebrow}
      </p>
      <h1 id={id} className={cn("mt-5 font-display", size === "2xl" ? "text-display-2xl" : "text-display-xl")}>
        {headline.map((line, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="hero-line block overflow-hidden pb-[0.08em]">
              <span className="block" style={v(i)}>
                {line}
                {i === last && (
                  <>
                    {" "}
                    <em className="emphasis">{emphasis}</em>
                    {tail ? ` ${tail}` : null}
                  </>
                )}
              </span>
            </span>
          </span>
        ))}
      </h1>
      <p className="hero-fade mt-8 max-w-[46ch] text-lede text-fg-muted" style={d(800)}>
        {standfirst}
      </p>
    </div>
  );
}
