import { Reveal } from "@/components/motion/reveal";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { pad } from "@/content/navigation";

export type LegalContent = {
  meta: { title: string; description: string };
  eyebrow: string;
  headline: string;
  status: string;
  note: string;
  placeholder: string;
  /** Date the approved text took effect, as shown to readers. Required once approved. */
  effective: string | null;
  /** `body` = approved paragraphs; null until supplied. */
  sections: readonly { title: string; body: readonly string[] | null }[];
};

/**
 * Privacy and Terms. Until approved: numbered topic headings and a status
 * note, with no legal wording. Once approved: the supplied text. Approving a
 * page whose text is incomplete fails the build.
 */
export function LegalPage({ content: c, approved }: { content: LegalContent; approved: boolean }) {
  if (approved && (!c.effective || c.sections.some((s) => !s.body?.length))) {
    throw new Error(`${c.meta.title} is marked approved, but its effective date or some section text is missing.`);
  }
  return (
    <section aria-labelledby="page-title" className="paper">
      <div className="container-site pt-32 pb-section lg:pt-40">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: c.meta.title }]} />
        <p className="mt-10 eyebrow text-fg-muted">{c.eyebrow}</p>
        <h1 id="page-title" className="mt-5 font-display text-display-lg">
          {c.headline}
        </h1>

        {approved ? (
          <p className="mt-6 text-fg-muted">Effective {c.effective}</p>
        ) : (
          <div role="note" aria-label="Status" className="mt-10 max-w-[48rem] rounded-md border-2 border-fg p-6">
            <p className="flex items-center gap-3 font-medium">
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-creative" />
              {c.status}
            </p>
            <p className="mt-3 text-fg-muted">{c.note}</p>
          </div>
        )}

        <ol className="mt-section-sm max-w-[48rem] border-t border-line">
          {c.sections.map((s, i) => (
            <Reveal as="li" key={s.title} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[3rem_1fr]">
              <span className="eyebrow pt-1.5 tabular-nums text-fg-muted">{pad(i + 1)}</span>
              <div>
                <h2 className="font-display text-display-sm">{s.title}</h2>
                {approved ? (
                  s.body?.map((p, n) => (
                    <p key={n} className="mt-3 text-fg-muted">
                      {p}
                    </p>
                  ))
                ) : (
                  <p className="mt-2 text-small italic text-fg-muted">{c.placeholder}</p>
                )}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
