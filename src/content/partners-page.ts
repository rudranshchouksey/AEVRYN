import { brand } from "./brand";
import { deliveryLine } from "./services-pages/shared";

/** /partners copy. Names no partners and claims no credentials. */
export const partnersPage = {
  meta: { title: "Partners", description: `For specialists who would like to collaborate with ${brand.name} — production, audio, film, legal and more.` },
  opening: {
    eyebrow: "Partners",
    headline: ["Bring what", "you do"],
    emphasis: "best.",
    standfirst: "Some work calls for a specialist: a film crew, a recording studio, a legal expert. This page is for the people who do that work.",
  },
  how: { eyebrow: "How we collaborate", headline: ["Clear about", "who does"], emphasis: "what.", intro: deliveryLine },
  creators: {
    title: "Are you a creator?",
    body: "Creator and talent partnerships have their own division, with its own way of working.",
    link: "Talent & Creator Partnerships",
    href: "/services/talent-partnerships",
  },
  form: { eyebrow: "Start a conversation", headline: ["Tell us what"], emphasis: "you do.", intro: "One short form. You can review everything before you finish." },
} as const;
