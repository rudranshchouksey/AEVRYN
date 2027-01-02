import { notFound } from "next/navigation";
import { IntakeSection } from "@/components/intake/intake-section";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Chapter } from "@/components/services/chapter";
import { OpeningText } from "@/components/services/opening-text";
import { TextLink } from "@/components/ui/text-link";
import { approachPage } from "@/content/approach-page";
import { isApproved } from "@/content/approvals";
import { pad } from "@/content/navigation";
import { partnersPage as p } from "@/content/partners-page";
import { pageMetadata } from "@/lib/metadata";

// Unpublished: the 404 page supplies its own title and `noindex`, and no copy is exposed.
export const metadata = isApproved("partners") ? pageMetadata({ ...p.meta, path: "/partners", share: "partners" }) : {};

/** /partners — for specialists. Creators are pointed to the Talent division. 404 until the copy is approved in src/content/approvals.ts. */
export default function PartnersPage() {
  if (!isApproved("partners")) notFound();
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site pt-32 pb-section-sm lg:pt-40">
          <OpeningText className="max-w-[62rem]" crumbs={[{ label: "Home", href: "/" }, { label: "Partners" }]} {...p.opening} />
        </div>
      </section>

      <Chapter id="how-title" eyebrow={p.how.eyebrow} lines={p.how.headline} emphasis={p.how.emphasis} intro={p.how.intro} ground="ink">
        <Stagger as="ul" className="border-t border-line">
          {approachPage.partners.items.map((item, i) => (
            <StaggerItem as="li" key={item.title} className="grid gap-2 border-b border-line py-7 sm:grid-cols-[3rem_1fr_1.4fr] sm:gap-8">
              <span className="eyebrow pt-1.5 tabular-nums text-fg-muted">{pad(i + 1)}</span>
              <h3 className="font-display text-display-sm">{item.title}</h3>
              <p className="text-fg-muted">{item.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Chapter>

      <section aria-labelledby="creators-title" className="surface-lilac bg-canvas text-fg">
        <Reveal className="container-site py-section-sm">
          <h2 id="creators-title" className="font-display text-display-md">
            {p.creators.title}
          </h2>
          <p className="mt-4 max-w-[52ch]">{p.creators.body}</p>
          <TextLink href={p.creators.href} className="mt-6 py-1.5" icon>
            {p.creators.link}
          </TextLink>
        </Reveal>
      </section>

      <IntakeSection kind="partners" copy={p.form} />
    </>
  );
}
