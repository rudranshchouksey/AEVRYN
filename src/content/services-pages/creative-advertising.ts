import { companyFaqs } from "./shared";
import type { ServicePageContent } from "./types";

export const creativeAdvertising: ServicePageContent = {
  slug: "creative-advertising",
  meta: {
    title: "Creative & Advertising",
    description:
      "Campaign ideas, art direction, copywriting and design for print, digital, outdoor and social — one clear idea, carried consistently everywhere.",
  },
  opening: {
    eyebrow: "04 · Creative & Advertising",
    headline: ["Make them stop.", "Make them"],
    emphasis: "remember.",
    standfirst:
      "Campaign ideas, art direction and copy built around one clear thought — then carried, intact, into every format it needs to live in.",
  },
  narrative: {
    lead:
      "Attention is borrowed, never owned. Good advertising earns it in a second and repays it with something worth remembering.",
    body: [
      "Every campaign we make starts with a single idea strong enough to survive a billboard, a six-second video and a crowded feed without losing what made it interesting.",
      "From there it’s craft: the right words, the right image, the right crop for each format — so the idea arrives everywhere looking like it belongs there.",
    ],
  },
  audiences: [
    { audience: "smb", note: "Campaigns that make a local or niche business impossible to overlook." },
    { audience: "growing", note: "A consistent creative platform as you move into new channels and markets." },
    { audience: "enterprise", note: "Fresh thinking and production capacity alongside in-house teams." },
    { audience: "startups", note: "A launch campaign with a story people repeat." },
  ],
  capabilities: [
    { title: "Campaign ideas", body: "The central creative thought — the platform every piece of a campaign is built from." },
    { title: "Art direction", body: "The look, composition and imagery that make the idea instantly recognisable." },
    { title: "Copywriting", body: "Headlines, scripts and words that are short where they need to be and clear everywhere." },
    { title: "Design for every format", body: "Print, outdoor, digital and social design, each crafted for how it’s seen." },
    { title: "Key visuals", body: "The hero images and layouts that anchor a campaign across channels." },
    { title: "Adaptation", body: "Taking a master idea into every size, ratio and placement without diluting it." },
  ],
  deliverables: [
    { group: "Idea", items: ["Creative platform", "Campaign concept & rationale", "Headlines & key messages"] },
    { group: "Craft", items: ["Key visuals", "Scripts & storyboards", "Print & outdoor artwork"] },
    { group: "Everywhere", items: ["Social & digital ad sets", "Format adaptations", "Campaign toolkit & guidelines"] },
  ],
  problems: [
    { problem: "Your ads look like everyone else’s.", response: "A distinctive idea and art direction that could only belong to you." },
    { problem: "The idea gets lost across channels.", response: "One creative platform, adapted with care to every format." },
    { problem: "Work made for one channel gets stretched to fit all.", response: "Each format crafted for how it’s actually seen — not resized." },
    { problem: "Your launch has no story.", response: "A campaign built on a thought people can remember and repeat." },
  ],
  approach: [
    { title: "Discover", body: "The brief behind the brief: the audience, the moment and what needs to change in their minds." },
    { title: "Define", body: "A sharp creative brief and a single-minded message everyone signs up to." },
    { title: "Design", body: "Concepts explored broadly, then one idea developed with conviction." },
    { title: "Build", body: "Production of every asset, with specialist partners for filming, photography or print where needed." },
    { title: "Launch", body: "Final artwork delivered to spec for every channel and placement." },
    { title: "Grow", body: "Fresh executions that keep the idea alive over time." },
  ],
  delivery:
    "Our team leads the idea, art direction and copy. Specialist partners join for production such as photography, film or large-format print, coordinated and quality-checked by us.",
  signature: {
    eyebrow: "One idea, every format",
    headline: ["The same thought,", "at home"],
    emphasis: "everywhere.",
    intro: "An illustration using our own line: one idea, re-composed for each format rather than simply resized.",
    items: [
      { title: "Billboard", body: "Seen at speed, from a distance. One line, huge, nothing else.", meta: "3 : 1" },
      { title: "Square post", body: "Seen mid-scroll. The line breaks to hold the centre of the frame.", meta: "1 : 1" },
      { title: "Story", body: "Seen full-screen, vertical. Room for the line to unfold top to bottom.", meta: "9 : 16" },
      { title: "Print", body: "Seen up close, at leisure. Space for the supporting line to be read.", meta: "A-size" },
    ],
  },
  related: ["media-production", "marketing-growth", "branding"],
  faqs: [
    {
      q: "Do you also place the media?",
      a: "Campaign planning and digital channels are handled by our Digital & Performance Marketing division, so the creative and its placement can be planned together.",
      confirmed: true,
    },
    companyFaqs.partners,
    companyFaqs.single,
    companyFaqs.pricing,
    companyFaqs.timelines,
  ],
  enquiry: {
    headline: ["Have something", "worth"],
    emphasis: "noticing?",
    body: "Tell us who needs to hear it. We’ll find the idea that makes them stop — and remember.",
  },
};
