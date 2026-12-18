import { ApproachTimeline } from "@/components/home/approach-timeline";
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
import { Reveal } from "@/components/motion/reveal";
import { technologyAi as c } from "@/content/services-pages/technology-ai";
import { AnatomyStack } from "./anatomy-stack";
import { SignalField } from "./signal-field";

/**
 * 01 — Technology & AI. Ink-led and systematic.
 * Opening: an interactive signal lattice. Signature: the exploded product
 * stack. Rhythm: Ink → Ink → Ivory → Ivory → Ink → Ivory → Surface → Ivory → Lilac.
 */
export function TechnologyAiPage() {
  return (
    <>
      <section aria-labelledby="page-title" data-header-tone="ink" className="surface-ink bg-band text-fg">
        <SignalField className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
          <div className="container-site relative grid gap-12 pt-36 pb-16 lg:grid-cols-12 lg:items-end lg:pb-24">
            <OpeningText
              className="lg:col-span-8"
              size="2xl"
              crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Technology & AI" }]}
              eyebrow={c.opening.eyebrow}
              headline={c.opening.headline}
              emphasis={c.opening.emphasis}
              standfirst={c.opening.standfirst}
            />
            <ul aria-label="What we build" className="hero-fade eyebrow space-y-3 text-fg-muted lg:col-span-3 lg:col-start-10" style={{ "--d": "1100ms" } as React.CSSProperties}>
              {c.capabilities.map((cap) => (
                <li key={cap.title} className="flex items-center gap-3">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-emphasis" />
                  {cap.title}
                </li>
              ))}
            </ul>
          </div>
        </SignalField>
      </section>

      <section aria-labelledby="story-title" className="surface-ink paper bg-band text-fg">
        <div className="container-site pt-section-sm pb-section">
          <Narrative id="story-title" label="Why it matters" lead={c.narrative.lead} body={c.narrative.body} />
        </div>
      </section>

      <Chapter id="anatomy-title" eyebrow={c.signature.eyebrow} lines={c.signature.headline} emphasis={c.signature.emphasis} intro={c.signature.intro}>
        <AnatomyStack layers={c.signature.items} />
      </Chapter>

      <Chapter id="capabilities-title" eyebrow="Capabilities" lines={["What we build,", "and keep"]} emphasis="building." rule>
        <CapabilityIndex items={c.capabilities} layout="rows" />
      </Chapter>

      <Chapter id="problems-title" eyebrow="Problems we solve" lines={["Sound"]} emphasis="familiar?" ground="ink">
        <ProblemList items={c.problems} />
      </Chapter>

      <Chapter id="deliverables-title" eyebrow="Deliverables" lines={["What you"]} emphasis="receive.">
        <DeliverablesSheet groups={c.deliverables} />
        {c.delivery && (
          <Reveal className="mt-14 grid gap-4 border-l-2 border-creative pl-6 lg:max-w-[60ch]">
            <p className="eyebrow text-fg-muted">After launch</p>
            <p className="font-display text-display-sm">{c.delivery}</p>
          </Reveal>
        )}
      </Chapter>

      <Chapter id="audience-title" eyebrow="Who it’s for" lines={["Built for teams", "of every"]} emphasis="size." ground="surface">
        <AudienceList items={c.audiences} />
      </Chapter>

      <Chapter id="approach-title" eyebrow="How we work" lines={["From workflow", "to working"]} emphasis="software.">
        <ApproachTimeline steps={c.approach} />
      </Chapter>

      <RelatedWork division={c.slug} id="related-work-title" />
      <RelatedServices slugs={c.related} id="related-services-title" />
      <Faqs items={c.faqs} id="faq-title" />
      <Invitation id="enquiry-title" headline={c.enquiry.headline} emphasis={c.enquiry.emphasis} body={c.enquiry.body} cta="Start a project" href={`/contact?service=${c.slug}`} />
    </>
  );
}
