import type { DivisionSlug } from "../navigation";

/**
 * Service page content model (Stage 4). One file per division in this folder.
 * Content rules: no outcomes, testimonials, clients, credentials, prices or
 * guaranteed timelines. Commercial/legal statements may only restate the
 * decisions recorded in shared.ts.
 */

export type Audience = "startups" | "smb" | "growing" | "enterprise" | "creators" | "individuals";

export type Faq = {
  q: string;
  a: string;
  /** Only confirmed answers render. Drafts stay in content for review. */
  confirmed: boolean;
};

export type ServicePageContent = {
  slug: DivisionSlug;
  meta: { title: string; description: string };
  opening: {
    eyebrow: string;
    /** Visual lines; the last line is followed by `emphasis`. */
    headline: readonly string[];
    emphasis: string;
    /** Optional trailing words after the emphasis (e.g. "to day one hundred."). */
    tail?: string;
    standfirst: string;
  };
  /** The story — why this discipline matters, how AEVRYN thinks about it. */
  narrative: { lead: string; body: readonly string[] };
  audiences: readonly { audience: Audience; note: string }[];
  capabilities: readonly { title: string; body: string }[];
  deliverables: readonly { group: string; items: readonly string[] }[];
  problems: readonly { problem: string; response: string }[];
  /** The six AEVRYN stages, focused for this service. */
  approach: readonly { title: "Discover" | "Define" | "Design" | "Build" | "Launch" | "Grow"; body: string }[];
  /** Copy for the page's unique signature section (layers, journey steps, formats…). */
  signature: {
    eyebrow: string;
    headline: readonly string[];
    emphasis: string;
    intro?: string;
    items: readonly { title: string; body: string; meta?: string }[];
  };
  /** Notes on who delivers what (internal team vs specialist partners). */
  delivery?: string;
  related: readonly DivisionSlug[];
  faqs: readonly Faq[];
  enquiry: { headline: readonly string[]; emphasis: string; body: string };
};
