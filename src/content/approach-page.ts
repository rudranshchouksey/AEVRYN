import { approach as homeApproach } from "./home";
import { companyFaqs, deliveryLine } from "./services-pages/shared";

/**
 * /approach content. Describes how AEVRYN works — stages, engagement and
 * partners — using only confirmed commercial facts (no prices, no durations).
 */

type Stage = {
  title: (typeof homeApproach.steps)[number]["title"];
  summary: string;
  happens: readonly string[];
  receive: readonly string[];
  involved: { you: string; aevryn: string; partners?: string };
  decisions: readonly string[];
};

export const approachPage = {
  meta: {
    title: "Approach",
    description:
      "How AEVRYN works: six stages from Discover to Grow, one division or several, and transparent collaboration with specialist partners.",
  },
  opening: {
    eyebrow: homeApproach.eyebrow,
    headline: homeApproach.headline,
    emphasis: homeApproach.headlineEmphasis,
    standfirst:
      "Six stages, the same for a single brief or a whole launch. Some move quickly, some take longer — none are skipped, and you always know which one you’re in.",
  },
  stages: [
    {
      title: "Discover",
      summary: homeApproach.steps[0].body,
      happens: ["Conversations with you and your team", "A look at your audience, market and what exists today", "Constraints, ambitions and what success would mean"],
      receive: ["A shared understanding of the problem", "Questions answered — and the right ones asked"],
      involved: { you: "Share context, goals and constraints", aevryn: "Lead the discovery and listen" },
      decisions: ["Is this the right problem to solve?", "Who needs to be involved?"],
    },
    {
      title: "Define",
      summary: homeApproach.steps[1].body,
      happens: ["Priorities and scope agreed", "The divisions and partners the work needs identified", "Success measures written down"],
      receive: ["A clear brief", "A scope and a custom quotation"],
      involved: { you: "Agree priorities and scope", aevryn: "Shape the brief and the plan", partners: "Consulted where specialist input is needed" },
      decisions: ["What’s in, and what’s out?", "Which engagement model fits?"],
    },
    {
      title: "Design",
      summary: homeApproach.steps[2].body,
      happens: ["Concepts, identities, interfaces or campaigns developed", "Honest rounds of feedback", "Direction refined until it’s right"],
      receive: ["Work you can see and react to", "A confident direction to build on"],
      involved: { you: "Review and give feedback", aevryn: "Create, refine and explain the thinking" },
      decisions: ["Which direction do we commit to?"],
    },
    {
      title: "Build",
      summary: homeApproach.steps[3].body,
      happens: ["Production and development", "Specialist partners brought in where needed", "Quality checked at every step"],
      receive: ["The finished work, built to standard", "Regular reviews along the way"],
      involved: { you: "Review progress and approve", aevryn: "Build, coordinate and quality-check", partners: "Deliver specialist parts, coordinated by AEVRYN" },
      decisions: ["Is it ready to go out?"],
    },
    {
      title: "Launch",
      summary: homeApproach.steps[4].body,
      happens: ["Rollout planned across channels", "Final checks", "The work released"],
      receive: ["A launch that arrives all at once, not in pieces", "Handover your team can use"],
      involved: { you: "Final approvals", aevryn: "Prepare, launch and hand over", partners: "Involved where the launch needs them" },
      decisions: ["When — and how — does it meet the world?"],
    },
    {
      title: "Grow",
      summary: homeApproach.steps[5].body,
      happens: ["Measuring what works", "Refining and improving", "New work as the business evolves"],
      receive: ["Ongoing support, where agreed", "A partner, not just a supplier"],
      involved: { you: "Decide what comes next", aevryn: "Measure, refine and recommend" },
      decisions: ["What should change next?"],
    },
  ] satisfies Stage[],
  builder: {
    eyebrow: "Shape your engagement",
    headline: ["One division,", "or"],
    emphasis: "several.",
    intro: "Choose the disciplines your idea might need. You can hire any division on its own, or bring several together into one coordinated engagement.",
    none: "Choose one or more divisions to see how the engagement would work.",
    single: "A focused engagement with one division — scoped and quoted on its own. You can add other divisions later if the project grows.",
    multiple:
      "An integrated engagement: one brief, one plan and one coordinated team across every division involved, with shared project management and quality control.",
    cta: "Continue to enquiry",
  },
  partners: {
    eyebrow: "Partners & collaboration",
    headline: ["Transparent about", "who does"],
    emphasis: "what.",
    intro: deliveryLine,
    items: [
      { title: "Our team", body: "AEVRYN’s own team leads strategy, creative direction, design and technology, and coordinates every engagement." },
      { title: "Specialist partners", body: "Brought in where the work calls for them — for example audio and podcast production, film crews and studios." },
      { title: "Qualified specialists", body: "Legal, company incorporation, tax and financial matters are not AEVRYN services. Where a project needs them, qualified specialists can be coordinated or engaged separately." },
      { title: "One standard", body: "Whoever does the work, we coordinate it, quality-check it and tell you which parts are which." },
    ],
  },
  faqs: [companyFaqs.single, companyFaqs.combine, companyFaqs.partners, companyFaqs.timelines, companyFaqs.pricing, companyFaqs.ip, companyFaqs.nda],
  enquiry: {
    headline: ["Ready to start", "with"],
    emphasis: "Discover?",
    body: "Tell us where you are. We’ll start by listening.",
  },
} as const;
