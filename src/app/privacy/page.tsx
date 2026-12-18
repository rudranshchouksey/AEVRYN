import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { pad } from "@/content/navigation";
import { privacy } from "@/content/privacy";

/**
 * /privacy — STRUCTURE ONLY, awaiting approved legal content. No policy
 * wording and no compliance claims. Not indexed until finalised.
 */
export const metadata: Metadata = {
  title: privacy.meta.title,
  description: privacy.meta.description,
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <section aria-labelledby="page-title" className="paper">
      <div className="container-site pt-32 pb-section lg:pt-40">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy" }]} />
        <p className="mt-10 eyebrow text-fg-muted">{privacy.eyebrow}</p>
        <h1 id="page-title" className="mt-5 font-display text-display-lg">
          {privacy.headline}
        </h1>

        <div role="note" aria-label="Status" className="mt-10 max-w-[48rem] rounded-md border-2 border-fg p-6">
          <p className="flex items-center gap-3 font-medium">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-creative" />
            {privacy.status}
          </p>
          <p className="mt-3 text-fg-muted">{privacy.note}</p>
        </div>

        <ol className="mt-section-sm max-w-[48rem] border-t border-line">
          {privacy.sections.map((s, i) => (
            <Reveal as="li" key={s} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[3rem_1fr]">
              <span className="eyebrow pt-1.5 tabular-nums text-fg-muted">{pad(i + 1)}</span>
              <div>
                <h2 className="font-display text-display-sm">{s}</h2>
                <p className="mt-2 text-small italic text-fg-muted">{privacy.placeholder}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
