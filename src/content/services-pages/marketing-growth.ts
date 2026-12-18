import { companyFaqs } from "./shared";
import type { ServicePageContent } from "./types";

export const marketingGrowth: ServicePageContent = {
  slug: "marketing-growth",
  meta: {
    title: "Digital & Performance Marketing",
    description:
      "Search, social, paid media, content, email and analytics planned as one system — so every channel has a job and every decision can be traced.",
  },
  opening: {
    eyebrow: "05 · Digital & Performance Marketing",
    headline: ["Growth you can"],
    emphasis: "trace",
    tail: "back to a decision.",
    standfirst:
      "Search, social, paid media, content and analytics working as one system — so you know what’s working, what isn’t, and what to do next.",
  },
  narrative: {
    lead:
      "Marketing rarely fails for lack of activity. It fails when channels act alone — each one busy, none of them sure what the others are doing or what any of it is adding up to.",
    body: [
      "We plan channels together around the journey people actually take, give each one a clear job, and set up the measurement first — so results can be read, not guessed.",
      "Then we keep going: testing, learning and moving budget and effort toward what the evidence supports, as a monthly retainer or an ongoing partnership.",
    ],
  },
  audiences: [
    { audience: "startups", note: "A first marketing system that learns quickly without wasting early budget." },
    { audience: "smb", note: "Channels that bring in enquiries steadily, measured in a way you can follow." },
    { audience: "growing", note: "Structure and reporting for marketing that has outgrown guesswork." },
    { audience: "creators", note: "Growing an audience across platforms with a plan behind every post." },
  ],
  capabilities: [
    { title: "Strategy & planning", body: "Audiences, journeys, channel mix and a plan that gives every channel a defined role." },
    { title: "Search & SEO", body: "Technical, content and local search work that helps the right people find you." },
    { title: "Paid search & social", body: "Campaigns planned, built and optimised across search and social platforms." },
    { title: "Social media management", body: "Calendars, community and content for the platforms that suit your audience." },
    { title: "Content & email", body: "Content and email programmes that keep people engaged between campaigns." },
    { title: "Analytics & optimisation", body: "Tracking, dashboards and conversion improvements, so decisions rest on evidence." },
  ],
  deliverables: [
    { group: "Plan", items: ["Marketing strategy & channel plan", "Audience & journey mapping", "SEO audit & recommendations"] },
    { group: "Run", items: ["Campaign set-up & management", "Content & social calendars", "Email programmes", "Ad creative coordination"] },
    { group: "Measure", items: ["Tracking implementation", "Dashboards", "Regular reporting & recommendations"] },
  ],
  problems: [
    { problem: "You’re spending without knowing what works.", response: "Measurement set up first, so every channel’s contribution can be seen." },
    { problem: "Your channels work in silos.", response: "One plan, where search, social, paid, content and email each have a job." },
    { problem: "Traffic arrives — and leaves.", response: "Landing pages, journeys and offers improved where people drop off." },
    { problem: "Nobody can explain last month’s results.", response: "Clear reporting with what happened, why, and what we’ll change." },
  ],
  approach: [
    { title: "Discover", body: "Your audience, current channels, data and competitors — what’s actually happening today." },
    { title: "Define", body: "Goals, channel roles and the measures that will tell us if it’s working." },
    { title: "Design", body: "Campaigns, content and journeys planned to work together." },
    { title: "Build", body: "Tracking, accounts, campaigns and content set up properly before spend begins." },
    { title: "Launch", body: "Campaigns live, watched closely in the first weeks." },
    { title: "Grow", body: "Continuous testing, reporting and refinement as an ongoing partnership." },
  ],
  signature: {
    eyebrow: "The channel score",
    headline: ["Every channel", "has a"],
    emphasis: "part to play.",
    intro: "Like instruments in a score, channels matter most at different moments. Choose one to see where it usually leads.",
    items: [
      { title: "Search", body: "Meets people who are already looking.", meta: "consideration,conversion" },
      { title: "Social", body: "Builds familiarity and conversation over time.", meta: "awareness,loyalty" },
      { title: "Paid media", body: "Puts the right message in front of the right people, fast.", meta: "awareness,consideration,conversion" },
      { title: "Content", body: "Answers questions and earns trust before anyone buys.", meta: "awareness,consideration" },
      { title: "Email", body: "Keeps the relationship going after the first hello.", meta: "conversion,loyalty" },
      { title: "Analytics", body: "Listens to everything, so the rest can be tuned.", meta: "awareness,consideration,conversion,loyalty" },
    ],
  },
  related: ["creative-advertising", "media-production", "technology-ai"],
  faqs: [
    {
      q: "Do you work on a retainer?",
      a: "Yes. Marketing usually works best as a monthly retainer or an ongoing partnership, because results come from continuous testing and refinement — but fixed-scope projects such as audits or campaign launches are available too.",
      confirmed: true,
    },
    {
      q: "Can you guarantee results?",
      a: "No one honestly can. What we commit to is clear measurement, transparent reporting and steady improvement based on what the data shows.",
      // Makes a service commitment not yet explicitly confirmed — held for review.
      confirmed: false,
    },
    companyFaqs.single,
    companyFaqs.pricing,
    companyFaqs.combine,
  ],
  enquiry: {
    headline: ["Want to know what’s", "actually"],
    emphasis: "working?",
    body: "Tell us about your channels today. We’ll help you see which ones are earning their keep — and what to do about the rest.",
  },
};
