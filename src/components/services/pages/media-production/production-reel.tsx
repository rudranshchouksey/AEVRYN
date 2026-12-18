import { SectionHeading } from "@/components/home/section-heading";
import { HorizontalGallery } from "@/components/media/horizontal-gallery";
import { pad } from "@/content/navigation";

/*
 * "From script to screen" — Media's signature. The production stages as
 * frames on a film strip (sprocket holes above and below), in the reusable
 * HorizontalGallery: pinned on desktop, swipe on touch / reduced motion.
 * Each frame says who leads that stage — AEVRYN, or AEVRYN with partners.
 */
type Stage = { title: string; body: string; meta?: string };

function Sprockets() {
  return (
    <div aria-hidden="true" className="flex justify-between px-3 py-2">
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={i} className="h-2.5 w-4 rounded-[2px] bg-ivory/80" />
      ))}
    </div>
  );
}

export function ProductionReel({ id, eyebrow, lines, emphasis, intro, stages }: { id: string; eyebrow: string; lines: readonly string[]; emphasis: string; intro?: string; stages: readonly Stage[] }) {
  return (
    <section aria-labelledby={id} className="surface-ink paper bg-band text-fg">
      <HorizontalGallery
        label="Production stages"
        header={
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading id={id} eyebrow={eyebrow} lines={lines} emphasis={emphasis} size="lg" />
            {intro && <p className="max-w-[34ch] text-small text-fg-muted lg:text-right">{intro}</p>}
          </div>
        }
      >
        {stages.map((s, i) => (
          <article key={s.title} className="w-[78vw] rounded-sm bg-ink sm:w-[24rem] lg:w-[28rem]">
            <Sprockets />
            <div className="surface-ivory mx-3 flex aspect-[16/10] flex-col justify-between bg-canvas p-6 text-fg">
              <div className="flex items-center justify-between">
                <span className="eyebrow tabular-nums text-fg-muted">Scene {pad(i + 1)}</span>
                {s.meta && <span className="eyebrow text-fg-muted">{s.meta}</span>}
              </div>
              <div>
                <h3 className="font-display text-display-md">{s.title}</h3>
                <p className="mt-2 text-small text-fg-muted">{s.body}</p>
              </div>
            </div>
            <Sprockets />
          </article>
        ))}
      </HorizontalGallery>
    </section>
  );
}
