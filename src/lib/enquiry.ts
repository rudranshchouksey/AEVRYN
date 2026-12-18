import { contact } from "@/content/contact";
import { divisions } from "@/content/navigation";

/**
 * Enquiry model, validation and formatting — shared by the browser (step
 * validation, preview, copy) and the server function (re-validation before
 * any future send). Pure functions; no I/O.
 */

export type EnquiryInput = {
  projectType: string;
  divisions: string[];
  description: string;
  timing: string;
  name: string;
  email: string;
  company: string;
  country: string;
  /** Honeypot — must stay empty. */
  website: string;
};

export type FieldKey = Exclude<keyof EnquiryInput, "website">;
export type Errors = Partial<Record<FieldKey, string>>;

export const emptyEnquiry: EnquiryInput = { projectType: "", divisions: [], description: "", timing: "", name: "", email: "", company: "", country: "", website: "" };

export const limits = { description: { min: 30, max: 4000 }, timing: 200, name: 120, email: 254, company: 160, country: 120 } as const;

const divisionSlugs = new Set<string>(divisions.map((d) => d.slug));
const projectTypeValues = new Set<string>(contact.projectTypes.map((p) => p.value));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const e = contact.errors;

/** Fields validated on each step (0 Project, 1 Disciplines, 2 The idea, 3 Your details, 4 Review). */
export const stepFields: readonly (readonly FieldKey[])[] = [["projectType"], ["divisions"], ["description", "timing"], ["name", "email", "company", "country"], []];

export function validateField(key: FieldKey, v: EnquiryInput): string | undefined {
  switch (key) {
    case "projectType":
      return projectTypeValues.has(v.projectType) ? undefined : e.projectType;
    case "divisions":
      return v.divisions.every((d) => divisionSlugs.has(d)) ? undefined : e.tooLong;
    case "description": {
      const t = v.description.trim();
      if (!t) return e.description;
      if (t.length < limits.description.min) return e.descriptionShort;
      if (t.length > limits.description.max) return e.descriptionLong;
      return undefined;
    }
    case "timing":
      return v.timing.trim().length > limits.timing ? e.timing : undefined;
    case "name": {
      const t = v.name.trim();
      return !t ? e.name : t.length > limits.name ? e.tooLong : undefined;
    }
    case "email": {
      const t = v.email.trim();
      if (!t) return e.email;
      if (t.length > limits.email || !EMAIL.test(t)) return e.emailFormat;
      return undefined;
    }
    case "company":
      return v.company.trim().length > limits.company ? e.company : undefined;
    case "country": {
      const t = v.country.trim();
      return !t ? e.country : t.length > limits.country ? e.tooLong : undefined;
    }
  }
}

function collect(keys: readonly FieldKey[], v: EnquiryInput): Errors {
  const out: Errors = {};
  for (const k of keys) {
    const msg = validateField(k, v);
    if (msg) out[k] = msg;
  }
  return out;
}

export const validateStep = (step: number, v: EnquiryInput) => collect(stepFields[step] ?? [], v);
export const validateEnquiry = (v: EnquiryInput) => collect(stepFields.flat(), v);

/** First step containing an error (for jumping back from review / server errors). */
export const firstStepWithError = (errs: Errors) => stepFields.findIndex((keys) => keys.some((k) => errs[k]));

/** Coerce untrusted input (e.g. from the network) into a clean, length-capped EnquiryInput. */
export function sanitise(raw: unknown): EnquiryInput {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (k: string, max: number) => (typeof r[k] === "string" ? (r[k] as string).slice(0, max) : "");
  const list = Array.isArray(r.divisions) ? r.divisions.filter((d): d is string => typeof d === "string" && divisionSlugs.has(d)) : [];
  return {
    projectType: str("projectType", 64),
    divisions: [...new Set(list)],
    description: str("description", limits.description.max + 1),
    timing: str("timing", limits.timing + 1),
    name: str("name", limits.name + 1),
    email: str("email", limits.email + 1),
    company: str("company", limits.company + 1),
    country: str("country", limits.country + 1),
    website: str("website", 200),
  };
}

/** Parse ?service= (comma-separated or repeated) into known division slugs only. */
export function parseServiceParam(v: string | string[] | undefined): string[] {
  const raw = (Array.isArray(v) ? v : v ? [v] : []).flatMap((x) => x.split(","));
  return [...new Set(raw.map((x) => x.trim()).filter((x) => divisionSlugs.has(x)))];
}

export const projectTypeLabel = (v: string) => contact.projectTypes.find((p) => p.value === v)?.label ?? "";
export const divisionLabel = (slug: string) => divisions.find((d) => d.slug === slug)?.name ?? slug;

/** Plain-text enquiry for "Copy my enquiry" (and a future webhook payload's summary). */
export function formatEnquiry(v: EnquiryInput, status = "not sent"): string {
  const f = contact.fields;
  const lines = [
    `AEVRYN enquiry (${status})`,
    "",
    `${f.projectType.label}`,
    projectTypeLabel(v.projectType) || "—",
    "",
    `${f.divisions.label}`,
    v.divisions.length ? v.divisions.map(divisionLabel).join(", ") : "—",
    "",
    `${f.description.label}`,
    v.description.trim() || "—",
    "",
    `${f.timing.label}`,
    v.timing.trim() || "—",
    "",
    `${f.name.label}: ${v.name.trim() || "—"}`,
    `${f.email.label}: ${v.email.trim() || "—"}`,
    `${f.company.label}: ${v.company.trim() || "—"}`,
    `${f.country.label}: ${v.country.trim() || "—"}`,
  ];
  return lines.join("\n");
}
