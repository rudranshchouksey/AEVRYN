import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Invitation } from "@/components/sections/invitation";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { Chapter } from "@/components/services/chapter";
import { TextLink } from "@/components/ui/text-link";
import { CaseStudyOutline } from "@/components/work/case-study-outline";
import { DevelopingFrame } from "@/components/work/developing-frame";
import { WorkArchive } from "@/components/work/work-archive";
import { publicProjects } from "@/content/projects";
import { workPage as w } from "@/content/work-page";

export const metadata: Metadata = { title: w.meta.title, description: w.meta.description };

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const v = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * /work — ONLY projects approved for public use (publicProjects) can render.
 * With none approved, the page is an intentional editorial "darkroom":
 * the agreed message, a frame that's still developing, and the outline of
 * what each case study will show. No names, no counts, no placeholder cards.
 */
export default function WorkPage() {
  const has = publicProjects.length > 0;
  const [l1, l2] = w.opening.headline;
  return (
    <>
      <section aria-labelledby="page-title" data-header-tone="ink" className="surface-ink paper bg-band text-fg">
        <div className="container-site grid gap-14 pt-32 pb-section lg:grid-cols-12 lg:items-center lg:gap-6 lg:pt-40">
          <div className="lg:col-span-7">
            <div className="hero-fade" style={d(300)}>
              <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Work" }]} />
            </div>
            <p className="hero-fade mt-10 eyebrow text-fg-muted" style={d(450)}>
              {w.opening.eyebrow}
            </p>
            <h1 id="page-title" className="mt-5 font-display text-display-xl">
              <span className="hero-line block overflow-hidden pb-[0.08em]">
                <span className="block" style={v(0)}>
                  {l1}
                </span>
              </span>{" "}
              <span className="hero-line block overflow-hidden pb-[0.1em]">
                <span className="block" style={v(1)}>
                  {l2} <em className="emphasis">{w.opening.emphasis}</em>
                </span>
              </span>
            </h1>
            {!has && (
              <p className="hero-fade mt-10 max-w-[30ch] font-display text-display-sm italic" style={d(900)}>
                {w.pending}
              </p>
            )}
          </div>
          {!has && (
            <div className="hero-fade flex justify-center lg:col-span-4 lg:col-start-9" style={d(700)}>
              <DevelopingFrame />
            </div>
          )}
        </div>
      </section>

      {has ? (
        <section aria-labelledby="archive-title" className="paper">
          <div className="container-site py-section">
            <h2 id="archive-title" className="eyebrow text-fg-muted">
              Selected projects
            </h2>
            <div className="mt-8">
              <WorkArchive projects={publicProjects} />
            </div>
          </div>
        </section>
      ) : (
        <Chapter id="outline-title" eyebrow={w.outline.eyebrow} lines={["Every story,", "told in four"]} emphasis="parts." intro={w.outline.intro}>
          <CaseStudyOutline parts={w.outline.parts} />
          <Reveal className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
            <p className="eyebrow text-fg-muted">{w.next.label}</p>
            {w.next.links.map((l) => (
              <TextLink key={l.href} href={l.href} className="text-small font-medium" icon>
                {l.label}
              </TextLink>
            ))}
          </Reveal>
        </Chapter>
      )}

      <Invitation id="enquiry-title" />
    </>
  );
}
