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
import { branding as c } from "@/content/services-pages/branding";
import { BrandSystemTabs } from "./brand-system-tabs";
import { GlyphSpecimen } from "./glyph-specimen";

/**
 * 03 — Branding & Brand Establishment. A type specimen, turning to Lilac.
 * Opening: one glyph under construction. Signature: AEVRYN's own brand
 * system, opened up as a worked example.
 * Rhythm: Ivory → Lilac → Ivory → Surface → Ivory → Ink → Ivory → Surface → Lilac.
 */
export function BrandingPage() {
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site grid gap-10 pt-32 pb-section-sm lg:grid-cols-12 lg:items-end lg:gap-6 lg:pt-40">
          <OpeningText
            className="lg:col-span-7"
            crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Branding & Brand Establishment" }]}
            eyebrow={c.opening.eyebrow}
            headline={c.opening.headline}
            emphasis={c.opening.emphasis}
            standfirst={c.opening.standfirst}
          />
          <div className="mx-auto w-full max-w-[22rem] lg:col-span-5 lg:max-w-none lg:pl-8">
            <GlyphSpecimen />
          </div>
        </div>
      </section>

      <section aria-labelledby="story-title" className="surface-lilac bg-canvas text-fg">
        <div className="container-site py-section">
          <Narrative id="story-title" label="What a brand really is" lead={c.narrative.lead} body={c.narrative.body} />
        </div>
      </section>

      <Chapter id="capabilities-title" eyebrow="Capabilities" lines={["From a name", "to a whole"]} emphasis="system.">
        <CapabilityIndex items={c.capabilities} layout="stack" />
      </Chapter>

      <Chapter id="system-title" eyebrow={c.signature.eyebrow} lines={c.signature.headline} emphasis={c.signature.emphasis} intro={c.signature.intro} ground="surface">
        <BrandSystemTabs tabs={c.signature.items} />
      </Chapter>

      <Chapter id="deliverables-title" eyebrow="Deliverables" lines={["What you"]} emphasis="receive.">
        <DeliverablesSheet groups={c.deliverables} />
        <Reveal className="mt-14 max-w-[60ch] border-l-2 border-creative pl-6">
          <p className="eyebrow text-fg-muted">On naming</p>
          <p className="mt-3 text-fg-muted">{c.faqs[0].a}</p>
        </Reveal>
      </Chapter>

      <Chapter id="problems-title" eyebrow="Problems we solve" lines={["When a brand", "starts working"]} emphasis="against you." ground="ink">
        <ProblemList items={c.problems} />
      </Chapter>

      <Chapter id="audience-title" eyebrow="Who it’s for" lines={["Businesses, creators", "and"]} emphasis="people.">
        <AudienceList items={c.audiences} />
      </Chapter>

      <Chapter id="approach-title" eyebrow="How we work" lines={["Strategy before"]} emphasis="style." ground="surface">
        <ApproachTimeline steps={c.approach} />
      </Chapter>

      <RelatedWork division={c.slug} id="related-work-title" />
      <RelatedServices slugs={c.related} id="related-services-title" />
      <Faqs items={c.faqs} id="faq-title" />
      <Invitation id="enquiry-title" headline={c.enquiry.headline} emphasis={c.enquiry.emphasis} body={c.enquiry.body} cta="Start a project" href={`/contact?service=${c.slug}`} />
    </>
  );
}
