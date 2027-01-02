import Link from "next/link";
import { notFound } from "next/navigation";
import { IntakeSection } from "@/components/intake/intake-section";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { Chapter } from "@/components/services/chapter";
import { OpeningText } from "@/components/services/opening-text";
import { about } from "@/content/about";
import { isApproved } from "@/content/approvals";
import { careersPage as c } from "@/content/careers/page";
import { employmentLabel, openRoles } from "@/content/careers/roles";
import { divisionBySlug, pad } from "@/content/navigation";
import { services } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

// Unpublished: the 404 page supplies its own title and `noindex`, and no copy is exposed.
export const metadata = isApproved("careers") ? pageMetadata({ ...c.meta, path: "/careers", share: "careers" }) : {};

/** /careers — roles come from a server-only register and appear only when approved. 404 until the copy is approved in src/content/approvals.ts. */
export default function CareersPage() {
  if (!isApproved("careers")) notFound();
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site pt-32 pb-section-sm lg:pt-40">
          <OpeningText className="max-w-[62rem]" crumbs={[{ label: "Home", href: "/" }, { label: "Careers" }]} {...c.opening} />
        </div>
      </section>

      <Chapter id="roles-title" eyebrow={c.roles.eyebrow} lines={c.roles.headline} emphasis={c.roles.emphasis} ground="lilac">
        {openRoles.length ? (
          <ul className="border-t border-line-strong">
            {openRoles.map((r) => (
              <li key={r.slug} className="border-b border-line-strong">
                <Link href={`/careers/${r.slug}`} className="grid gap-2 py-8 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8">
                  <span className="font-display text-display-sm underline underline-offset-4">{r.title}</span>
                  <span className="text-small text-fg-muted">
                    {divisionBySlug(r.division)?.name} · {employmentLabel[r.employmentType]} · {r.location}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="max-w-[48rem] border-l-2 border-creative pl-6">
            <p className="font-display text-display-sm">{c.roles.emptyTitle}</p>
            <p className="mt-3 text-fg-muted">{c.roles.emptyBody}</p>
          </div>
        )}
      </Chapter>

      <Chapter id="disciplines-title" eyebrow={c.disciplines.eyebrow} lines={c.disciplines.headline} emphasis={c.disciplines.emphasis} intro={c.disciplines.intro}>
        <Stagger as="ul" className="grid border-t border-line md:grid-cols-2 md:gap-x-12">
          {services.map((s) => (
            <StaggerItem as="li" key={s.slug} className="grid grid-cols-[3rem_1fr] border-b border-line py-7">
              <span className="eyebrow pt-1.5 tabular-nums text-fg-muted">{pad(s.index)}</span>
              <div>
                <h3 className="font-display text-display-sm">{s.name}</h3>
                <p className="mt-2 text-fg-muted">{s.intro}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Chapter>

      <Chapter id="principles-title" eyebrow={c.principles.eyebrow} lines={c.principles.headline} emphasis={c.principles.emphasis} ground="ink">
        <Stagger as="ul" className="border-t border-line">
          {about.principles.items.map((p) => (
            <StaggerItem as="li" key={p.title} className="grid gap-2 border-b border-line py-6 sm:grid-cols-2 sm:gap-8">
              <h3 className="font-display text-display-sm">{p.title}</h3>
              <p className="text-fg-muted">{p.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Chapter>

      <IntakeSection kind="careers" copy={c.form} />
    </>
  );
}
