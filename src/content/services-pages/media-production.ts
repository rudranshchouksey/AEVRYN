import { companyFaqs } from "./shared";
import type { ServicePageContent } from "./types";

export const mediaProduction: ServicePageContent = {
  slug: "media-production",
  meta: {
    title: "Media & Content Production",
    description:
      "Photography, film, motion, audio, podcasts and social content — from concept and script to final edit, with specialist production partners where the work needs them.",
  },
  opening: {
    eyebrow: "06 · Media & Content Production",
    headline: ["Every frame should", "earn its"],
    emphasis: "place.",
    standfirst:
      "Photography, film, motion, audio and social content — conceived, directed and finished for the places your audience actually watches and listens.",
  },
  narrative: {
    lead:
      "Content is everywhere, and most of it is forgotten by the next swipe. What lasts is work with a point of view — made with care for the moment someone will meet it.",
    body: [
      "We begin with the story and where it will be seen, then plan the production around it: scripts, shot lists and formats decided before a camera is switched on, so every hour of shooting serves every place the content needs to live.",
      "AEVRYN leads the creative direction and coordinates production end to end. Specialist partners join for recording, filming crews, studios and technical execution where the work calls for them — held to the same standard.",
    ],
  },
  audiences: [
    { audience: "smb", note: "Photography and video that make a business look as good as it is." },
    { audience: "enterprise", note: "Campaign, product and brand films produced alongside your in-house teams." },
    { audience: "creators", note: "Consistent, well-produced content series for your channels." },
    { audience: "individuals", note: "Podcasts, portraits and content for personal brands." },
  ],
  capabilities: [
    { title: "Concept & scripting", body: "Treatments, scripts and storyboards that fix the story before production begins." },
    { title: "Photography", body: "Brand, product, portrait and campaign photography, art-directed to the brief." },
    { title: "Film & video", body: "Brand films, product videos, interviews and short-form content." },
    { title: "Motion & animation", body: "Motion graphics, animated explainers and titles that bring ideas to life." },
    { title: "Audio & podcasts", body: "Podcast and audio production through specialist partners, with AEVRYN shaping the format and direction." },
    { title: "Post-production & social series", body: "Editing, colour, sound and versions for every platform — including ongoing content series." },
  ],
  deliverables: [
    { group: "Pre-production", items: ["Treatments & scripts", "Storyboards & shot lists", "Production plan & schedule"] },
    { group: "Production", items: ["Photography sessions", "Film & video shoots", "Audio & podcast recording (via partners)"] },
    { group: "Post & delivery", items: ["Edited films in every aspect ratio", "Retouched photo library", "Motion assets & captions", "Social content series"] },
  ],
  problems: [
    { problem: "Your content looks like everyone else’s.", response: "A point of view and art direction that make the work recognisably yours." },
    { problem: "One shoot, but nothing fits the formats you need.", response: "Productions planned for every platform up front — vertical, square and wide." },
    { problem: "The quality varies from post to post.", response: "One creative direction and production standard across everything." },
    { problem: "You’re posting without a plan.", response: "Content series designed around your audience, not just the calendar." },
  ],
  approach: [
    { title: "Discover", body: "The story, the audience and the platforms the content will live on." },
    { title: "Define", body: "Formats, deliverables and a production plan agreed up front." },
    { title: "Design", body: "Scripts, storyboards and creative direction signed off before the shoot." },
    { title: "Build", body: "Production — with our team and specialist partners — followed by post-production." },
    { title: "Launch", body: "Final edits delivered in every format, ready to publish." },
    { title: "Grow", body: "Ongoing series and new productions that build on what’s working." },
  ],
  signature: {
    eyebrow: "From script to screen",
    headline: ["Four stages,", "one"],
    emphasis: "reel.",
    intro: "How a production moves from idea to published content — and who leads each part.",
    items: [
      { title: "Pre-production", body: "Story, script, storyboard, casting, locations and schedule.", meta: "AEVRYN leads" },
      { title: "Production", body: "The shoot or recording — with crews, studios and specialists where needed.", meta: "AEVRYN + partners" },
      { title: "Post-production", body: "Edit, colour, sound, motion and captions.", meta: "AEVRYN + partners" },
      { title: "Distribution", body: "Versions for every platform, scheduled and ready to publish.", meta: "AEVRYN leads" },
    ],
  },
  delivery:
    "AEVRYN provides the creative direction and coordinates production end to end. Specialist partners handle recording, crews, studios and technical execution where the work requires it.",
  related: ["creative-advertising", "talent-partnerships", "marketing-growth"],
  faqs: [
    {
      q: "Do you produce podcasts?",
      a: "Yes, through specialist production partners. AEVRYN shapes the format, direction and production plan; recording and technical execution are handled by partners we coordinate.",
      confirmed: true,
    },
    companyFaqs.partners,
    companyFaqs.single,
    companyFaqs.pricing,
    companyFaqs.ip,
  ],
  enquiry: {
    headline: ["Have a story that", "deserves a"],
    emphasis: "screen?",
    body: "Tell us what you want people to see, hear or feel. We’ll plan the production around it.",
  },
};
