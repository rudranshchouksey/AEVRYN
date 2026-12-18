import { companyFaqs } from "./shared";
import type { ServicePageContent } from "./types";

export const technologyAi: ServicePageContent = {
  slug: "technology-ai",
  meta: {
    title: "Technology & AI",
    description:
      "Websites, platforms, applications and AI-powered tools engineered around how people work — with ongoing support, maintenance and improvement after launch.",
  },
  opening: {
    eyebrow: "01 · Technology & AI",
    headline: ["Intelligence you can"],
    emphasis: "actually use.",
    standfirst:
      "Websites, platforms, applications and AI tools built around the way your people really work — and looked after long after launch.",
  },
  narrative: {
    lead:
      "Most software isn’t short of features. It’s short of fit — the moment where a tool stops asking people to work around it and quietly starts working for them.",
    body: [
      "We start with the work itself: who does it, what slows them down, and which decisions deserve help. Only then do we choose the technology — sometimes a fast website, sometimes a full application, sometimes an AI feature that earns its place by saving real time.",
      "AI is treated like any other material: useful where it makes something clearer, faster or more reliable, and left out where it would only make a demo look impressive.",
    ],
  },
  audiences: [
    { audience: "startups", note: "A first product or platform, built to launch well and grow without a rewrite." },
    { audience: "smb", note: "Websites, internal tools and automation that remove everyday friction." },
    { audience: "enterprise", note: "AI features, integrations and applications that fit existing systems and teams." },
    { audience: "creators", note: "Platforms, memberships and digital products that you own and control." },
  ],
  capabilities: [
    { title: "Websites & platforms", body: "Fast, accessible, content-managed websites and web platforms that your team can update without calling a developer." },
    { title: "Web & mobile applications", body: "Customer-facing and internal applications, planned around real workflows and built to be maintained." },
    { title: "AI features & assistants", body: "Language models, search over your own content and assistants that help with specific, well-defined tasks." },
    { title: "Automation & internal tools", body: "Dashboards, back-office tools and automated workflows that take repetitive work off people’s desks." },
    { title: "Integrations & data", body: "Connecting the systems you already rely on — CRMs, payments, analytics and third-party APIs — so information flows." },
    { title: "Support, maintenance & improvement", body: "Bug fixes, performance work, feature enhancements and technical support after delivery, as an ongoing development partnership." },
  ],
  deliverables: [
    { group: "Plan", items: ["Technical discovery", "Architecture & stack recommendation", "Scope & delivery plan", "AI opportunity assessment"] },
    { group: "Build", items: ["Production website or application", "AI prototypes & features", "Integrations & data flows", "Admin & internal tools"] },
    { group: "Look after", items: ["Documentation & handover", "Website & application maintenance", "Bug fixes & performance improvements", "Feature enhancements & technical support"] },
  ],
  problems: [
    { problem: "Your team works around its software.", response: "We map the real workflow first, then design tools that fit it — not the other way round." },
    { problem: "AI pilots never make it to production.", response: "We pick narrow, valuable use cases and build them properly: tested, measured and supportable." },
    { problem: "The website can’t keep up with the business.", response: "A modern, manageable platform your team can update — with performance and accessibility built in." },
    { problem: "Systems don’t talk to each other.", response: "Integrations that move data between the tools you already use, so nobody re-types anything twice." },
  ],
  approach: [
    { title: "Discover", body: "Workflows, users, existing systems and constraints — what the technology must actually do." },
    { title: "Define", body: "Architecture, scope and priorities, including where AI genuinely helps and where it doesn’t." },
    { title: "Design", body: "Interfaces and data flows designed together, so what looks right also works right." },
    { title: "Build", body: "Iterative development with regular reviews, testing and quality checks along the way." },
    { title: "Launch", body: "Careful release, monitoring and handover — documentation your team can actually use." },
    { title: "Grow", body: "Maintenance, improvements and new features as an ongoing partnership, scoped to the engagement." },
  ],
  delivery:
    "Support and maintenance after delivery are available on every build. The scope — what’s covered, how quickly, and for how long — is agreed for each engagement.",
  signature: {
    eyebrow: "Anatomy of a product",
    headline: ["Five layers.", "One thing that"],
    emphasis: "works.",
    intro: "Every website, app or AI tool is built from the same layers. We design them together, so nothing gets bolted on later.",
    items: [
      { title: "Interface", body: "Everything people see and touch — designed to be clear, fast and accessible." },
      { title: "Logic", body: "The rules, workflows and permissions that make the product behave correctly." },
      { title: "Data", body: "What the product knows, where it lives, and how it moves between your systems." },
      { title: "Intelligence", body: "AI features, used where they make a task genuinely faster or clearer." },
      { title: "Infrastructure", body: "Hosting, security, performance and monitoring — the part nobody notices when it’s done well." },
    ],
  },
  related: ["product-design", "business-launch", "marketing-growth"],
  faqs: [
    {
      q: "Do you support what you build after launch?",
      a: "Yes. We offer ongoing technical support, maintenance and improvements — website and application maintenance, bug fixes, performance work, feature enhancements and longer-term development partnerships. The scope is agreed for each engagement.",
      confirmed: true,
    },
    {
      q: "Can you take over an existing website or application?",
      a: "We’d need to review it first. Once we understand the codebase and its condition, we can recommend whether to maintain, improve or rebuild — and agree the scope from there.",
      confirmed: false,
    },
    companyFaqs.single,
    companyFaqs.pricing,
    companyFaqs.timelines,
    companyFaqs.ip,
  ],
  enquiry: {
    headline: ["Got a workflow that", "deserves better"],
    emphasis: "software?",
    body: "Tell us what the work is and where it gets stuck. We’ll tell you what technology — if any — would genuinely help.",
  },
};
