import { companyFaqs } from "./shared";
import type { ServicePageContent } from "./types";

export const businessLaunch: ServicePageContent = {
  slug: "business-launch",
  meta: {
    title: "Business Launch & Growth",
    description:
      "From business discovery and positioning to identity, digital presence, office branding, go-to-market and launch campaigns — with vendors and partners coordinated, and a plan for what comes next.",
  },
  opening: {
    eyebrow: "08 · Business Launch & Growth",
    headline: ["From"],
    emphasis: "day zero",
    tail: "to day one hundred.",
    standfirst:
      "Positioning, identity, digital presence, workspace, go-to-market and launch — planned as one runway, with every vendor and partner coordinated in between.",
  },
  narrative: {
    lead:
      "Launching a business means a hundred decisions arriving at once — a name, a look, a website, a space, a message, a campaign — usually handled by a dozen different people who never speak to each other.",
    body: [
      "We bring those decisions onto one runway. Discovery and positioning first; then the identity, digital presence and physical space; then the go-to-market plan and the launch itself — each step informing the next.",
      "We coordinate the vendors and partners involved so you have one point of contact, and we stay on after launch to plan the first months of growth.",
    ],
  },
  audiences: [
    { audience: "startups", note: "Everything a new venture needs to launch with clarity and confidence." },
    { audience: "smb", note: "A relaunch, a new location or a new line of business, planned properly." },
    { audience: "individuals", note: "Founders and professionals turning an idea or a practice into a business." },
    { audience: "creators", note: "Turning an audience into a product, brand or business of your own." },
  ],
  capabilities: [
    { title: "Business discovery & positioning", body: "Understanding the business, the market and the audience — and the position you’ll launch into." },
    { title: "Brand identity", body: "Name, identity and voice developed with our Branding division, ready for launch day." },
    { title: "Website, digital presence & software", body: "Websites, social presence and the requirements for any applications or software you’ll need." },
    { title: "Office branding & setup coordination", body: "Branded workspaces and coordinating the vendors who set them up." },
    { title: "Go-to-market & launch campaigns", body: "Marketing strategy, go-to-market planning and the campaign that announces you." },
    { title: "Vendor coordination & growth planning", body: "One point of contact for every partner involved — and a growth plan for after launch." },
  ],
  deliverables: [
    { group: "Foundations", items: ["Business discovery summary", "Positioning", "Brand identity", "Application & software requirements"] },
    { group: "Readiness", items: ["Website & digital presence", "Office branding & setup coordination", "Marketing strategy", "Go-to-market plan"] },
    { group: "Launch & after", items: ["Launch roadmap & checklist", "Launch campaign", "Vendor & partner coordination", "Post-launch growth plan"] },
  ],
  problems: [
    { problem: "A great idea with no plan to launch it.", response: "A clear runway from discovery to launch day, step by step." },
    { problem: "Everything needs doing at once.", response: "Decisions sequenced so each one informs the next — nothing done twice." },
    { problem: "Too many vendors, no one coordinating.", response: "One point of contact managing partners, timelines and quality." },
    { problem: "Momentum fades after launch day.", response: "A post-launch growth plan, with support for the months that follow." },
  ],
  approach: [
    { title: "Discover", body: "The business, the market, the audience and what success at launch looks like." },
    { title: "Define", body: "Positioning, priorities and a launch roadmap everyone can see." },
    { title: "Design", body: "Identity, digital presence and workspace designed as one experience." },
    { title: "Build", body: "Website, software requirements, office setup and campaign assets — vendors coordinated." },
    { title: "Launch", body: "The go-to-market plan executed and the launch campaign live." },
    { title: "Grow", body: "Post-launch growth planning and support through the first months." },
  ],
  signature: {
    eyebrow: "The launch runway",
    headline: ["Four phases.", "One"],
    emphasis: "runway.",
    intro: "How the work is sequenced from the first conversation to the months after launch. Phases flex with every business; the order rarely does.",
    items: [
      { title: "Foundations", body: "Business discovery, positioning, brand identity and the requirements for any software you’ll need.", meta: "T – 90" },
      { title: "Readiness", body: "Website and digital presence, office branding and setup, marketing strategy and the go-to-market plan.", meta: "T – 45" },
      { title: "Launch", body: "The launch campaign goes live and the plan is executed — with every vendor and partner coordinated.", meta: "T – 0" },
      { title: "First hundred days", body: "Watching what works, refining the message and planning the next stage of growth.", meta: "T + 100" },
    ],
  },
  delivery:
    "We don’t provide company incorporation, legal, tax or financial advisory services. Where a launch needs them, they’re delivered by separately engaged, qualified specialists.",
  related: ["branding", "technology-ai", "marketing-growth"],
  faqs: [
    {
      q: "Can you help us register our company or with tax?",
      a: "No. Company incorporation, legal, tax and financial advice aren’t part of our services. Where they’re needed, they must be delivered by qualified specialists engaged separately.",
      confirmed: true,
    },
    {
      q: "What does office setup coordination include?",
      a: "Office branding and coordinating the vendors involved in setting up the space, as one part of the launch runway. The exact scope is agreed for each engagement.",
      confirmed: true,
    },
    companyFaqs.combine,
    companyFaqs.pricing,
    companyFaqs.timelines,
  ],
  enquiry: {
    headline: ["Getting ready", "to"],
    emphasis: "launch?",
    body: "Tell us where you are on the runway. We’ll help you plan the rest — and stay for what comes after.",
  },
};
