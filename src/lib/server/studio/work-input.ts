import "server-only";
import { z } from "zod";
import { DUE_FILTERS, emptyProjectCriteria, emptyTaskCriteria, LIMITS, PRIORITIES, PROJECT_SORTS, PROJECT_STATUSES, type ProjectCriteria, TASK_SORTS, TASK_STATUSES, TASK_VIEWS, type TaskCriteria } from "@/lib/studio/projects";
import { check, type FieldErrors, keys, line, orNull, paragraphs, type Parsed, text } from "./client-input";

/** Checks everything the browser sends about projects and tasks. Messages are safe to show, and never repeat what was typed. */

/** A calendar date, kept as text so that no time zone can move it. */
export const day = z.string().transform((value, context) => {
  if (!value) return null;
  const real = /^20\d{2}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
  if (real) return value;
  context.addIssue({ code: "custom", message: "Enter a real date between 2000 and 2099." });
  return z.NEVER;
});

export const optionalId = z.union([z.literal("").transform(() => null), z.uuid()], "Choose from the list.");

const projectSchema = z.object({
  name: line(LIMITS.name).min(1, "Enter a name."),
  description: paragraphs(LIMITS.description).transform(orNull),
  clientId: optionalId,
  ownerId: z.uuid("Choose an owner."),
  status: z.enum(keys(PROJECT_STATUSES), "Choose a status."),
  priority: z.enum(keys(PRIORITIES), "Choose a priority."),
  startDate: day,
  targetDate: day,
});

const taskSchema = z.object({
  title: line(LIMITS.title).min(1, "Enter a title."),
  description: paragraphs(LIMITS.description).transform(orNull),
  status: z.enum(keys(TASK_STATUSES), "Choose a status."),
  priority: z.enum(keys(PRIORITIES), "Choose a priority."),
  assigneeId: optionalId,
  startDate: day,
  dueDate: day,
});

export type ProjectInput = z.output<typeof projectSchema> & { memberIds: string[] };
export type TaskInput = z.output<typeof taskSchema>;

export const failed = (errors: FieldErrors) => ({ ok: false, errors }) as const;
/** Both are YYYY-MM-DD, so they compare as text. */
export const outOfOrder = (start: string | null, end: string | null) => start !== null && end !== null && start > end;

export function readProjectForm(form: FormData): Parsed<ProjectInput> {
  const input = check(projectSchema, form);
  const members = z.array(z.uuid()).max(LIMITS.members).safeParse(form instanceof FormData ? form.getAll("members") : []);
  if (!input.ok) return input;
  if (!members.success) return failed({ members: `Choose up to ${LIMITS.members} people from the list.` });
  if (outOfOrder(input.data.startDate, input.data.targetDate)) return failed({ targetDate: "The target date can't be before the start date." });
  // The owner is always part of the project, so isn't also a member.
  return { ok: true, data: { ...input.data, memberIds: [...new Set(members.data)].filter((id) => id !== input.data.ownerId) } };
}

export function readTaskForm(form: FormData): Parsed<TaskInput> {
  const input = check(taskSchema, form);
  return input.ok && outOfOrder(input.data.startDate, input.data.dueDate) ? failed({ dueDate: "The due date can't be before the start date." }) : input;
}

export const taskStatusSchema = z.enum(keys(TASK_STATUSES));

export const search = line(LIMITS.search).catch("");
export const anyOf = <K extends string>(labels: Record<K, string>) => z.enum(keys(labels)).or(z.literal("")).catch("");
export const idOrEmpty = z.uuid().or(z.literal("")).catch("");
export const archived = z.literal("yes").transform(() => true).catch(false);
export const page = z.coerce.number().int().min(1).max(100_000).catch(1);

const projectCriteria = z.object({ search, status: anyOf(PROJECT_STATUSES), priority: anyOf(PRIORITIES), client: idOrEmpty, owner: idOrEmpty, archived, sort: z.enum(keys(PROJECT_SORTS)).catch("updated"), page });
const taskCriteria = z.object({
  search,
  project: idOrEmpty,
  status: z.enum(keys(TASK_VIEWS)).catch("open"),
  priority: anyOf(PRIORITIES),
  assignee: z.uuid().or(z.literal("none")).or(z.literal("")).catch(""),
  due: anyOf(DUE_FILTERS),
  archived,
  sort: z.enum(keys(TASK_SORTS)).catch("due"),
  page,
});

/** What to list. Anything invalid falls back to its default, so an old or edited address still works. */
export const readProjectCriteria = (values: Record<string, unknown>): ProjectCriteria => projectCriteria.parse(values);
export const readTaskCriteria = (values: Record<string, unknown>): TaskCriteria => taskCriteria.parse(values);

export const fromForm = (form: FormData, fields: object) => Object.fromEntries(Object.keys(fields).map((name) => [name, text(form, name)]));
export const readProjectCriteriaForm = (form: FormData) => readProjectCriteria(fromForm(form, emptyProjectCriteria));
export const readTaskCriteriaForm = (form: FormData) => readTaskCriteria(fromForm(form, emptyTaskCriteria));
export const readSearch = (form: FormData) => search.parse(text(form, "search"));

/** For records that may not exist yet: 0 means there is none. */
export const versionOrZero = z.coerce.number().int().min(0).max(2_147_483_647);
/** An empty value would count as 0, so it is refused first. */
export const readVersionOrZero = (form: FormData) => (text(form, "version") ? versionOrZero.safeParse(text(form, "version")).data : undefined);
