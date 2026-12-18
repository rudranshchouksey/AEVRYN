import { companyFaqs } from "./shared";
import type { ServicePageContent } from "./types";

export const productDesign: ServicePageContent = {
  slug: "product-design",
  meta: {
    title: "Product Design & Experience",
    description:
      "Research, journeys, interfaces, prototypes and design systems that make digital products feel obvious to the people who use them.",
  },
  opening: {
    eyebrow: "02 · Product Design & Experience",
    headline: ["Design for the person", "on the"],
    emphasis: "other side",
    tail: "of the screen.",
    standfirst:
      "Research, journeys, interfaces and prototypes that turn complicated products into ones that feel obvious — because someone did the hard thinking first.",
  },
  narrative: {
    lead:
      "Every screen is a small negotiation. Someone arrives with a goal, a little patience and a lot of other things on their mind. Good product design respects all three.",
    body: [
      "We begin with the people on the other side — what they’re trying to do, where they hesitate, what they misunderstand. That evidence shapes the journey before anything is drawn in detail.",
      "Then we design in the open: flows, interfaces and prototypes you can click through and test, refined until the product explains itself.",
    ],
  },
  audiences: [
    { audience: "startups", note: "Shape a first product around real users, before development budgets are committed." },
    { audience: "growing", note: "Bring consistency to a product that has grown faster than its design." },
    { audience: "enterprise", note: "Simplify complex tools and internal platforms that many teams depend on." },
  ],
  capabilities: [
    { title: "Research & discovery", body: "Interviews, observation and analysis that show how people really behave — not how we assume they do." },
    { title: "Journeys & structure", body: "User journeys, information architecture and flows that make the path to each goal short and clear." },
    { title: "Interface design", body: "Considered, accessible interfaces for web and mobile, designed for clarity first and character second." },
    { title: "Prototyping & testing", body: "Clickable prototypes put in front of real people early, so decisions are made on evidence." },
    { title: "Design systems", body: "Components, patterns and guidelines that keep a growing product consistent across teams." },
    { title: "Accessibility", body: "Inclusive design from the start — contrast, keyboard use, readable content and assistive technology support." },
  ],
  deliverables: [
    { group: "Understand", items: ["Research findings & synthesis", "User journeys & key scenarios", "Information architecture & site maps"] },
    { group: "Design", items: ["Wireframes & user flows", "High-fidelity interface design", "Clickable prototypes", "Usability test findings"] },
    { group: "Scale", items: ["Design system & component library", "Accessibility review", "Developer-ready specifications"] },
  ],
  problems: [
    { problem: "Users drop off at the moment that matters.", response: "We find exactly where and why — then redesign that moment and test it." },
    { problem: "Features ship, but nobody uses them.", response: "Research before roadmap: designing for needs people actually have." },
    { problem: "Every part of the product looks different.", response: "A shared design system that keeps teams consistent without slowing them down." },
    { problem: "It works — but it feels hard.", response: "Simplified journeys and clearer interfaces that reduce effort at every step." },
  ],
  approach: [
    { title: "Discover", body: "Research with real users and stakeholders to understand goals, behaviour and friction." },
    { title: "Define", body: "Journeys, priorities and success measures that the whole team agrees on." },
    { title: "Design", body: "Wireframes to high-fidelity interfaces, shaped through rounds of honest feedback." },
    { title: "Build", body: "Close collaboration with developers, with specifications and reviews during implementation." },
    { title: "Launch", body: "Final checks for usability and accessibility before real people arrive." },
    { title: "Grow", body: "Testing and iteration as the product and its users evolve." },
  ],
  signature: {
    eyebrow: "A journey, mapped",
    headline: ["Every step is a", "chance to"],
    emphasis: "lose someone.",
    intro: "A typical path through a digital product, and the kind of friction we look for at each step.",
    items: [
      { title: "Notice", body: "Is it clear, in seconds, what this is and who it’s for?", meta: "First impression" },
      { title: "Explore", body: "Can people find what they came for without learning your org chart?", meta: "Navigation" },
      { title: "Decide", body: "Do they have the information they need, at the moment they need it?", meta: "Confidence" },
      { title: "Sign up", body: "Is anything asked for that isn’t needed yet?", meta: "Effort" },
      { title: "First use", body: "Does the product show its value before patience runs out?", meta: "Onboarding" },
      { title: "Return", body: "Is there a reason — and an easy way — to come back?", meta: "Habit" },
    ],
  },
  related: ["technology-ai", "branding", "business-launch"],
  faqs: [
    {
      q: "Do you design for products that already exist?",
      a: "Yes — improving an existing product is often where research has the most impact. We can start with an audit of the current experience and focus on the moments that matter most.",
      confirmed: true,
    },
    {
      q: "Can you also build what you design?",
      a: "Yes. Our Technology & AI division can develop the product, or we can work alongside your own developers with detailed specifications and reviews.",
      confirmed: true,
    },
    companyFaqs.single,
    companyFaqs.pricing,
    companyFaqs.timelines,
  ],
  enquiry: {
    headline: ["Is your product harder", "to use than it"],
    emphasis: "should be?",
    body: "Show us where people get stuck. We’ll help you find out why — and design the way through.",
  },
};
