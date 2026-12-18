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
import { productDesign as c } from "@/content/services-pages/product-design";
import { JourneyMap } from "./journey-map";
import { WireframeResolve } from "./wireframe-resolve";

/**
 * 02 — Product Design & Experience. Ivory, blueprint, evidence-first.
 * Opening: a wireframe that resolves as you scroll. Leads with the problems
 * (design starts from friction), then the journey map as its signature.
 * Rhythm: Ivory → Ivory(rule) → Ivory → Lilac → Ivory → Surface → Ivory → Ink → Lilac.
 */
export function ProductDesignPage() {
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site grid gap-14 pt-32 pb-section-sm lg:grid-cols-12 lg:items-center lg:gap-6 lg:pt-40">
          <OpeningText
            className="lg:col-span-6"
            crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Product Design & Experience" }]}
            eyebrow={c.opening.eyebrow}
            headline={c.opening.headline}
            emphasis={c.opening.emphasis}
            tail={c.opening.tail}
            standfirst={c.opening.standfirst}
          />
          <div className="lg:col-span-6 lg:pl-6">
            <WireframeResolve />
          </div>
        </div>
      </section>

      <Chapter id="problems-title" eyebrow="Where products lose people" lines={["It usually isn’t", "the features. It’s the"]} emphasis="friction." rule>
        <ProblemList items={c.problems} />
      </Chapter>

      <section aria-labelledby="story-title" className="paper">
        <div className="container-site pb-section">
          <Narrative id="story-title" label="How we think about it" lead={c.narrative.lead} body={c.narrative.body} layout="wide" />
        </div>
      </section>

      <JourneyMap id="journey-title" eyebrow={c.signature.eyebrow} lines={c.signature.headline} emphasis={c.signature.emphasis} intro={c.signature.intro} steps={c.signature.items} />

      <Chapter id="capabilities-title" eyebrow="Capabilities" lines={["Evidence in,", "clarity"]} emphasis="out.">
        <CapabilityIndex items={c.capabilities} layout="columns" />
      </Chapter>

      <Chapter id="deliverables-title" eyebrow="Deliverables" lines={["What you"]} emphasis="receive." ground="surface">
        <DeliverablesSheet groups={c.deliverables} />
      </Chapter>

      <Chapter id="audience-title" eyebrow="Who it’s for" lines={["Products at"]} emphasis="every stage.">
        <AudienceList items={c.audiences} />
      </Chapter>

      <Chapter id="approach-title" eyebrow="How we work" lines={["Research first.", "Pixels"]} emphasis="later." ground="ink">
        <ApproachTimeline steps={c.approach} />
      </Chapter>

      <RelatedWork division={c.slug} id="related-work-title" />
      <RelatedServices slugs={c.related} id="related-services-title" />
      <Faqs items={c.faqs} id="faq-title" />
      <Invitation id="enquiry-title" headline={c.enquiry.headline} emphasis={c.enquiry.emphasis} body={c.enquiry.body} cta="Start a project" href={`/contact?service=${c.slug}`} />
    </>
  );
}
