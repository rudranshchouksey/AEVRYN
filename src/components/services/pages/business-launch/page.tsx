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
import { businessLaunch as c } from "@/content/services-pages/business-launch";
import { LaunchCountdown } from "./launch-countdown";
import { LaunchRunway } from "./launch-runway";

/**
 * 08 — Business Launch & Growth. Ivory with Persimmon, sequenced.
 * Opening: steps rise and the countdown runs to T – 0 as you scroll.
 * Signature: the launch runway with a sticky phase marker.
 */
export function BusinessLaunchPage() {
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site grid gap-14 pt-32 pb-section-sm lg:grid-cols-12 lg:items-end lg:gap-6 lg:pt-40">
          <OpeningText
            className="lg:col-span-7"
            size="2xl"
            crumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Business Launch & Growth" }]}
            eyebrow={c.opening.eyebrow}
            headline={c.opening.headline}
            emphasis={c.opening.emphasis}
            tail={c.opening.tail}
            standfirst={c.opening.standfirst}
          />
          <div className="lg:col-span-4 lg:col-start-9">
            <LaunchCountdown />
          </div>
        </div>
      </section>

      <section aria-labelledby="story-title" className="surface-ink paper bg-band text-fg">
        <div className="container-site py-section">
          <Narrative id="story-title" label="One runway, not a dozen vendors" lead={c.narrative.lead} body={c.narrative.body} />
        </div>
      </section>

      <Chapter id="runway-title" eyebrow={c.signature.eyebrow} lines={c.signature.headline} emphasis={c.signature.emphasis} intro={c.signature.intro}>
        <LaunchRunway phases={c.signature.items} />
      </Chapter>

      <Chapter id="capabilities-title" eyebrow="Capabilities" lines={["Everything a launch", "needs —"]} emphasis="coordinated." ground="surface">
        <CapabilityIndex items={c.capabilities} layout="rows" />
      </Chapter>

      <Chapter id="deliverables-title" eyebrow="Deliverables" lines={["What you"]} emphasis="receive.">
        <DeliverablesSheet groups={c.deliverables} />
        {c.delivery && (
          <Reveal className="mt-14 max-w-[62ch] border-l-2 border-creative pl-6">
            <p className="eyebrow text-fg-muted">What’s not included</p>
            <p className="mt-3 text-fg-muted">{c.delivery}</p>
          </Reveal>
        )}
      </Chapter>

      <Chapter id="problems-title" eyebrow="Problems we solve" lines={["Launches rarely fail", "for lack of"]} emphasis="ideas." ground="persimmon">
        <ProblemList items={c.problems} />
      </Chapter>

      <Chapter id="audience-title" eyebrow="Who it’s for" lines={["Anyone with", "something to"]} emphasis="launch.">
        <AudienceList items={c.audiences} />
      </Chapter>

      <Chapter id="approach-title" eyebrow="How we work" lines={["Every decision in its"]} emphasis="right order." ground="surface">
        <ApproachTimeline steps={c.approach} />
      </Chapter>

      <RelatedWork division={c.slug} id="related-work-title" />
      <RelatedServices slugs={c.related} id="related-services-title" />
      <Faqs items={c.faqs} id="faq-title" />
      <Invitation id="enquiry-title" headline={c.enquiry.headline} emphasis={c.enquiry.emphasis} body={c.enquiry.body} cta="Start a project" href={`/contact?service=${c.slug}`} />
    </>
  );
}
