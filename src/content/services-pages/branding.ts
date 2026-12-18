import { companyFaqs } from "./shared";
import type { ServicePageContent } from "./types";

export const branding: ServicePageContent = {
  slug: "branding",
  meta: {
    title: "Branding & Brand Establishment",
    description:
      "Brand naming, positioning, verbal and visual identity, guidelines and rollout — for new brands standing up and established ones standing apart.",
  },
  opening: {
    eyebrow: "03 · Branding & Brand Establishment",
    headline: ["Before anyone buys", "from you, they"],
    emphasis: "believe you.",
    standfirst:
      "Naming, positioning, identity and guidelines — the decisions that make a business recognisable, credible and unmistakably itself.",
  },
  narrative: {
    lead:
      "A brand isn’t a logo. It’s the sum of every impression someone collects before they decide whether to trust you — what you’re called, how you sound, how you look and whether all of it agrees.",
    body: [
      "We start with what you stand for and who you’re for, then give it a name, a voice and a visual language that carry the same idea everywhere they appear.",
      "The work ends in a system, not a single artefact: guidelines and tools your team can use confidently, so the brand stays itself long after we hand it over.",
    ],
  },
  audiences: [
    { audience: "startups", note: "A name, a position and an identity ready for launch day." },
    { audience: "smb", note: "A brand that finally reflects the quality of the business behind it." },
    { audience: "growing", note: "A clearer system for a brand that has outgrown its original identity." },
    { audience: "individuals", note: "A personal brand with a clear point of view and a consistent presence." },
    { audience: "creators", note: "An identity that grows with your audience and your partnerships." },
  ],
  capabilities: [
    { title: "Brand naming", body: "Naming strategy and creative exploration — names that say something, sound right and fit where you’re going." },
    { title: "Positioning", body: "What you stand for, who you’re for and why you’re different — written down clearly enough to act on." },
    { title: "Verbal identity", body: "Voice, messaging and the key lines that make the brand sound like one confident person." },
    { title: "Visual identity", body: "Logo, typography, colour, imagery and graphic language designed as one coherent system." },
    { title: "Brand guidelines", body: "Practical guidelines and templates that help everyone apply the brand correctly." },
    { title: "Brand rollout", body: "Bringing the new brand to life across stationery, digital, signage, social and every touchpoint in between." },
  ],
  deliverables: [
    { group: "Strategy", items: ["Brand positioning", "Naming strategy & name options", "Messaging & key lines"] },
    { group: "Identity", items: ["Logo & visual identity system", "Typography & colour palette", "Voice & tone guide", "Imagery & graphic direction"] },
    { group: "Rollout", items: ["Brand guidelines", "Templates & starter assets", "Touchpoint rollout plan"] },
  ],
  problems: [
    { problem: "You look different everywhere.", response: "One system — visual and verbal — applied consistently across every touchpoint." },
    { problem: "You can’t explain what you do in a sentence.", response: "Positioning and messaging that make the point quickly and memorably." },
    { problem: "You’ve outgrown your identity.", response: "An evolution that keeps what people recognise and fixes what holds you back." },
    { problem: "You’re launching with no brand at all.", response: "Name, position and identity developed together, ready for day one." },
  ],
  approach: [
    { title: "Discover", body: "Your business, audience, competitors and ambitions — and what people already think of you." },
    { title: "Define", body: "Positioning and naming direction agreed before anything visual is designed." },
    { title: "Design", body: "Identity routes developed, discussed and refined into one confident system." },
    { title: "Build", body: "Guidelines, templates and assets built so the system is easy to use." },
    { title: "Launch", body: "Rollout across touchpoints, coordinated so the new brand arrives all at once." },
    { title: "Grow", body: "Support as the brand expands into new products, markets and partnerships." },
  ],
  signature: {
    eyebrow: "A brand system, opened up",
    headline: ["Our own brand,", "as a worked"],
    emphasis: "example.",
    intro: "Rather than borrow someone else’s, here is AEVRYN’s own system — the same parts we build for every brand.",
    items: [
      { title: "Colour", body: "A palette with a job for every colour — not just a list of favourites." },
      { title: "Type", body: "A display voice and a working voice, each chosen for what it has to do." },
      { title: "Voice", body: "How the brand sounds, written as principles anyone on the team can follow." },
      { title: "Application", body: "The system in use — consistent, but never identical." },
    ],
  },
  related: ["creative-advertising", "business-launch", "product-design"],
  faqs: [
    {
      q: "Does naming include trademark checks?",
      a: "No. We develop naming strategy and name options, but trademark searches, availability checks, legal clearance and registration need a qualified legal specialist. We don’t claim any name is available or registrable.",
      confirmed: true,
    },
    {
      q: "Can you refresh our brand rather than replace it?",
      a: "Yes. Many brands need an evolution, not a revolution — we’ll help you decide what to keep, what to refine and what to retire.",
      confirmed: true,
    },
    companyFaqs.single,
    companyFaqs.pricing,
    companyFaqs.ip,
  ],
  enquiry: {
    headline: ["Ready to become", "unmistakably"],
    emphasis: "yourself?",
    body: "Tell us what you’re building and who it’s for. We’ll help it find its name, its voice and its look.",
  },
};

/** Voice principles for the brand-system specimen — AEVRYN's own voice, as the worked example. */
export const voiceExamples = [
  { principle: "Say what it does.", say: "We build websites your team can update.", avoid: "We leverage best-in-class digital solutions." },
  { principle: "Confident, not loud.", say: "Every brief is scoped on its own.", avoid: "The world’s most innovative agency!" },
  { principle: "Warm, never vague.", say: "Tell us where people get stuck.", avoid: "Let’s ideate on your journey." },
] as const;

/** Roles shown with each colour in the specimen (mirrors the brand board). */
export const colourRoles = [
  { token: "ink", name: "Ink", role: "Primary text · dark ground" },
  { token: "ivory", name: "Warm Ivory", role: "Light ground · surfaces" },
  { token: "lilac", name: "Dusty Lilac", role: "Storytelling accent" },
  { token: "persimmon", name: "Persimmon", role: "Selective emphasis" },
  { token: "graphite", name: "Graphite", role: "Supporting text" },
  { token: "violet", name: "Electric Violet", role: "Interactive accent" },
] as const;
