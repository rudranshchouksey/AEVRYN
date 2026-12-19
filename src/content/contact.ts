import { isApproved } from "./approvals";
import { divisions } from "./navigation";

/**
 * /contact content. Stage 5 decisions:
 *  - Preview mode: no backend. Exact notice below; never a fake success.
 *  - No email, phone, address or social profiles.
 *  - Project type = the eight divisions + "Something else / Not sure".
 *  - No budget field. Timing and company optional. Country/region required.
 */
export const contact = {
  meta: {
    title: "Contact",
    description: "Start a project with AEVRYN — tell us about the idea and the disciplines it may need.",
  },
  opening: {
    eyebrow: "Start a project",
    headline: ["Have an idea that", "deserves to be"],
    emphasis: "seen?",
    standfirst: "Tell us about it. A few short steps — it only takes a few minutes, and you can review everything before you finish.",
  },
  /** Exact, approved wording — characters as supplied (straight apostrophes). */
  previewNotice: "Online enquiries aren't connected yet — nothing will be sent.",
  /** Exact, approved wording — characters as supplied (straight apostrophes). */
  whatHappensNext:
    "We'll review the details of your enquiry to understand your goals, the scope of your project and the disciplines it may need. From there, we'll work out the right way to move forward.",
  steps: ["Project", "Disciplines", "The idea", "Your details", "Review"] as const,
  projectTypes: [
    ...divisions.map((d) => ({ value: d.slug, label: d.name })),
    { value: "not-sure", label: "Something else / Not sure" },
  ],
  fields: {
    projectType: { label: "What would you like help with?", hint: "Choose the closest fit — you can add more disciplines next." },
    divisions: { label: "Which disciplines might it need?", hint: "Choose any that apply. Not sure? Leave it — we’ll help you work it out." },
    description: { label: "Tell us about the idea", hint: "What are you trying to achieve, and for whom? A few sentences is plenty.", min: 30, max: 4000 },
    timing: { label: "Any timing in mind?", hint: "Optional — for example a launch date or season." },
    name: { label: "Your name" },
    email: { label: "Email address" },
    company: { label: "Company or brand", hint: "Optional" },
    country: { label: "Country or region" },
  },
  /** Shown under preselections carried in from a service page or the Approach builder. */
  preselected: "Pre-selected from the page you came from — change anything you like.",
  privacyLine: isApproved("privacy")
    ? "How enquiry details are handled is described in our privacy notice."
    : "How enquiry details will be handled is described in our privacy notice, which is awaiting approved legal content.",
  buttons: {
    next: "Continue",
    back: "Back",
    toReview: "Save and return to review",
    preview: "Prepare my enquiry",
    send: "Send enquiry",
    sending: "Sending…",
    edit: "Edit my enquiry",
    change: "Change",
  },
  errors: {
    summary: "There’s a problem",
    projectType: "Choose what you’d like help with",
    description: "Tell us about the idea",
    descriptionShort: "Tell us a little more — at least 30 characters",
    descriptionLong: "Keep the description under 4,000 characters",
    timing: "Keep timing under 200 characters",
    name: "Enter your name",
    email: "Enter your email address",
    emailFormat: "Enter an email address in the correct format, like name@example.com",
    company: "Keep the company or brand under 160 characters",
    country: "Enter your country or region",
    tooLong: "This is too long",
  },
  /** Used only once enquiries are connected (ENQUIRY_ENABLED + webhook). */
  liveResult: {
    sent: "Your enquiry has been sent.",
    failed: "Your enquiry wasn’t sent.",
    failedBody: "Something went wrong on our side. Copy your enquiry below so nothing is lost, and try again later.",
    limitedBody: "Several enquiries have been sent from your connection in a short time. Copy your enquiry below so nothing is lost, and try again in about ten minutes.",
  },
  previewResult: {
    title: "Nothing has been sent.",
    body: "Online enquiries aren’t connected yet, so your details haven’t left this page. Copy your enquiry below to keep it — everything you wrote is included.",
    copy: "Copy my enquiry",
    copied: "Copied to your clipboard.",
    copyFailed: "Couldn’t copy automatically — select the text below and copy it manually.",
  },
} as const;
