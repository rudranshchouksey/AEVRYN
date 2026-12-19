import { brand } from "../brand";

/** /careers copy. Only confirmed facts: no benefits, team size, locations or salaries. */
export const careersPage = {
  meta: { title: "Careers", description: `Work with ${brand.name} across technology, design, brand, media and growth.` },
  opening: {
    eyebrow: "Careers",
    headline: ["Good work starts", "with good"],
    emphasis: "people.",
    standfirst: "Eight divisions, two founders and one shared standard. If you care about how things look, how they work and who they reach, we’d like to see what you make.",
  },
  roles: {
    eyebrow: "Open roles",
    headline: ["What we’re"],
    emphasis: "looking for.",
    emptyTitle: "No roles are listed at the moment.",
    emptyBody: "When there’s one to fill, it will appear here with its closing date.",
  },
  disciplines: {
    eyebrow: "Where you might fit",
    headline: ["Eight divisions.", "One"],
    emphasis: "table.",
    intro: "Each discipline is strong on its own. Here they start together.",
  },
  principles: { eyebrow: "What we value", headline: ["How the work"], emphasis: "should feel." },
  form: { eyebrow: "Introduce yourself", headline: ["Show us your"], emphasis: "work.", intro: "Share a link instead of a file. You can review everything before you finish." },
} as const;
