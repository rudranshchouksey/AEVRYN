import type { CSSProperties } from "react";
import { taglineParts } from "@/content/brand";
import { hero } from "@/content/home";
import { HeroCollage } from "./hero-collage";

/**
 * SECTION 1 — The Arrival.
 * Headline lines rise from masks (CSS), the collage assembles, then copy and
 * tagline settle in. Asymmetric 12-column grid: the headline runs across the
 * collage so type and image share the same plane, as on a printed spread.
 */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const i = (n: number) => ({ "--i": n }) as CSSProperties;

export function Hero() {
  const [made, seen] = taglineParts;
  return (
    <section aria-labelledby="hero-title" className="paper relative overflow-x-clip">
      <div className="container-site grid min-h-[100svh] grid-cols-12 content-end gap-x-6 gap-y-8 pt-28 pb-12 sm:gap-y-10 lg:content-center lg:gap-y-12 lg:pt-32 lg:pb-20">
        {/* Masthead line */}
        <div className="hero-fade col-span-12 flex items-start justify-between gap-6 lg:col-start-1 lg:row-start-1" style={d(500)}>
          <p className="eyebrow max-w-[32ch] text-fg-muted">{hero.eyebrow}</p>
          <ul aria-label="AEVRYN works across" className="eyebrow hidden text-right leading-[2] sm:block">
            {hero.disciplines.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>

        {/* Headline — crosses into the collage on desktop */}
        <h1
          id="hero-title"
          className="relative z-10 col-span-12 font-display text-[clamp(2.75rem,1rem+7.6vw,10.5rem)] leading-[0.94] tracking-[-0.035em] lg:col-span-10 lg:col-start-1 lg:row-start-2"
        >
          <span className="hero-line block overflow-hidden pb-[0.06em]">
            <span className="block" style={i(0)}>
              {hero.headline.lead}
            </span>
          </span>{" "}
          <span className="hero-line block overflow-hidden pb-[0.1em]">
            <span className="block" style={i(1)}>
              {hero.headline.tail} <em className="emphasis">{hero.headline.emphasis}</em>
            </span>
          </span>
        </h1>

        {/* Supporting copy */}
        <p className="hero-fade col-span-12 max-w-[38ch] text-lede text-fg-muted sm:col-span-9 lg:col-span-5 lg:col-start-1 lg:row-start-3" style={d(800)}>
          {hero.body}
        </p>

        {/* Collage — after the copy on small screens; on desktop it fills rows 2–4 on the right,
            under the headline's tail (row 1 belongs to the full-width masthead). */}
        <div className="col-span-12 sm:col-span-8 sm:col-start-5 lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-2 lg:self-center lg:pl-4">
          <HeroCollage />
        </div>

        {/* Tagline */}
        <div className="hero-fade col-span-12 flex items-center gap-5 lg:col-span-7 lg:col-start-1 lg:row-start-4" style={d(1000)}>
          <span aria-hidden="true" className="h-px w-10 shrink-0 bg-creative sm:w-14" />
          {/* Each sentence stays whole, so narrow screens break between them. */}
          <p className="font-display text-display-sm">
            <span className="inline-block">{made}</span> <span className="emphasis inline-block">{seen}</span>
          </p>
        </div>
      </div>

      {/* Scroll cue (desktop) */}
      <div aria-hidden="true" className="hero-fade pointer-events-none absolute bottom-8 right-[var(--spacing-gutter)] hidden flex-col items-center gap-3 lg:flex" style={d(1600)}>
        <span className="eyebrow text-fg-muted [writing-mode:vertical-rl]">Scroll</span>
        <span className="relative h-14 w-px bg-line">
          <span className="hero-cue-line absolute inset-0 bg-fg" />
        </span>
      </div>
    </section>
  );
}
