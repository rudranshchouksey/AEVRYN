import { divisions, type Division } from "./navigation";

/**
 * Service division copy — introductions and summaries.
 * Shared by the homepage explorer now and the service pages in Stage 4.
 * Describes what each division does; makes no claims about results.
 */

export type Motif = "signal" | "wireframe" | "letterform" | "billboard" | "momentum" | "frames" | "voices" | "steps";

export type ServiceSummary = Division & {
  /** One-line Fraunces statement — the division's point of view. */
  intro: string;
  /** Two sentences, plain language. */
  summary: string;
  /** Distinct visual treatment used in the explorer. */
  motif: Motif;
};

const copy: Record<string, Omit<ServiceSummary, keyof Division>> = {
  "technology-and-ai": {
    intro: "Intelligence, built in — not bolted on.",
    summary:
      "Websites, platforms, applications and AI-powered tools engineered around how people really work. We plan the architecture, write the code and make sure it holds up long after launch day.",
    motif: "signal",
  },
  "product-design-and-experience": {
    intro: "Every screen is a decision someone has to make.",
    summary:
      "Research, journeys, interfaces and prototypes that make complex products feel obvious. Designed with the people who will use them, and tested early enough for the findings to matter.",
    motif: "wireframe",
  },
  "branding-and-brand-establishment": {
    intro: "A name is a promise. We help you keep it.",
    summary:
      "Strategy, naming, identity systems, voice and guidelines — everything a new brand needs to stand up, and everything an established one needs to stand apart.",
    motif: "letterform",
  },
  "creative-and-advertising": {
    intro: "Ideas that earn a second look.",
    summary:
      "Campaign concepts, art direction, copy and design for print, digital, outdoor and social — built around one clear idea and carried with consistency wherever it appears.",
    motif: "billboard",
  },
  "digital-and-performance-marketing": {
    intro: "Attention, earned and accounted for.",
    summary:
      "Search, social, paid media, content and analytics planned as one system, so every channel has a job and every decision is informed by what the data actually says.",
    motif: "momentum",
  },
  "media-and-content-production": {
    intro: "Stories worth pressing play on.",
    summary:
      "Photography, film, motion, audio and social content — from concept and script through production and post — shaped for the places your audience already spends its time.",
    motif: "frames",
  },
  "talent-and-creator-partnerships": {
    intro: "The right voice changes how a message lands.",
    summary:
      "We connect brands with creators, influencers and specialist talent, then manage the collaboration end to end: briefs, agreements, production and relationships that outlast a single campaign.",
    motif: "voices",
  },
  "business-launch-and-growth": {
    intro: "From first idea to first customer — and further.",
    summary:
      "Go-to-market planning, launch strategy and the groundwork a new venture needs, followed by a steady partner while you find your footing and grow.",
    motif: "steps",
  },
};

export const services: readonly ServiceSummary[] = divisions.map((d) => {
  const c = copy[d.slug];
  if (!c) throw new Error(`Missing service copy for ${d.slug}`);
  return { ...d, ...c };
});
