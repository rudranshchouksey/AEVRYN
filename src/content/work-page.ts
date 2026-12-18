import { work } from "./home";

/** /work content. The page renders ONLY publicProjects (publicUseConfirmed). */
export const workPage = {
  meta: {
    title: "Work",
    description: "Selected work by AEVRYN. Case studies are published here once each project is approved for public use.",
  },
  opening: {
    eyebrow: work.eyebrow,
    headline: work.headline,
    emphasis: work.headlineEmphasis,
  },
  /** Agreed public message while no project is approved. */
  pending: work.pending,
  outline: {
    eyebrow: "What each case study will show",
    intro: "When projects are approved for publication, each one will be told in four parts.",
    parts: [
      { title: "The challenge", body: "What needed to change, and why it mattered." },
      { title: "The approach", body: "How the work was shaped — and which disciplines came together." },
      { title: "The craft", body: "The details: design, technology, words and images up close." },
      { title: "The outcome", body: "What was delivered, described with the client’s approval." },
    ],
  },
  next: {
    label: "In the meantime",
    links: [
      { label: "Explore the eight divisions", href: "/services" },
      { label: "See how we work", href: "/approach" },
    ],
  },
} as const;
