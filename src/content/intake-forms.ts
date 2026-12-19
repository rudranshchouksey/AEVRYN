import "server-only";
import { isApproved } from "./approvals";
import { divisions } from "./navigation";

/**
 * Careers and Partners forms, as data. One component renders them
 * (src/components/intake/intake-form.tsx) and one validator checks them in
 * the browser and again on the server (src/lib/intake.ts).
 * SERVER ONLY, so unapproved wording never reaches a public script: the form
 * receives its own content as a prop.
 * Links are requested instead of uploads, so no files are ever stored.
 */
export type IntakeKind = "careers" | "partners";
export type IntakeField = {
  key: string;
  label: string;
  hint?: string;
  type: "choice" | "text" | "email" | "url" | "textarea";
  required: boolean;
  max: number;
  min?: number;
  options?: readonly { value: string; label: string }[];
  autoComplete?: string;
  /** Shown when a required field is empty. */
  empty: string;
};
export type IntakeFormContent = {
  name: string;
  /** Heading of the copied text. */
  noun: string;
  previewNotice: string;
  privacyLine: string;
  fields: readonly IntakeField[];
  buttons: { review: string; preview: string; send: string; copy: string; edit: string };
  result: { previewTitle: string; previewBody: string; sentTitle: string; sentBody: string; failedTitle: string; failedBody: string; limitedBody: string };
};

const privacyLine = (what: string) =>
  isApproved("privacy") ? `How ${what} details are handled is described in our privacy notice.` : `How ${what} details will be handled is described in our privacy notice, which is awaiting approved legal content.`;

const name: IntakeField = { key: "name", label: "Your name", type: "text", required: true, max: 120, autoComplete: "name", empty: "Enter your name" };
const email: IntakeField = { key: "email", label: "Email address", type: "email", required: true, max: 254, autoComplete: "email", empty: "Enter your email address" };
const country: IntakeField = { key: "country", label: "Country or region", type: "text", required: true, max: 120, autoComplete: "country-name", empty: "Enter your country or region" };

const result = (noun: string, plural: string) => ({
  previewTitle: "Nothing has been sent.",
  previewBody: `Online ${plural} aren’t connected yet, so your details haven’t left this page. Copy your ${noun} below to keep it — everything you wrote is included.`,
  sentTitle: `Your ${noun} has been sent.`,
  sentBody: "We’ll read it against the work we have and the disciplines it needs.",
  failedTitle: `Your ${noun} wasn’t sent.`,
  failedBody: `Something went wrong on our side. Copy your ${noun} below so nothing is lost, and try again later.`,
  limitedBody: `Several forms have been sent from your connection in a short time. Copy your ${noun} below so nothing is lost, and try again in about ten minutes.`,
});

export const intakeForms: Record<IntakeKind, IntakeFormContent> = {
  careers: {
    name: "Careers application",
    noun: "application",
    previewNotice: "Online applications aren’t connected yet — nothing will be sent.",
    privacyLine: privacyLine("application"),
    fields: [
      {
        key: "discipline",
        label: "Which discipline is closest to your work?",
        type: "choice",
        required: true,
        max: 64,
        options: [...divisions.map((d) => ({ value: d.slug, label: d.name })), { value: "other", label: "Something else" }],
        empty: "Choose the discipline closest to your work",
      },
      { key: "note", label: "Tell us about your work", hint: "What do you do, and what kind of work would you like to do more of? A few sentences is plenty.", type: "textarea", required: true, min: 30, max: 2000, empty: "Tell us about your work" },
      { key: "link", label: "Link to your CV or portfolio", hint: "A full web address, starting with https://. Check that anyone with the link can open it.", type: "url", required: true, max: 500, autoComplete: "url", empty: "Enter a link to your CV or portfolio" },
      name,
      email,
      country,
    ],
    buttons: { review: "Review my application", preview: "Prepare my application", send: "Send application", copy: "Copy my application", edit: "Edit my application" },
    result: result("application", "applications"),
  },
  partners: {
    name: "Partner enquiry",
    noun: "partner enquiry",
    previewNotice: "Online enquiries aren’t connected yet — nothing will be sent.",
    privacyLine: privacyLine("enquiry"),
    fields: [
      {
        key: "specialism",
        label: "What is your specialism?",
        type: "choice",
        required: true,
        max: 64,
        options: [
          { value: "film", label: "Film crews & production" },
          { value: "audio", label: "Audio & podcast production" },
          { value: "studio", label: "Studios" },
          { value: "legal", label: "Legal" },
          { value: "finance", label: "Company incorporation, tax & finance" },
          { value: "other", label: "Something else" },
        ],
        empty: "Choose your specialism",
      },
      { key: "note", label: "How would you like to collaborate?", hint: "Tell us what you do and the kind of projects it suits. A few sentences is plenty.", type: "textarea", required: true, min: 30, max: 2000, empty: "Tell us how you’d like to collaborate" },
      { key: "link", label: "Link to your work", hint: "A full web address, starting with https://.", type: "url", required: false, max: 500, autoComplete: "url", empty: "" },
      name,
      { key: "company", label: "Company or studio", type: "text", required: false, max: 160, autoComplete: "organization", empty: "" },
      email,
      country,
    ],
    buttons: { review: "Review my enquiry", preview: "Prepare my enquiry", send: "Send enquiry", copy: "Copy my enquiry", edit: "Edit my enquiry" },
    result: result("partner enquiry", "enquiries"),
  },
};
