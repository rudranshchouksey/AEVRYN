import "server-only";
import { z } from "zod";
import { check, email, type FieldErrors, hasContact, keys, line, orNull, paragraphs, type Parsed, phone, readClientForm, readContactForm, website } from "./client-input";
import { STAGES } from "@/lib/studio/clients";
import { AVAILABILITIES, CREATOR_SORTS, CREATOR_STATUSES, type CreatorCriteria, emptyCreatorCriteria, emptyPartnerCriteria, PARTNER_SORTS, type PartnerCriteria, PEOPLE_LIMITS as LIMITS } from "@/lib/studio/people";
import { anyOf, archived, day, fromForm, page, search } from "./work-input";

/** Checks everything the browser sends about team profiles, partners, creators and collaborations. */

const short = line(LIMITS.short).transform(orNull);
const long = (max: number) => paragraphs(max).transform(orNull);

const teamProfile = z.object({ department: short, jobTitle: short, responsibilities: long(LIMITS.text), phone, joinedOn: day, about: long(LIMITS.text), notes: long(LIMITS.notes) });
export type TeamProfileInput = z.output<typeof teamProfile>;
export const readTeamProfileForm = (form: FormData) => check(teamProfile, form);

const partnerProfile = z.object({ category: short, location: short, services: long(LIMITS.text), startedOn: day });
export type PartnerProfileInput = z.output<typeof partnerProfile>;

/** A partner is a client record plus a profile, and optionally a main contact when it's new. */
export function readPartnerForm(form: FormData) {
  // Never the browser's choice here.
  if (form instanceof FormData) form.set("relationship", "PARTNER");
  const client = readClientForm(form);
  const profile = check(partnerProfile, form);
  const contact = hasContact(form, "contact.") ? readContactForm(form, "contact.") : null;
  if (client.ok && profile.ok && contact?.ok !== false) return { ok: true, data: { client: client.data, profile: profile.data, contact: contact?.data ?? null } } as const;
  const errors: FieldErrors = { ...(client.ok ? {} : client.errors), ...(profile.ok ? {} : profile.errors), ...(contact?.ok === false ? contact.errors : {}) };
  return { ok: false, errors } as const;
}

/** One web address on each line. They become links, so each is checked like a client's website. */
const links = paragraphs(LIMITS.linkText).transform((value, context) => {
  const lines = value.split("\n").filter((text) => text.trim());
  const checked = lines.map((text) => website.safeParse(text));
  const bad = checked.findIndex(({ success }) => !success);
  if (lines.length <= LIMITS.links && bad < 0) return [...new Set(checked.flatMap(({ data }) => data ?? []))];
  context.addIssue({ code: "custom", message: bad < 0 ? `Use ${LIMITS.links} links or fewer.` : `Link ${bad + 1} isn't a web address, like example.com/name.` });
  return z.NEVER;
});

const creator = z.object({
  name: line(LIMITS.name).min(1, "Enter a name."),
  specialty: line(LIMITS.short).min(1, "Enter what they do, such as photographer."),
  status: z.enum(keys(CREATOR_STATUSES), "Choose a status."),
  availability: z.union([z.literal("").transform(() => null), z.enum(keys(AVAILABILITIES))], "Choose from the list."),
  email,
  phone,
  country: short,
  links,
  skills: long(LIMITS.text),
  notes: long(LIMITS.notes),
});
export type CreatorInput = z.output<typeof creator>;
export const readCreatorForm = (form: FormData): Parsed<CreatorInput> => check(creator, form);

const collaboration = z.object({ collaboratorId: z.uuid("Choose from the list."), capacity: line(LIMITS.capacity).min(1, "Enter what they do on this project.") });
export const readCollaborationForm = (form: FormData) => check(collaboration, form);
export const collaboratorKind = z.enum(["partner", "creator"]);
export const collaborationStep = z.enum(["end", "resume", "remove"]);

const partnerCriteria = z.object({ search, status: anyOf(STAGES), archived, sort: z.enum(keys(PARTNER_SORTS)).catch("name"), page });
const creatorCriteria = z.object({ search, status: anyOf(CREATOR_STATUSES), availability: anyOf(AVAILABILITIES), archived, sort: z.enum(keys(CREATOR_SORTS)).catch("name"), page });
export const readPartnerCriteria = (values: Record<string, unknown>): PartnerCriteria => partnerCriteria.parse(values);
export const readCreatorCriteria = (values: Record<string, unknown>): CreatorCriteria => creatorCriteria.parse(values);
export const readPartnerCriteriaForm = (form: FormData) => readPartnerCriteria(fromForm(form, emptyPartnerCriteria));
export const readCreatorCriteriaForm = (form: FormData) => readCreatorCriteria(fromForm(form, emptyCreatorCriteria));
