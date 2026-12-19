import type { CSSProperties } from "react";
import { EnquiryForm } from "@/components/contact/enquiry-form";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { TextLink } from "@/components/ui/text-link";
import { contact } from "@/content/contact";
import { isApproved } from "@/content/approvals";
import { formConfig } from "@/lib/enquiry-config";
import { parseServiceParam } from "@/lib/enquiry";
import { pageMetadata } from "@/lib/metadata";
import { tornPolygon } from "@/lib/torn-edge";

export const metadata = pageMetadata({ ...contact.meta, path: "/contact", share: "contact" });

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const v = (n: number) => ({ "--i": n }) as CSSProperties;
const tape = tornPolygon({ seed: 61, edges: { left: true, right: true }, steps: 8, amp: 6 });

/**
 * /contact — rendered per request: ?service= (from service pages and the
 * Approach builder) pre-selects divisions, validated against known slugs.
 * Delivery mode is read from server config; it is PREVIEW until
 * ENQUIRY_ENABLED and a webhook are both configured. No contact details are
 * shown because none are confirmed.
 */
export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const pre = parseServiceParam((await searchParams).service);
  const initial = { projectType: pre.length === 1 ? pre[0] : "", divisions: pre, preselected: pre.length > 0 };
  const { live } = formConfig("contact");
  const [l1, l2] = contact.opening.headline;

  return (
    <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
      {/* Phones read: headline → form → "What happens next". Desktop: introduction
          on the left (two grid cells; the second row absorbs extra height so
          no gap opens up), form on the right spanning both rows. */}
      <div className="container-site grid gap-12 pt-32 pb-section lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:gap-y-12 lg:pt-40">
        <div className="lg:col-span-5 lg:row-start-1">
          <div className="hero-fade" style={d(300)}>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
          </div>
          <p className="hero-fade mt-10 eyebrow text-fg-muted" style={d(450)}>
            {contact.opening.eyebrow}
          </p>
          <h1 id="page-title" className="mt-5 font-display text-display-lg">
            <span className="hero-line block overflow-hidden pb-[0.08em]">
              <span className="block" style={v(0)}>
                {l1}
              </span>
            </span>{" "}
            <span className="hero-line block overflow-hidden pb-[0.1em]">
              <span className="block" style={v(1)}>
                {l2} <em className="emphasis">{contact.opening.emphasis}</em>
              </span>
            </span>
          </h1>
          <p className="hero-fade mt-8 max-w-[40ch] text-lede text-fg-muted" style={d(800)}>
            {contact.opening.standfirst}
          </p>
        </div>

        {/* Form panel */}
        <div className="relative lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <div aria-hidden="true" className="absolute -top-4 right-10 z-10 w-32 sm:w-40">
            <div className="h-8 w-full rotate-[6deg] bg-persimmon" style={{ clipPath: tape }} />
          </div>
          <div className="hero-fade rounded-md border border-line bg-surface p-5 sm:p-10" style={d(600)}>
            <EnquiryForm live={live} initial={initial} />
          </div>
        </div>

        <div className="lg:col-span-5 lg:row-start-2">
          <div className="hero-fade border-l-2 border-creative pl-6" style={d(1000)}>
            <h2 className="eyebrow text-fg-muted">What happens next</h2>
            {/* Exact, approved wording. */}
            <p className="mt-3 max-w-[44ch]">{contact.whatHappensNext}</p>
          </div>
          <p className="hero-fade mt-8 text-small text-fg-muted" style={d(1100)}>
            {/* New tab: leaving this page would discard a part-written enquiry. */}
            <TextLink href="/privacy" target="_blank" rel="noopener" tone="inherit">
              Privacy notice (opens in a new tab)
            </TextLink>{" "}
            {!isApproved("privacy") && "— awaiting approved legal content."}
          </p>
        </div>
      </div>
    </section>
  );
}
