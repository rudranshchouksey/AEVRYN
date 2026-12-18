import { HorizontalGallery } from "@/components/media/horizontal-gallery";
import { SectionHeading } from "@/components/home/section-heading";
import { pad } from "@/content/navigation";

/*
 * "A journey, mapped" — Product Design's signature. Reuses the site's
 * HorizontalGallery (pinned on desktop, swipe on touch / reduced motion).
 * Each step names the question a person is silently asking, and the kind of
 * friction we look for there. A dashed path links the steps.
 */
type Step = { title: string; body: string; meta?: string };

export function JourneyMap({ id, eyebrow, lines, emphasis, intro, steps }: { id: string; eyebrow: string; lines: readonly string[]; emphasis: string; intro?: string; steps: readonly Step[] }) {
  return (
    <section aria-labelledby={id} className="surface-lilac bg-canvas text-fg">
      <HorizontalGallery
        label="Steps in a typical product journey"
        header={
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading id={id} eyebrow={eyebrow} lines={lines} emphasis={emphasis} size="lg" />
            {intro && <p className="max-w-[34ch] text-small text-fg-muted lg:text-right">{intro}</p>}
          </div>
        }
      >
        {steps.map((s, i) => (
          <article key={s.title} className="relative flex h-full w-[76vw] flex-col rounded-md bg-ivory p-7 text-ink sm:w-[20rem] lg:w-[22rem]">
            {/* The path continues to the next step */}
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-12 -right-8 hidden w-8 border-t border-dashed border-ink/40 sm:block xl:-right-12 xl:w-12" />}
            <div className="flex items-center justify-between">
              <span className="eyebrow tabular-nums text-graphite">Step {pad(i + 1)}</span>
              {s.meta && (
                <span className="eyebrow flex items-center gap-2 text-graphite">
                  <span aria-hidden="true" className="size-2 rounded-full bg-persimmon" />
                  {s.meta}
                </span>
              )}
            </div>
            <h3 className="mt-16 font-display text-display-md">{s.title}</h3>
            <p className="mt-4 text-graphite">{s.body}</p>
          </article>
        ))}
      </HorizontalGallery>
    </section>
  );
}
