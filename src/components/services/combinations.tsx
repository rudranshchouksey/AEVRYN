import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { combinations } from "@/content/services-pages/shared";
import { services } from "@/content/services";

/** How divisions combine — four starting points, each linking to the divisions involved. */
export function Combinations() {
  return (
    <ol className="border-t border-line">
      {combinations.map((c, i) => (
        <Reveal as="li" key={c.situation} delay={i * 0.05} className="grid gap-5 border-b border-line py-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <h3 className="font-display text-display-md">{c.situation}</h3>
            <p className="mt-3 max-w-[40ch] text-fg-muted">{c.note}</p>
          </div>
          <ul aria-label={`Divisions for ${c.situation.toLowerCase()}`} className="flex flex-wrap items-center gap-x-3 gap-y-3 lg:col-span-7 lg:justify-end">
            {c.slugs.map((slug, j) => {
              const s = services.find((x) => x.slug === slug)!;
              return (
                <li key={slug} className="flex items-center gap-3">
                  {j > 0 && (
                    <span aria-hidden="true" className="font-display text-display-sm italic text-creative">
                      +
                    </span>
                  )}
                  <Link
                    href={s.href}
                    className="inline-flex min-h-11 items-center rounded-pill border border-line-strong px-5 text-small font-medium transition-colors duration-[var(--animate-duration-base)] hover:border-fg hover:bg-fg hover:text-canvas"
                  >
                    {s.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Reveal>
      ))}
    </ol>
  );
}
