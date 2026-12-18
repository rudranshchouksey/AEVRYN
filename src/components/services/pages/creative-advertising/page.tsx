import type { CSSProperties } from "react";
import { ApproachTimeline } from "@/components/home/approach-timeline";
import { Reveal } from "@/components/motion/reveal";
import { Invitation } from "@/components/sections/invitation";
import { AudienceList } from "@/components/services/audience-list";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { CapabilityIndex } from "@/components/services/capability-index";
import { Chapter } from "@/components/services/chapter";
import { DeliverablesSheet } from "@/components/services/deliverables-sheet";
import { Faqs } from "@/components/services/faqs";
import { Narrative } from "@/components/services/narrative";
import { ProblemList } from "@/components/services/problem-list";
import { RelatedServices } from "@/components/services/related-services";
import { RelatedWork } from "@/components/services/related-work";
import { creativeAdvertising as c } from "@/content/services-pages/creative-advertising";
import { FormatSwitcher } from "./format-switcher";
import { PosterHeadline } from "./poster-headline";

/**
 * 04 — Creative & Advertising. Persimmon-led, loud where it counts.
 * Opening: the headline as pasted-up posters that square up on scroll.
 * Leads with the work itself — the format switcher comes straight after.
 * Rhythm: Ivory → Surface → Ink → Ivory → Persimmon → Ivory → Surface → Ivory → Lilac.
 */
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function CreativeAdvertisingPage() {
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site pt-32 pb-section-sm lg:pt-40">
          <div className="hero-fade" style={d(300)}>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: "Creative & Advertising" }]} />
          </div>
          <p className="hero-fade mt-10 eyebrow text-fg-muted" style={d(450)}>
            {c.opening.eyebrow}
          </p>
          <div className="mt-6">
            <PosterHeadline id="page-title" first={c.opening.headline[0]} second={c.opening.headline[1]} emphasis={c.opening.emphasis} />
          </div>
          <p className="hero-fade mt-12 max-w-[44ch] text-lede text-fg-muted lg:ml-[52%]" style={d(900)}>
            {c.opening.standfirst}
          </p>
        </div>
      </section>

      <Chapter id="formats-title" eyebrow={c.signature.eyebrow} lines={c.signature.headline} emphasis={c.signature.emphasis} intro={c.signature.intro} ground="surface">
        <FormatSwitcher formats={c.signature.items} />
      </Chapter>

      <section aria-labelledby="story-title" className="surface-ink paper bg-band text-fg">
        <div className="container-site py-section">
          <Narrative id="story-title" label="On attention" lead={c.narrative.lead} body={c.narrative.body} layout="wide" />
        </div>
      </section>

      <Chapter id="capabilities-title" eyebrow="Capabilities" lines={["From the big idea", "to the last"]} emphasis="crop.">
        <CapabilityIndex items={c.capabilities} layout="rows" />
      </Chapter>

      <Chapter id="problems-title" eyebrow="Problems we solve" lines={["Is your advertising", "easy to"]} emphasis="ignore?" ground="persimmon">
        <ProblemList items={c.problems} />
      </Chapter>

      <Chapter id="deliverables-title" eyebrow="Deliverables" lines={["What you"]} emphasis="receive.">
        <DeliverablesSheet groups={c.deliverables} />
        {c.delivery && (
          <Reveal className="mt-14 max-w-[62ch] border-l-2 border-creative pl-6">
            <p className="eyebrow text-fg-muted">Who makes what</p>
            <p className="mt-3 text-fg-muted">{c.delivery}</p>
          </Reveal>
        )}
      </Chapter>

      <Chapter id="audience-title" eyebrow="Who it’s for" lines={["Brands with something", "to"]} emphasis="say." ground="surface">
        <AudienceList items={c.audiences} />
      </Chapter>

      <Chapter id="approach-title" eyebrow="How we work" lines={["One idea,", "carried all the"]} emphasis="way.">
        <ApproachTimeline steps={c.approach} />
      </Chapter>

      <RelatedWork division={c.slug} id="related-work-title" />
      <RelatedServices slugs={c.related} id="related-services-title" />
      <Faqs items={c.faqs} id="faq-title" />
      <Invitation id="enquiry-title" headline={c.enquiry.headline} emphasis={c.enquiry.emphasis} body={c.enquiry.body} cta="Start a project" href={`/contact?service=${c.slug}`} />
    </>
  );
}
