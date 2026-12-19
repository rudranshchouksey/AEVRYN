import { isApproved } from "./approvals";
import { servicePages } from "@/components/services/pages/registry";
import { taglineParts } from "./brand";
import { divisionBySlug } from "./navigation";

/**
 * Text for the generated social sharing images (/og/[page]). Headlines are
 * the pages' own approved words; nothing is written specially for sharing.
 */
type Share = { eyebrow: string; title: string; emphasis?: string };

const services = Object.fromEntries(
  Object.entries(servicePages).map(([slug, { content: c }]) => [slug, { eyebrow: divisionBySlug(slug)?.name ?? "Services", title: c.opening.headline.join(" "), emphasis: c.opening.emphasis }]),
);

export const shareImages: Record<string, Share> = {
  home: { eyebrow: "Independent creative & technology company", title: taglineParts[0], emphasis: taglineParts[1] },
  services: { eyebrow: "Services", title: "Bring us the idea. We’ll bring the", emphasis: "disciplines." },
  about: { eyebrow: "About", title: taglineParts[0], emphasis: taglineParts[1] },
  approach: { eyebrow: "Approach", title: "From the first thought to the final", emphasis: "detail." },
  work: { eyebrow: "Work", title: "Proof lives in what we", emphasis: "create." },
  insights: { eyebrow: "Insights", title: "Notes from the space between", emphasis: "disciplines." },
  contact: { eyebrow: "Contact", title: "Have an idea that deserves to be", emphasis: "seen?" },
  // Their headlines are unapproved copy too, so the images exist only once the pages do.
  ...(isApproved("careers") && { careers: { eyebrow: "Careers", title: "Good work starts with good", emphasis: "people." } }),
  ...(isApproved("partners") && { partners: { eyebrow: "Partners", title: "Bring what you do", emphasis: "best." } }),
  ...services,
};
