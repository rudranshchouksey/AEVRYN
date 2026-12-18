import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ConvergingColumns } from "@/components/about/converging-columns";
import { PrincipleNotes } from "@/components/about/principle-notes";
import { TwoLenses } from "@/components/about/two-lenses";
import { Founders } from "@/components/home/founders";
import { Reveal } from "@/components/motion/reveal";
import { Invitation } from "@/components/sections/invitation";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { Chapter } from "@/components/services/chapter";
import { Narrative } from "@/components/services/narrative";
import { about } from "@/content/about";

export const metadata: Metadata = { title: about.meta.title, description: about.meta.description };

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const v = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * /about — the founding disciplines converge into the tagline; the
 * story; two lenses on one brief; the principles; the founders; how we
 * deliver. Rhythm: Ivory → Ink → Ivory → Lilac → Ivory → Surface → Lilac.
 */
export default function AboutPage() {
  const [made, seen] = about.opening.headline;
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site pt-32 pb-section-sm lg:pt-40">
          <div className="hero-fade" style={d(300)}>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
          </div>
          <p className="hero-fade mt-10 eyebrow text-fg-muted" style={d(450)}>
            {about.opening.eyebrow}
          </p>
          <div className="mt-10">
            <ConvergingColumns left={about.opening.columns[0]} right={about.opening.columns[1]} />
          </div>
          <h1 id="page-title" className="mt-10 text-center font-display text-display-xl">
            <span className="hero-line block overflow-hidden pb-[0.08em]">
              <span className="block" style={v(0)}>
                {made}
              </span>
            </span>{" "}
            <span className="hero-line block overflow-hidden pb-[0.1em]">
              <em className="emphasis block" style={v(1)}>
                {seen}
              </em>
            </span>
          </h1>
          <p className="hero-fade mx-auto mt-10 max-w-[46ch] text-center text-lede text-fg-muted" style={d(900)}>
            {about.opening.standfirst}
          </p>
        </div>
      </section>

      <section aria-labelledby="story-title" className="surface-ink paper bg-band text-fg">
        <div className="container-site py-section">
          <Narrative id="story-title" label={about.story.label} lead={about.story.lead} body={about.story.body} />
        </div>
      </section>

      <Chapter id="lenses-title" eyebrow={about.lenses.eyebrow} lines={about.lenses.headline} emphasis={about.lenses.emphasis} intro={about.lenses.intro}>
        <TwoLenses items={about.lenses.items} people={about.founders.people} />
      </Chapter>

      <Chapter id="principles-title" eyebrow={about.principles.eyebrow} lines={about.principles.headline} emphasis={about.principles.emphasis} ground="lilac">
        <PrincipleNotes items={about.principles.items} />
      </Chapter>

      <Founders />

      <Chapter id="delivery-title" eyebrow={about.delivery.eyebrow} lines={about.delivery.headline} emphasis={about.delivery.emphasis} ground="surface">
        <div className="grid gap-8 md:grid-cols-2 md:gap-10">
          {about.delivery.body.map((p, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <p className={i === 0 ? "font-display text-display-sm" : "text-lede text-fg-muted"}>{p}</p>
            </Reveal>
          ))}
        </div>
      </Chapter>

      <Invitation id="enquiry-title" headline={about.enquiry.headline} emphasis={about.enquiry.emphasis} body={about.enquiry.body} cta="Start a project" href="/contact" />
    </>
  );
}
