import { taglineParts } from "./brand";

/**
 * Homepage copy. Multi-line headlines are stored as their visual lines; the
 * final word(s) carry the italic emphasis (`headlineEmphasis`).
 * Approved headlines are reproduced exactly as briefed.
 * Supporting narrative describes intent and method only — no metrics,
 * testimonials, client outcomes or invented history.
 */

export const hero = {
  eyebrow: "Independent creative & technology company",
  /** Rendered across two lines; the last word carries the italic emphasis. */
  headline: { lead: "An idea is only", tail: "the", emphasis: "beginning." },
  body: "Some ideas need a brand. Some need technology. Some need an entirely new perspective. We bring the right disciplines together to make them happen.",
  disciplines: ["Creative", "Technology", "Culture"],
  location: "India · International",
} as const;

export const philosophy = {
  eyebrow: "The philosophy",
  headline: ["Different minds.", "Different disciplines.", "One shared"] as const,
  headlineEmphasis: "ambition.",
  /** Read-along paragraph: words brighten as the visitor scrolls. */
  lead:
    "Most ideas don’t fall short for lack of ambition. They fall into the gaps — between the people who design and the people who build, between a brand and the product it promises, between launch day and everything that comes after.",
  body: [
    "AEVRYN exists to close those gaps. Design, technology, creative and talent sit in the same conversation from the very first sketch — our own team alongside a trusted circle of specialist partners — so the identity, the product, the campaign and the people behind it all pull in one direction.",
    "It’s a simple conviction: the best work happens when no discipline has to wait its turn.",
  ],
  pillars: ["Design", "Technology", "Creativity", "People"],
} as const;

export const capabilities = {
  eyebrow: "Capabilities · Eight divisions",
  headline: ["Many ways to make", "an idea"] as const,
  headlineEmphasis: "matter.",
  intro:
    "Hire one division or bring them together. We bring our team and specialist partners together around what the project needs — already talking to each other from day one.",
} as const;

export const work = {
  eyebrow: "Selected work",
  headline: ["Proof lives in", "what we"] as const,
  headlineEmphasis: "create.",
  /** Shown while no project is approved for public use. */
  pending: "Case studies are taking shape. More of our work will be revealed soon.",
  intro: "A selection of projects, with case studies, imagery and credits.",
} as const;

export const approach = {
  eyebrow: "Our approach",
  headline: ["From the first thought", "to the final"] as const,
  headlineEmphasis: "detail.",
  intro: "Every project moves through six stages. Some are quick, some take longer — none are skipped.",
  steps: [
    { title: "Discover", body: "We listen first. Your goals, your audience, your constraints and the landscape around you — until we understand the problem as well as you do." },
    { title: "Define", body: "What we learn becomes a clear brief: the opportunity, the priorities, what success looks like and who needs to be involved to get there." },
    { title: "Design", body: "Ideas become something you can see and react to — identities, interfaces, campaigns and concepts, shaped through honest rounds of feedback." },
    { title: "Build", body: "Designers, engineers, producers and partners bring it to life, with the detail checked at every step rather than saved for the end." },
    { title: "Launch", body: "We prepare the moment it meets the world: the rollout, the channels, the people and a clear plan for day one." },
    { title: "Grow", body: "Launch is a starting line. We measure, learn and refine, so the work keeps earning its place long after the announcement." },
  ],
} as const;

export const founders = {
  eyebrow: "The founders",
  /** First sentence is the tagline's own first sentence — derived, not retyped. */
  headline: { lead: taglineParts[0], tail: "Built around a shared", emphasis: "vision." },
  intro:
    "AEVRYN was started by two people with different instincts and the same standard. One protects how the work looks and feels; the other makes sure it works, and finds the right people to make it.",
  people: [
    {
      name: "Divyani",
      role: "Co-Founder & Head of Design",
      focus: "Design",
      body: "Divyani leads design across AEVRYN — brand identities, product experiences and the visual direction that ties every project together, from first sketch to final detail.",
    },
    {
      name: "Rudransh",
      role: "Co-Founder, Technology & Talent",
      focus: "Technology & Talent",
      body: "Rudransh leads technology and talent — the engineering and AI behind what we build, and the creator and specialist partnerships that extend what we can deliver.",
    },
  ],
  closing: "Design keeps the work human. Technology makes it work. Between them, every project has both a point of view and a way to deliver it.",
} as const;

export const invitation = {
  headline: ["Have an idea that", "deserves to be"] as const,
  headlineEmphasis: "seen?",
  body: "Let’s give it direction, shape and the right people to bring it to life.",
  cta: "Start a project",
  href: "/contact",
} as const;
