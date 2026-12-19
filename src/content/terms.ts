import type { LegalContent } from "@/components/legal/legal-page";

/** /terms — STRUCTURE ONLY, like privacy.ts. Publish with `terms: true` in approvals.ts. */
export const terms: LegalContent = {
  meta: { title: "Terms", description: "AEVRYN’s website terms — awaiting approved legal content." },
  eyebrow: "Terms",
  headline: "Website terms",
  status: "These terms are awaiting approved legal content. They will be published here once finalised.",
  note: "The headings below show the topics the terms are expected to cover. They are not terms in themselves.",
  placeholder: "Awaiting approved legal content.",
  effective: null,
  sections: [
    { title: "Who we are", body: null },
    { title: "Using this website", body: null },
    { title: "Content and intellectual property", body: null },
    { title: "Links to other websites", body: null },
    { title: "Responsibility and liability", body: null },
    { title: "Governing law", body: null },
    { title: "Contact", body: null },
    { title: "Changes to these terms", body: null },
  ],
};
