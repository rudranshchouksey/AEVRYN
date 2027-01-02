import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { HorizontalGallery } from "@/components/media/horizontal-gallery";
import { Reveal } from "@/components/motion/reveal";
import { Invitation } from "@/components/sections/invitation";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { RelatedServices } from "@/components/services/related-services";
import { publicCaseStudies } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { workPage as w } from "@/content/work-page";
import { services } from "@/content/services";

/**
 * /work/[slug] — a case study page exists ONLY for a project that is
 * approved for public use AND has approved case-study content
 * (publicCaseStudies). Unknown or unapproved slugs are 404s, and no page is
 * generated for them. Each section renders only if its content is present.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return publicCaseStudies.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => publicCaseStudies.find((p) => p.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = find((await params).slug);
  return p ? pageMetadata({ title: `${p.name} — Work`, description: p.summary ?? w.meta.description, path: p.href, share: "work" }) : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const p = find((await params).slug);
  if (!p || !p.caseStudy) notFound();
  const cs = p.caseStudy;
  const chapters = [
    { id: "challenge", title: "The challenge", body: cs.challenge },
    { id: "approach", title: "The approach", body: cs.approach },
    { id: "craft", title: "The craft", body: cs.craft },
    { id: "outcome", title: "The outcome", body: cs.outcome },
  ].filter((c): c is { id: string; title: string; body: string } => !!c.body);
  const divisionNames = services.filter((s) => p.divisions.includes(s.slug)).map((s) => s.name);
  const hero = p.image ?? cs.gallery?.[0]?.src;

  return (
    <>
      <section aria-labelledby="page-title" className="paper">
        <div className="container-site pt-32 pb-section-sm lg:pt-40">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Work", href: "/work" }, { label: p.name }]} />
          <h1 id="page-title" className="mt-10 font-display text-display-2xl">
            {p.name}
          </h1>
          {p.summary && <p className="mt-6 max-w-[46ch] text-lede text-fg-muted">{p.summary}</p>}
          {divisionNames.length > 0 && <p className="mt-6 eyebrow text-fg-muted">{divisionNames.join(" · ")}</p>}
        </div>
        {hero && (
          <div className="relative aspect-[21/9] w-full">
            <Image src={hero} alt="" fill priority sizes="100vw" className="object-cover" />
          </div>
        )}
      </section>

      {chapters.map((c, i) => (
        <section key={c.id} aria-labelledby={`${c.id}-title`} className={i % 2 ? "surface-ink paper bg-band text-fg" : "paper"}>
          <div className="container-site grid gap-8 py-section-sm lg:grid-cols-12 lg:gap-6">
            <h2 id={`${c.id}-title`} className="eyebrow text-fg-muted lg:col-span-3">
              {c.title}
            </h2>
            <Reveal className="lg:col-span-8 lg:col-start-5">
              <p className="font-display text-display-sm">{c.body}</p>
            </Reveal>
          </div>
        </section>
      ))}

      {cs.gallery && cs.gallery.length > 1 && (
        <section aria-labelledby="gallery-title" className="paper">
          <HorizontalGallery label={`${p.name} gallery`} header={<h2 id="gallery-title" className="eyebrow text-fg-muted">Gallery</h2>}>
            {cs.gallery.map((g) => (
              <figure key={g.src} className="relative aspect-[4/3] w-[80vw] sm:w-[32rem]">
                <Image src={g.src} alt={g.alt} fill sizes="(min-width: 640px) 32rem, 80vw" className="object-cover" />
              </figure>
            ))}
          </HorizontalGallery>
        </section>
      )}

      {cs.credits && cs.credits.length > 0 && (
        <section aria-labelledby="credits-title" className="container-site py-section-sm">
          <h2 id="credits-title" className="eyebrow text-fg-muted">
            Credits
          </h2>
          <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {cs.credits.map((c) => (
              <div key={`${c.role}-${c.name}`} className="flex justify-between gap-4 border-b border-line py-2">
                <dt className="text-fg-muted">{c.role}</dt>
                <dd>{c.name}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {p.divisions.length > 0 && <RelatedServices slugs={p.divisions} id="related-services-title" />}
      <Invitation id="enquiry-title" />
    </>
  );
}
