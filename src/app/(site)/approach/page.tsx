import type { CSSProperties } from "react";
import { EngagementBuilder } from "@/components/approach/engagement-builder";
import { StageExplorer } from "@/components/approach/stage-explorer";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { Invitation } from "@/components/sections/invitation";
import { Chapter } from "@/components/services/chapter";
import { EngagementModels } from "@/components/services/engagement-models";
import { Faqs } from "@/components/services/faqs";
import { OpeningText } from "@/components/services/opening-text";
import { approachPage as a } from "@/content/approach-page";
import { pageMetadata } from "@/lib/metadata";
import { pad } from "@/content/navigation";

export const metadata = pageMetadata({ ...a.meta, path: "/approach", share: "approach" });

const v = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * /approach — the process made visible. Opening: a six-segment ribbon that
 * fills on load. Signature: the stage explorer. Then the engagement builder,
 * partners & collaboration, ways to work and FAQs.
 * Rhythm: Ivory → Ivory(rule) → Lilac → Ink → Ivory → Ivory → Lilac.
 */
export default function ApproachPage() {
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site pt-32 pb-section-sm lg:pt-40">
          <OpeningText
            className="max-w-[62rem]"
            crumbs={[{ label: "Home", href: "/" }, { label: "Approach" }]}
            eyebrow={a.opening.eyebrow}
            headline={a.opening.headline}
            emphasis={a.opening.emphasis}
            standfirst={a.opening.standfirst}
          />
          <ol aria-label="The six stages" className="mt-16 grid grid-cols-3 gap-x-2 gap-y-6 sm:grid-cols-6">
            {a.stages.map((s, i) => (
              <li key={s.title}>
                <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-pill bg-line">
                  <span className="stage-fill block h-full rounded-pill bg-creative" style={v(i)} />
                </span>
                <span className="mt-3 flex items-baseline gap-2">
                  <span className="eyebrow tabular-nums text-fg-muted">{pad(i + 1)}</span>
                  <span className="font-display text-[1.25rem]">{s.title}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Chapter id="stages-title" eyebrow="The six stages" lines={["What happens,", "and"]} emphasis="when." intro="Choose a stage to see what happens, what you receive, who’s involved and the decisions you’ll make." rule>
        <StageExplorer stages={a.stages} />
      </Chapter>

      <Chapter id="builder-title" eyebrow={a.builder.eyebrow} lines={a.builder.headline} emphasis={a.builder.emphasis} intro={a.builder.intro} ground="lilac">
        <EngagementBuilder copy={a.builder} />
      </Chapter>

      <Chapter id="partners-title" eyebrow={a.partners.eyebrow} lines={a.partners.headline} emphasis={a.partners.emphasis} intro={a.partners.intro} ground="ink">
        <Stagger as="ul" className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {a.partners.items.map((p, i) => (
            <StaggerItem as="li" key={p.title} className="flex flex-col bg-band p-7">
              <span className="eyebrow tabular-nums text-fg-muted">{pad(i + 1)}</span>
              <h3 className="mt-10 font-display text-display-sm">{p.title}</h3>
              <p className="mt-3 text-small text-fg-muted">{p.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Chapter>

      <Chapter id="models-title" eyebrow="Ways to work with us" lines={["Shaped around the", "work, not a"]} emphasis="price list.">
        <EngagementModels />
      </Chapter>

      <Faqs items={a.faqs} id="faq-title" />

      <Invitation id="enquiry-title" headline={a.enquiry.headline} emphasis={a.enquiry.emphasis} body={a.enquiry.body} cta="Start a project" href="/contact" />
    </>
  );
}
