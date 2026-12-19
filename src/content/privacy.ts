import type { LegalContent } from "@/components/legal/legal-page";

/**
 * /privacy — STRUCTURE ONLY. No policy language, no compliance claims.
 * To publish: fill every `body` and `effective` with the approved text, update
 * meta.description, set `privacy: true` in approvals.ts, and list the forms it
 * covers there.
 */
export const privacy: LegalContent = {
  meta: { title: "Privacy", description: "AEVRYN’s privacy notice — awaiting approved legal content." },
  eyebrow: "Privacy",
  headline: "Privacy notice",
  status: "This privacy notice is awaiting approved legal content. It will be published here once finalised.",
  note: "Until then, AEVRYN’s online forms remain in preview mode and do not send or store any information.",
  placeholder: "Awaiting approved legal content.",
  effective: null,
  /** Neutral topic labels only — no statement of what is or isn't collected or done. */
  sections: [
    { title: "Who we are", body: null },
    { title: "What information is involved", body: null },
    { title: "How information is used", body: null },
    { title: "Sharing and processors", body: null },
    { title: "Retention", body: null },
    { title: "Your rights", body: null },
    { title: "Privacy contact", body: null },
    { title: "Changes to this notice", body: null },
  ],
};
