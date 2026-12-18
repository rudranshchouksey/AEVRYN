import type { Metadata } from "next";
import { ApproachTimeline } from "@/components/home/approach-timeline";
import { SectionHeading } from "@/components/home/section-heading";
import { Invitation } from "@/components/sections/invitation";
import { Combinations } from "@/components/services/combinations";
import { EngagementModels } from "@/components/services/engagement-models";
import { Faqs } from "@/components/services/faqs";
import { OpeningText } from "@/components/services/opening-text";
import { ServiceIndex } from "@/components/services/service-index";
import { approach } from "@/content/home";
import { overview } from "@/content/services-pages/overview";

export const metadata: Metadata = {
  title: overview.meta.title,
  description: overview.meta.description,
};

/**
 * /services — the overview. Opens on a typographic statement and goes
 * straight into the eight-division index (its signature), then shows how
 * divisions combine, how engagements work, the shared approach and FAQs.
 */
export default function ServicesPage() {
  const o = overview;
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site grid gap-12 pt-32 pb-section-sm lg:grid-cols-12 lg:gap-6 lg:pt-40">
          <OpeningText
            className="lg:col-span-9"
            crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
            eyebrow={o.opening.eyebrow}
            headline={o.opening.headline}
            emphasis={o.opening.emphasis}
            standfirst={o.opening.standfirst}
          />
          {/* A single oversized numeral: eight divisions, one conversation. */}
          <div aria-hidden="true" className="hero-fade relative hidden select-none lg:col-span-3 lg:flex lg:items-end lg:justify-end" style={{ "--d": "900ms" } as React.CSSProperties}>
            <span className="font-display text-[clamp(12rem,20vw,19rem)] italic leading-[0.8] text-highlight">8</span>
            <span className="absolute bottom-[12%] right-[6%] size-4 rounded-full bg-creative" />
          </div>
        </div>
        <div className="container-site pb-section">
          <ServiceIndex label={o.index.label} />
        </div>
      </section>

      <section aria-labelledby="combinations-title" className="surface-ink paper bg-band text-fg">
        <div className="container-site py-section">
          <SectionHeading id="combinations-title" eyebrow={o.combinations.eyebrow} lines={o.combinations.headline} emphasis={o.combinations.emphasis} intro={o.combinations.intro} size="lg" />
          <div className="mt-section-sm">
            <Combinations />
          </div>
        </div>
      </section>

      <section aria-labelledby="engagement-title" className="paper">
        <div className="container-site py-section">
          <SectionHeading id="engagement-title" eyebrow={o.engagement.eyebrow} lines={o.engagement.headline} emphasis={o.engagement.emphasis} intro={o.engagement.intro} size="lg" />
          <div className="mt-section-sm">
            <EngagementModels />
          </div>
        </div>
      </section>

      <section aria-labelledby="approach-title" className="paper border-t border-line">
        <div className="container-site py-section">
          <SectionHeading id="approach-title" eyebrow={approach.eyebrow} lines={approach.headline} emphasis={approach.headlineEmphasis} intro={approach.intro} size="lg" />
          <div className="mt-section-sm">
            <ApproachTimeline />
          </div>
        </div>
      </section>

      <Faqs items={o.faqs} id="faq-title" />

      <Invitation id="enquiry-title" headline={o.enquiry.headline} emphasis={o.enquiry.emphasis} body={o.enquiry.body} cta="Start a project" href="/contact" />
    </>
  );
}
