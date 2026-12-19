import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IntakeSection } from "@/components/intake/intake-section";
import { JsonLd, organisationRef } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { isApproved } from "@/content/approvals";
import { careersPage as c } from "@/content/careers/page";
import { employmentLabel, openRoles, roleBySlug } from "@/content/careers/roles";
import { divisionBySlug } from "@/content/navigation";
import { pageMetadata } from "@/lib/metadata";

/** Only approved, open roles have a page, and only once Careers itself is approved; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return isApproved("careers") ? openRoles.map((r) => ({ slug: r.slug })) : [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = roleBySlug((await params).slug);
  return r ? pageMetadata({ title: `${r.title} — Careers`, description: r.summary, path: `/careers/${r.slug}`, share: "careers" }) : {};
}

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function RolePage({ params }: Props) {
  const r = roleBySlug((await params).slug);
  if (!r) notFound();
  const facts = [
    ["Division", divisionBySlug(r.division)?.name ?? ""],
    ["Type", employmentLabel[r.employmentType]],
    ["Location", r.location],
    ["Closes", date(r.closesAt)],
  ];
  const lists = [
    { title: "What you’ll do", items: r.responsibilities },
    { title: "What we’re looking for", items: r.lookingFor },
  ];
  return (
    <>
      <JsonLd
        data={{
          "@type": "JobPosting",
          title: r.title,
          description: [r.summary, ...r.responsibilities, ...r.lookingFor].map((t) => `<p>${t.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`).join(""),
          datePosted: r.postedAt,
          validThrough: `${r.closesAt}T23:59:59Z`,
          employmentType: r.employmentType,
          hiringOrganization: organisationRef(),
          ...(r.remote
            ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: r.countries.map((name) => ({ "@type": "Country", name })) }
            : { jobLocation: r.countries.map((code) => ({ "@type": "Place", address: { "@type": "PostalAddress", addressLocality: r.location, addressCountry: code } })) }),
        }}
      />
      <article aria-labelledby="page-title" className="paper">
        <div className="container-site pt-32 pb-section lg:pt-40">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers" }, { label: r.title }]} />
          <h1 id="page-title" className="mt-10 max-w-[18ch] font-display text-display-lg">
            {r.title}
          </h1>
          <p className="mt-8 max-w-[56ch] text-lede text-fg-muted">{r.summary}</p>
          <dl className="mt-12 grid gap-6 border-y border-line py-6 sm:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="eyebrow text-fg-muted">{k}</dt>
                <dd className="mt-2">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-section-sm grid gap-12 md:grid-cols-2">
            {lists.map((l) => (
              <div key={l.title}>
                <h2 className="font-display text-display-sm">{l.title}</h2>
                <ul className="mt-5 list-disc space-y-3 pl-5 text-fg-muted">
                  {l.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </article>
      <IntakeSection kind="careers" copy={c.form} role={{ slug: r.slug, title: r.title }} />
    </>
  );
}
