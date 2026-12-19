import { PhotoSlot } from "@/components/media/photo-slot";
import { photos } from "@/content/media";
import { ClipReveal, Reveal } from "@/components/motion/reveal";
import { founders } from "@/content/home";
import { cn } from "@/lib/cn";
import { SectionHeading } from "./section-heading";

/**
 * SECTION 6 — The Founders. An asymmetric spread: two portraits offset like
 * facing pages, joined by an ampersand. Roles and responsibilities only —
 * no invented biography. Portraits are labelled placeholders until approved
 * photographs are supplied.
 */
export function Founders() {
  const [divyani, rudransh] = founders.people;
  return (
    <section aria-labelledby="founders-title" className="paper border-t border-line">
      <div className="container-site py-section">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-6">
          <SectionHeading
            id="founders-title"
            eyebrow={founders.eyebrow}
            lines={[founders.headline.lead, founders.headline.tail]}
            emphasis={founders.headline.emphasis}
            size="lg"
            className="lg:col-span-7"
          />
          <Reveal className="lg:col-span-4 lg:col-start-9">
            <p className="text-lede text-fg-muted">{founders.intro}</p>
          </Reveal>
        </div>

        <div className="mt-section-sm grid grid-cols-12 gap-y-16 sm:gap-x-6">
          {[divyani, rudransh].map((p, i) => (
            <article
              key={p.name}
              aria-labelledby={`founder-${i}`}
              className={cn(
                "col-span-12",
                i === 0 ? "sm:col-span-6 lg:col-span-5" : "w-[88%] justify-self-end sm:w-auto sm:col-span-6 sm:mt-40 lg:col-span-5 lg:col-start-8",
              )}
            >
              <ClipReveal delay={i * 0.15} className="rounded-sm">
                <PhotoSlot
                  photo={i === 0 ? photos.divyani : photos.rudransh}
                  label={`Portrait of ${p.name}`}
                  kind="Portrait"
                  tone={i === 0 ? "lilac" : "paper"}
                  sizes="(min-width: 1024px) 40vw, (min-width: 640px) 48vw, 92vw"
                  className="aspect-[4/5] w-full"
                />
              </ClipReveal>
              <Reveal delay={0.1}>
                <p className="mt-6 eyebrow text-fg-muted">{p.role}</p>
                <h3 id={`founder-${i}`} className="mt-2 font-display text-display-md">
                  {p.name}
                </h3>
                <p className="mt-4 max-w-[44ch] text-fg-muted">{p.body}</p>
              </Reveal>
            </article>
          ))}

          {/* The join */}
          <div aria-hidden="true" className="col-span-12 -my-6 hidden items-center justify-center lg:col-span-2 lg:col-start-6 lg:row-start-1 lg:flex">
            <span className="font-display text-[clamp(6rem,9vw,9rem)] italic leading-none text-creative">&amp;</span>
          </div>
        </div>

        <Reveal className="mt-section-sm grid lg:grid-cols-12">
          <p className="font-display text-display-sm lg:col-span-8 lg:col-start-3">{founders.closing}</p>
        </Reveal>
      </div>
    </section>
  );
}
