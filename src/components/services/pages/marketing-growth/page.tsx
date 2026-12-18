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
import { marketingGrowth as c } from "@/content/services-pages/marketing-growth";
import { ChannelScore } from "./channel-score";
import { MomentumLine } from "./momentum-line";

/**
 * 05 — Digital & Performance Marketing. Ivory with an Ink data band.
 * Opening: a momentum line drawn by the scroll. Signature: the channel score.
 * Measurement leads: the deliverables sit in the Ink band, read like a report.
 */
export function MarketingGrowthPage() {
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site pt-32 lg:pt-40">
          <OpeningText
            className="max-w-[60rem]"
            crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Digital & Performance Marketing" }]}
            eyebrow={c.opening.eyebrow}
            headline={c.opening.headline}
            emphasis={c.opening.emphasis}
            tail={c.opening.tail}
            standfirst={c.opening.standfirst}
          />
        </div>
        <div className="mt-16 pb-section-sm">
          <MomentumLine />
        </div>
      </section>

      <Chapter id="score-title" eyebrow={c.signature.eyebrow} lines={c.signature.headline} emphasis={c.signature.emphasis} intro={c.signature.intro} rule>
        <ChannelScore channels={c.signature.items} />
      </Chapter>

      <section aria-labelledby="story-title" className="paper border-t border-line">
        <div className="container-site py-section">
          <Narrative id="story-title" label="Why channels fail alone" lead={c.narrative.lead} body={c.narrative.body} />
        </div>
      </section>

      <Chapter id="problems-title" eyebrow="Problems we solve" lines={["Busy is not the", "same as"]} emphasis="working." ground="surface">
        <ProblemList items={c.problems} />
      </Chapter>

      <Chapter id="capabilities-title" eyebrow="Capabilities" lines={["One system,", "six"]} emphasis="instruments.">
        <CapabilityIndex items={c.capabilities} layout="columns" />
      </Chapter>

      <Chapter id="deliverables-title" eyebrow="Deliverables" lines={["Plan, run,"]} emphasis="measure." ground="ink">
        <DeliverablesSheet groups={c.deliverables} />
      </Chapter>

      <Chapter id="audience-title" eyebrow="Who it’s for" lines={["From first customers", "to"]} emphasis="loyal ones.">
        <AudienceList items={c.audiences} />
      </Chapter>

      <Chapter id="approach-title" eyebrow="How we work" lines={["Measure first.", "Then"]} emphasis="move." ground="surface">
        <ApproachTimeline steps={c.approach} />
      </Chapter>

      <RelatedWork division={c.slug} id="related-work-title" />
      <RelatedServices slugs={c.related} id="related-services-title" />
      <Faqs items={c.faqs} id="faq-title" />
      <Invitation id="enquiry-title" headline={c.enquiry.headline} emphasis={c.enquiry.emphasis} body={c.enquiry.body} cta="Start a project" href={`/contact?service=${c.slug}`} />
    </>
  );
}
