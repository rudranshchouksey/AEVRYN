import type { Audience, Faq } from "./types";

/**
 * Company-level facts confirmed by AEVRYN (Stage 4 decisions, 2026-12-18).
 * These are the ONLY commercial / legal statements the site may make.
 */

export const deliveryLine = "We bring our team and specialist partners together around what the project needs.";

export const audienceLabels: Record<Audience, string> = {
  startups: "Startups",
  smb: "Small & medium businesses",
  growing: "Growing companies",
  enterprise: "Enterprises",
  creators: "Creators & influencers",
  individuals: "Individuals & personal brands",
};

export const engagementModels = [
  { title: "Custom quotation", body: "Every brief is scoped on its own — priced by scope, complexity, deliverables and what the project requires." },
  { title: "Fixed-scope project", body: "A defined outcome with agreed deliverables, for work with a clear start and finish." },
  { title: "Monthly retainer", body: "A steady allocation of time and expertise for teams that need continuous support." },
  { title: "Ongoing partnership", body: "Long-term development and marketing partnerships that grow alongside the business." },
] as const;

/** Questions every service page can answer from confirmed facts. */
export const companyFaqs = {
  single: {
    q: "Can we hire just this division?",
    a: "Yes. Every AEVRYN division can be hired on its own, without buying other services. If the project grows, you can combine divisions into a larger engagement at any point.",
    confirmed: true,
  },
  combine: {
    q: "Can you combine this with other services?",
    a: "Yes. Many projects bring two or more divisions together. We bring our team and specialist partners together around what the project needs, with one coordinated project management and quality process across all of it.",
    confirmed: true,
  },
  partners: {
    q: "Is everything delivered in-house?",
    a: "Not always — and we’ll tell you which parts are which. Delivery combines AEVRYN’s own team with specialist external partners, coordinated by us and held to the same quality standard.",
    confirmed: true,
  },
  pricing: {
    q: "How is pricing worked out?",
    a: "There are no off-the-shelf prices. We provide a custom quotation based on scope, complexity, deliverables and requirements, and can work as a fixed-scope project, a monthly retainer or an ongoing partnership.",
    confirmed: true,
  },
  timelines: {
    q: "How long will it take?",
    a: "It depends on the scope, the complexity, approval rounds and any partner requirements. We agree a realistic schedule with you once the scope is clear, rather than promising a standard turnaround.",
    confirmed: true,
  },
  ip: {
    q: "Who owns the work?",
    a: "Ownership and intellectual property are set out in each individual project agreement, so they fit the work and how you intend to use it.",
    confirmed: true,
  },
  nda: {
    q: "Will you sign an NDA?",
    a: "We can work within your confidentiality requirements and NDAs, subject to mutually agreed terms.",
    confirmed: true,
  },
  international: {
    q: "Do you work with clients outside India?",
    a: "Yes. AEVRYN works with clients in India and internationally.",
    confirmed: true,
  },
} satisfies Record<string, Faq>;

/** Ways divisions combine — framings for the services overview, not past projects. */
export const combinations = [
  {
    situation: "Starting something new",
    note: "A name, a brand, a product and a plan for launch day — shaped together so they tell the same story.",
    slugs: ["branding", "product-design", "business-launch"],
  },
  {
    situation: "Growing an established business",
    note: "Campaigns, content and channels working as one system, so attention turns into momentum.",
    slugs: ["marketing-growth", "creative-advertising", "media-production"],
  },
  {
    situation: "Building a personal or creator brand",
    note: "A clear identity, content worth following and partnerships that fit who you are.",
    slugs: ["talent-partnerships", "media-production", "branding"],
  },
  {
    situation: "Changing how an organisation works",
    note: "Software, AI and experiences designed around the people who use them every day.",
    slugs: ["technology-ai", "product-design"],
  },
] as const;
