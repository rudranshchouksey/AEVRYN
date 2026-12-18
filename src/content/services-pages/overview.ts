import { companyFaqs, deliveryLine } from "./shared";

/** /services — the overview of all eight divisions. */
export const overview = {
  meta: {
    title: "Services",
    description:
      "Eight divisions — technology and AI, product design, branding, creative and advertising, marketing, media production, talent partnerships and business launch. Hire one, or bring them together.",
  },
  opening: {
    eyebrow: "Services · Eight divisions",
    headline: ["Bring us the idea.", "We’ll bring the"],
    emphasis: "disciplines.",
    standfirst: `Eight divisions you can hire on their own or bring together. ${deliveryLine}`,
  },
  index: { label: "All eight divisions" },
  combinations: {
    eyebrow: "Working together",
    headline: ["Most ideas need more", "than one"],
    emphasis: "discipline.",
    intro: "A few of the ways divisions tend to come together. Every engagement is shaped around its own brief — these are starting points, not packages.",
  },
  engagement: {
    eyebrow: "Ways to work with us",
    headline: ["Shaped around the", "work, not a"],
    emphasis: "price list.",
    intro: "Pricing follows scope, complexity, deliverables and requirements — so every engagement starts with a conversation and a custom quotation.",
  },
  faqs: [companyFaqs.single, companyFaqs.combine, companyFaqs.partners, companyFaqs.pricing, companyFaqs.timelines, companyFaqs.ip, companyFaqs.nda, companyFaqs.international],
  enquiry: {
    headline: ["Not sure which division", "you need? That’s a good"],
    emphasis: "start.",
    body: "Tell us about the idea. We’ll help you work out which disciplines it needs — and which it doesn’t.",
  },
} as const;
