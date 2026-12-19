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
import { talentPartnerships as c } from "@/content/services-pages/talent-partnerships";
import { FitCriteria } from "./fit-criteria";
import { OverlapCircles } from "./overlap-circles";

/**
 * 07 — Talent & Creator Partnerships. Lilac-led, relational.
 * Opening: Brand, Creator and Audience drift into overlap — "Fit".
 * Signature: the four fit criteria, each lighting the relationship it tests.
 */
export function TalentPartnershipsPage() {
  return (
    <>
      <section aria-labelledby="page-title" data-header-tone="lilac" className="surface-lilac relative overflow-x-clip bg-canvas text-fg">
        <div className="container-site grid gap-12 pt-32 pb-section-sm lg:grid-cols-12 lg:items-center lg:gap-6 lg:pt-40">
          <OpeningText
            className="lg:col-span-7"
            crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Talent & Creator Partnerships" }]}
            eyebrow={c.opening.eyebrow}
            headline={c.opening.headline}
            emphasis={c.opening.emphasis}
            standfirst={c.opening.standfirst}
          />
          <div className="lg:col-span-5">
            <OverlapCircles />
          </div>
        </div>
      </section>

      <section aria-labelledby="story-title" className="paper">
        <div className="container-site py-section">
          <Narrative id="story-title" label="For brands and for creators" lead={c.narrative.lead} body={c.narrative.body} layout="wide" />
        </div>
      </section>

      <Chapter id="fit-title" eyebrow={c.signature.eyebrow} lines={c.signature.headline} emphasis={c.signature.emphasis} intro={c.signature.intro} ground="ink">
        <FitCriteria criteria={c.signature.items} />
      </Chapter>

      <Chapter id="capabilities-title" eyebrow="Capabilities" lines={["Discovery to", "long-term"]} emphasis="partnership.">
        <CapabilityIndex items={c.capabilities} layout="stack" />
      </Chapter>

      <Chapter id="audience-title" eyebrow="Who it’s for" lines={["Both sides of the"]} emphasis="partnership." ground="surface">
        <AudienceList items={c.audiences} />
      </Chapter>

      <Chapter id="deliverables-title" eyebrow="Deliverables" lines={["What you"]} emphasis="receive.">
        <DeliverablesSheet groups={c.deliverables} />
        {c.delivery && (
          <Reveal className="mt-14 max-w-[62ch] border-l-2 border-creative pl-6">
            <p className="eyebrow text-fg-muted">On agreements</p>
            <p className="mt-3 text-fg-muted">{c.delivery}</p>
          </Reveal>
        )}
      </Chapter>

      <Chapter id="problems-title" eyebrow="Problems we solve" lines={["When partnerships", "feel like"]} emphasis="ads." rule>
        <ProblemList items={c.problems} />
      </Chapter>

      <Chapter id="approach-title" eyebrow="How we work" lines={["Fit first.", "Then"]} emphasis="everything else." ground="surface">
        <ApproachTimeline steps={c.approach} />
      </Chapter>

      <RelatedWork division={c.slug} id="related-work-title" />
      <RelatedServices slugs={c.related} id="related-services-title" />
      <Faqs items={c.faqs} id="faq-title" />
      <Invitation id="enquiry-title" headline={c.enquiry.headline} emphasis={c.enquiry.emphasis} body={c.enquiry.body} cta="Start a project" href={`/contact?service=${c.slug}`} />
    </>
  );
}
