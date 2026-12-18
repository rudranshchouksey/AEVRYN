import { companyFaqs } from "./shared";
import type { ServicePageContent } from "./types";

export const talentPartnerships: ServicePageContent = {
  slug: "talent-partnerships",
  meta: {
    title: "Talent & Creator Partnerships",
    description:
      "Creator discovery, influencer marketing, creator representation and long-term brand partnerships — built on fit, coordinated end to end.",
  },
  opening: {
    eyebrow: "07 · Talent & Creator Partnerships",
    headline: ["The right voice,", "in the right"],
    emphasis: "room.",
    standfirst:
      "We connect brands with creators and talent who genuinely fit — and represent creators looking for partnerships that suit who they are.",
  },
  narrative: {
    lead:
      "The best partnerships don’t feel like advertising. They feel like a recommendation from someone you already trust — because the creator, the brand and the audience genuinely belong together.",
    body: [
      "For brands, we find and vet creators and talent on fit, not follower counts, then coordinate everything from brief to approved content — and the relationship after it.",
      "For creators and influencers, we offer representation and management: finding collaborations that suit your voice, coordinating the commercial arrangements and keeping each partnership running smoothly.",
    ],
  },
  audiences: [
    { audience: "smb", note: "Creator partnerships sized and chosen for your market." },
    { audience: "growing", note: "Influencer programmes that build steadily across campaigns." },
    { audience: "enterprise", note: "Talent partnerships and long-term ambassador relationships, coordinated end to end." },
    { audience: "creators", note: "Representation, management and brand collaborations that fit who you are." },
    { audience: "individuals", note: "Partnership opportunities that grow a personal brand without diluting it." },
  ],
  capabilities: [
    { title: "Creator discovery & sourcing", body: "Finding and vetting creators, influencers and talent on audience, values and credibility." },
    { title: "Influencer marketing & strategy", body: "Campaign strategy that decides what creators are for — and what success looks like." },
    { title: "Creator representation & management", body: "Representing creators: partnership opportunities, coordination and day-to-day management." },
    { title: "Briefing & coordination", body: "Clear creator briefs and campaign coordination, from kickoff to publish." },
    { title: "Commercial arrangements & approvals", body: "Coordinating partnership arrangements and content approvals — with specialist legal help brought in when needed." },
    { title: "Long-term brand partnerships", body: "Ambassador programmes and relationships that outlast a single campaign." },
  ],
  deliverables: [
    { group: "For brands", items: ["Creator shortlist with rationale", "Campaign strategy & brief", "Partnership timeline", "Content approval workflow"] },
    { group: "For creators", items: ["Representation & partnership pipeline", "Collaboration coordination", "Brand-fit guidance"] },
    { group: "Throughout", items: ["Commercial arrangement coordination", "Advertising-disclosure guidance for content", "Campaign wrap-up summary"] },
  ],
  problems: [
    { problem: "Creators are chosen by follower count alone.", response: "Selection on audience overlap, values, format and credibility." },
    { problem: "Sponsored content feels like an ad.", response: "Briefs that give creators room to say it their way, inside clear guardrails." },
    { problem: "Approvals are slow and messy.", response: "One coordinated workflow from brief to published content." },
    { problem: "Every campaign starts from zero.", response: "Long-term partnerships that build trust — and results — over time." },
  ],
  approach: [
    { title: "Discover", body: "The brand, the audience and what a partnership needs to achieve — or, for creators, what you want to be known for." },
    { title: "Define", body: "Fit criteria, campaign goals and how the partnership will be measured." },
    { title: "Design", body: "Creator shortlist, concepts and briefs shaped with the talent involved." },
    { title: "Build", body: "Commercial arrangements coordinated, content produced and approved." },
    { title: "Launch", body: "Content published on schedule, with disclosure handled properly." },
    { title: "Grow", body: "Learnings carried forward into longer-term partnerships." },
  ],
  signature: {
    eyebrow: "Fit, not follower counts",
    headline: ["Where brand, creator", "and audience"],
    emphasis: "overlap.",
    intro: "Four questions decide whether a partnership will feel natural. Choose one to see what it asks.",
    items: [
      { title: "Audience overlap", body: "Do the creator’s followers include the people this brand needs to reach?" },
      { title: "Shared values", body: "Would the creator recommend this without being paid to? Would the brand be proud to be seen with them?" },
      { title: "Format fit", body: "Does the creator’s natural format suit what needs to be said?" },
      { title: "Credibility", body: "Is this a topic the creator’s audience already trusts them on?" },
    ],
  },
  delivery:
    "AEVRYN can coordinate commercial agreements and partnership arrangements. We don’t provide legal drafting or legal advice — specialist legal assistance can be coordinated when it’s needed.",
  related: ["media-production", "marketing-growth", "branding"],
  faqs: [
    {
      q: "Do you represent creators?",
      a: "Yes. Alongside working with brands, we offer creator representation and management — finding brand collaborations that suit your voice and coordinating them end to end.",
      confirmed: true,
    },
    {
      q: "Do you handle contracts?",
      a: "We coordinate commercial agreements and partnership arrangements, but we don’t provide legal drafting or legal advice. When legal input is needed, specialist legal assistance can be coordinated.",
      confirmed: true,
    },
    companyFaqs.single,
    companyFaqs.pricing,
    companyFaqs.nda,
  ],
  enquiry: {
    headline: ["Looking for the right"],
    emphasis: "voice?",
    body: "Brand or creator — tell us who you are and who you want to reach. We’ll look for the partnerships that genuinely fit.",
  },
};
