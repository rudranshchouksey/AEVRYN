import { ApproachTimeline } from "@/components/home/approach-timeline";
import { Reveal } from "@/components/motion/reveal";
import { Invitation } from "@/components/sections/invitation";
import { AudienceList } from "@/components/services/audience-list";
import { CapabilityIndex } from "@/components/services/capability-index";
import { Chapter } from "@/components/services/chapter";
import { DeliverablesSheet } from "@/components/services/deliverables-sheet";
import { Faqs } from "@/components/services/faqs";
import { Narrative } from "@/components/services/narrative";
import { OpeningText } from "@/components/services/opening-text";
import { ProblemList } from "@/components/services/problem-list";
import { RelatedServices } from "@/components/services/related-services";
import { RelatedWork } from "@/components/services/related-work";
import { mediaProduction as c } from "@/content/services-pages/media-production";
import { ProductionReel } from "./production-reel";
import { Timecode } from "./timecode";

/**
 * 06 — Media & Content Production. Ink, cinematic.
 * Opening: a letterbox frame opens from a slit, with a running timecode and
 * REC light. Signature: the production reel (film strip gallery).
 */
export function MediaProductionPage() {
  return (
    <>
      <section aria-labelledby="page-title" data-header-tone="ink" className="surface-ink bg-band text-fg">
        <div className="flex min-h-[100svh] flex-col justify-center pt-24 pb-10">
          <div className="letterbox-frame relative mx-[var(--spacing-gutter)] bg-surface">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-5 top-4 flex items-center justify-between text-small text-fg-muted sm:inset-x-8 sm:top-6">
              <Timecode className="font-sans tabular-nums tracking-[0.12em]" />
              <span className="eyebrow flex items-center gap-2">
                <span className="rec-dot size-2.5 rounded-full bg-persimmon" /> Rec
              </span>
            </div>
            <span aria-hidden="true" className="absolute bottom-4 left-5 size-4 border-b border-l border-line-strong sm:left-8" />
            <span aria-hidden="true" className="absolute right-5 bottom-4 size-4 border-r border-b border-line-strong sm:right-8" />
            <div className="px-5 pt-20 pb-16 sm:px-8 lg:px-16 lg:pt-28 lg:pb-24">
              <OpeningText
                size="2xl"
                crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Media & Content Production" }]}
                eyebrow={c.opening.eyebrow}
                headline={c.opening.headline}
                emphasis={c.opening.emphasis}
                standfirst={c.opening.standfirst}
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="story-title" className="surface-ink paper bg-band text-fg">
        <div className="container-site pt-section-sm pb-section">
          <Narrative id="story-title" label="On making things worth watching" lead={c.narrative.lead} body={c.narrative.body} />
        </div>
      </section>

      <Chapter id="capabilities-title" eyebrow="Capabilities" lines={["Everything from the", "first frame to the"]} emphasis="final cut.">
        <CapabilityIndex items={c.capabilities} layout="rows" />
      </Chapter>

      <ProductionReel id="reel-title" eyebrow={c.signature.eyebrow} lines={c.signature.headline} emphasis={c.signature.emphasis} intro={c.signature.intro} stages={c.signature.items} />

      <Chapter id="deliverables-title" eyebrow="Deliverables" lines={["What you"]} emphasis="receive.">
        <DeliverablesSheet groups={c.deliverables} />
        {c.delivery && (
          <Reveal className="mt-14 max-w-[62ch] border-l-2 border-creative pl-6">
            <p className="eyebrow text-fg-muted">Who makes what</p>
            <p className="mt-3 text-fg-muted">{c.delivery}</p>
          </Reveal>
        )}
      </Chapter>

      <Chapter id="problems-title" eyebrow="Problems we solve" lines={["Content that"]} emphasis="disappears." ground="lilac">
        <ProblemList items={c.problems} />
      </Chapter>

      <Chapter id="audience-title" eyebrow="Who it’s for" lines={["Stories for brands,", "creators and"]} emphasis="people.">
        <AudienceList items={c.audiences} />
      </Chapter>

      <Chapter id="approach-title" eyebrow="How we work" lines={["Planned before", "a single"]} emphasis="frame." ground="surface">
        <ApproachTimeline steps={c.approach} />
      </Chapter>

      <RelatedWork division={c.slug} id="related-work-title" />
      <RelatedServices slugs={c.related} id="related-services-title" />
      <Faqs items={c.faqs} id="faq-title" />
      <Invitation id="enquiry-title" headline={c.enquiry.headline} emphasis={c.enquiry.emphasis} body={c.enquiry.body} cta="Start a project" href={`/contact?service=${c.slug}`} />
    </>
  );
}
