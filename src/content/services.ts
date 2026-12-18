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
  "technology-ai": {
    intro: "Intelligence, built in — not bolted on.",
    summary:
      "Websites, platforms, applications and AI-powered tools engineered around how people really work — with ongoing support, maintenance and improvements after launch, scoped to each engagement.",
    motif: "signal",
  },
  "product-design": {
    intro: "Every screen is a decision someone has to make.",
    summary:
      "Research, journeys, interfaces and prototypes that make complex products feel obvious. Designed with the people who will use them, and tested early enough for the findings to matter.",
    motif: "wireframe",
  },
  "branding": {
    intro: "A name is a promise. We help you keep it.",
    summary:
      "Positioning, naming, visual and verbal identity, guidelines and rollout — everything a new brand needs to stand up, and everything an established one needs to stand apart.",
    motif: "letterform",
  },
  "creative-advertising": {
    intro: "Ideas that earn a second look.",
    summary:
      "Campaign concepts, art direction, copy and design for print, digital, outdoor and social — built around one clear idea and carried with consistency wherever it appears.",
    motif: "billboard",
  },
  "marketing-growth": {
    intro: "Attention, earned and accounted for.",
    summary:
      "Search, social, paid media, content and analytics planned as one system, so every channel has a job and every decision is informed by what the data actually says.",
    motif: "momentum",
  },
  "media-production": {
    intro: "Stories worth pressing play on.",
    summary:
      "Photography, film, motion and social content — with audio and podcasts through specialist partners — from concept and script to finished edit, shaped for where your audience already is.",
    motif: "frames",
  },
  "talent-partnerships": {
    intro: "The right voice changes how a message lands.",
    summary:
      "We connect brands with creators, influencers and specialist talent — and represent creators too — coordinating briefs, partnership arrangements, content and relationships that outlast a single campaign.",
    motif: "voices",
  },
  "business-launch": {
    intro: "From first idea to first customer — and further.",
    summary:
      "Positioning, identity, digital presence, go-to-market and launch campaigns — with the vendors and partners coordinated — followed by a steady partner while you find your footing and grow.",
    motif: "steps",
  },
};

export const services: readonly ServiceSummary[] = divisions.map((d) => {
  const c = copy[d.slug];
  if (!c) throw new Error(`Missing service copy for ${d.slug}`);
  return { ...d, ...c };
});
