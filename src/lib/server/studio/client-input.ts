import "server-only";
import { z } from "zod";
import { type ClientCriteria, emptyCriteria, KINDS, LIMITS, RELATIONSHIPS, SORTS, STAGES } from "@/lib/studio/clients";
import { emailSchema } from "./credentials";

/** Checks everything the browser sends about clients, contacts and notes. Messages are safe to show, and never repeat what was typed. */

export const keys = <K extends string>(labels: Record<K, string>) => Object.keys(labels) as [K, ...K[]];

/** One line of text, without control characters. */
export const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max} characters or fewer.`)
    .regex(/^\P{Cc}*$/u, "Use plain text on one line.");

export const paragraphs = (max: number) =>
  z
    .string()
    .transform((value) => value.replace(/\r\n?/g, "\n").trim())
    .pipe(
      z
        .string()
        .max(max, `Use ${max} characters or fewer.`)
        .regex(/^(?:\P{Cc}|[\n\t])*$/u, "Use plain text."),
    );

export const orNull = (value: string) => value || null;

export const website = line(LIMITS.website).transform((value, context) => {
  if (!value) return null;
  const address = /^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`;
  const url = URL.canParse(address) ? new URL(address) : null;
  // It becomes a link, so only ordinary web addresses are allowed.
  if (!url || !/^https?:$/.test(url.protocol) || !url.hostname.includes(".") || url.username || url.password || url.href.length > LIMITS.website) {
    context.addIssue({ code: "custom", message: "Enter a web address, like example.com." });
    return z.NEVER;
  }
  return url.href;
});

export const email = z.string().transform((value, context) => {
  if (!value.trim()) return null;
  const parsed = emailSchema.safeParse(value);
  if (parsed.success) return parsed.data;
  context.addIssue({ code: "custom", message: "Enter an email address, like name@example.com." });
  return z.NEVER;
});

export const phone = line(LIMITS.phone)
  .refine((value) => !value || (/^[\d\s+().\-/#x]+$/i.test(value) && (value.match(/\d/g)?.length ?? 0) >= 3), "Enter a phone number, like +353 1 234 5678.")
  .transform(orNull);

const clientSchema = z.object({
  name: line(LIMITS.name).min(1, "Enter a name."),
  kind: z.enum(keys(KINDS), "Choose a type."),
  relationship: z.enum(keys(RELATIONSHIPS), "Choose a relationship."),
  stage: z.enum(keys(STAGES), "Choose a stage."),
  website,
  country: line(LIMITS.country).transform(orNull),
  summary: paragraphs(LIMITS.summary).transform(orNull),
  ownerId: z.union([z.literal("").transform(() => null), z.uuid()], "Choose someone from the list."),
});

const contactSchema = z.object({
  name: line(LIMITS.contactName).min(1, "Enter their name."),
  jobTitle: line(LIMITS.jobTitle).transform(orNull),
  email,
  phone,
});

export type ClientInput = z.output<typeof clientSchema>;
export type ContactInput = z.output<typeof contactSchema>;

export type FieldErrors = Record<string, string>;
export type Parsed<T> = { ok: true; data: T } | { ok: false; errors: FieldErrors };

/** Text only: a file, or a missing field, counts as empty. */
export function text(form: FormData, name: string): string {
  const value = form instanceof FormData ? form.get(name) : null;
  return typeof value === "string" ? value : "";
}

export function check<S extends z.ZodObject>(schema: S, form: FormData, prefix = ""): Parsed<z.output<S>> {
  const result = schema.safeParse(Object.fromEntries(Object.keys(schema.shape).map((name) => [name, text(form, prefix + name)])));
  if (result.success) return { ok: true, data: result.data };
  const errors: FieldErrors = {};
  // The first problem with each field is enough.
  for (const issue of result.error.issues) errors[prefix + String(issue.path[0])] ??= issue.message;
  return { ok: false, errors };
}

export const readClientForm = (form: FormData) => check(clientSchema, form);

/** With a prefix, for the optional main contact on the new-client form. */
export const readContactForm = (form: FormData, prefix = "") => check(contactSchema, form, prefix);
export const hasContact = (form: FormData, prefix: string) => Object.keys(contactSchema.shape).some((name) => text(form, prefix + name).trim() !== "");

export const readNoteForm = (form: FormData) => check(z.object({ body: paragraphs(LIMITS.note).pipe(z.string().min(1, "Write a note first.")) }), form);

/** Ids and version numbers, whether from a hidden field or a plain argument. */
export const idSchema = z.uuid();
export const versionSchema = z.coerce.number().int().min(1).max(2_147_483_647);
export const readId = (form: FormData, name: string) => idSchema.safeParse(text(form, name)).data;
export const readVersion = (form: FormData) => versionSchema.safeParse(text(form, "version")).data;

const criteriaSchema = z.object({
  search: line(LIMITS.search).catch(""),
  relationship: z.enum(keys(RELATIONSHIPS)).or(z.literal("")).catch(""),
  stage: z.enum(keys(STAGES)).or(z.literal("")).catch(""),
  owner: z.uuid().or(z.literal("none")).or(z.literal("")).catch(""),
  archived: z.literal("yes").transform(() => true).catch(false),
  sort: z.enum(keys(SORTS)).catch("name"),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

/** What to list. Anything invalid falls back to its default, so an old or edited address still works. */
export const readCriteria = (values: Record<string, unknown>): ClientCriteria => criteriaSchema.parse(values);

export const readCriteriaForm = (form: FormData): ClientCriteria => readCriteria(Object.fromEntries(Object.keys(emptyCriteria).map((name) => [name, text(form, name)])));
