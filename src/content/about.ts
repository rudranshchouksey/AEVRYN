import { brand, taglineParts } from "./brand";
import { founders } from "./home";
import { deliveryLine } from "./services-pages/shared";

/**
 * /about content. Rules (Stage 5 decisions): no founding year, no meaning of
 * the name, no physical location, no biographies or credentials. Everything
 * here restates confirmed facts or describes how AEVRYN thinks and works.
 */

export const about = {
  meta: {
    title: "About",
    description: `${brand.name} is ${brand.descriptor.charAt(0).toLowerCase()}${brand.descriptor.slice(1)} Founded by Divyani and Rudransh — design, technology and talent in one conversation.`,
  },
  opening: {
    eyebrow: "About AEVRYN",
    /** The two founding disciplines, which converge into the tagline on scroll. */
    columns: ["Design", "Technology & Talent"] as const,
    headline: taglineParts,
    standfirst: `${brand.descriptor} Two founders, eight divisions, and one shared standard for everything we make.`,
  },
  story: {
    label: "Why AEVRYN exists",
    lead:
      "Good ideas rarely fail for want of talent. They fail when the people shaping them work apart — when design, technology, brand and the people who carry them never sit at the same table.",
    body: [
      "AEVRYN was built to be that table. Design leads on how the work looks, feels and behaves; technology makes it work and keeps it working; talent and partnerships bring the right people to it. Each discipline is strong on its own — the difference is that here they start together.",
      `We’re independent, and we work with clients in India and internationally. ${deliveryLine}`,
    ],
  },
  lenses: {
    eyebrow: "Two lenses",
    headline: ["One question,", "seen"],
    emphasis: "twice.",
    intro: "How each founding discipline approaches the same brief — and why the work is better when both are in the room.",
    items: [
      {
        question: "Launching a new product",
        design: "What should it feel like the first time someone uses it? Which moment has to be unforgettable, and which details will people only notice if they’re wrong?",
        technology: "What has to be true for it to work on day one and keep working on day one hundred? Who are the right people and partners to build it with?",
      },
      {
        question: "Refreshing a brand",
        design: "What do people already recognise and trust? What needs to change so the brand finally looks like the business behind it?",
        technology: "Where does the brand actually live — the website, the product, the platforms — and which voices will carry it to the people who matter?",
      },
      {
        question: "Reaching a new audience",
        design: "What will make this audience stop, look and feel spoken to, rather than advertised at?",
        technology: "Which channels, tools and creators genuinely reach them — and how will we know it’s working?",
      },
    ],
  },
  principles: {
    eyebrow: "What we hold to",
    headline: ["Five words we", "try to"],
    emphasis: "earn.",
    /** From the approved brand board. */
    items: [
      { title: "Distinctive", body: "Work that could only belong to the people it was made for." },
      { title: "Editorial", body: "Considered, crafted and clear — every word and image chosen on purpose." },
      { title: "Warm & Human", body: "Made for people, by people, in a voice that sounds like one." },
      { title: "Creative + Technical", body: "Imagination and engineering in the same room, from the first sketch." },
      // Exact approved wording (Stage 5c).
      { title: "Independent", body: "Independent by nature. We recommend what's right for the work, not simply what's more." },
    ],
  },
  founders: {
    eyebrow: founders.eyebrow,
    headline: founders.headline,
    intro: founders.intro,
    people: founders.people,
    together:
      "Neither discipline leads the other. Design keeps the work human and memorable; technology and talent make it real, reliable and seen. Most of AEVRYN’s work happens in the space between them.",
  },
  delivery: {
    eyebrow: "How we deliver",
    headline: ["Our team, and the", "right"],
    emphasis: "specialists.",
    body: [
      deliveryLine,
      "Some work is delivered entirely by AEVRYN. Some calls for specialist partners — a recording studio, a film crew, a legal specialist. Either way, we coordinate it, hold it to the same standard and tell you who does what.",
    ],
  },
  enquiry: {
    headline: ["Two founders.", "One"],
    emphasis: "conversation.",
    body: "Tell us about the idea. We’ll bring the disciplines it needs.",
  },
} as const;
