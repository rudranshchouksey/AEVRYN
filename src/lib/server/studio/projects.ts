import "server-only";
import { FIRST_PROJECT_STATUSES, isClosed, PER_PAGE, type Priority, PROJECT_STATUSES, PROJECT_STEPS, type ProjectCriteria, type ProjectStatus, reference, today } from "@/lib/studio/projects";
import { Prisma } from "../../../../generated/prisma/client";
import { ForbiddenError, type StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import type { AuditField } from "./audit";
import { changedFields, StaleRecord } from "./clients";
import { type Db, getDb } from "./db";
import { assertNotArchived, byName, changeWork, containing, fromDay, holding, lockProject, type Person, toDay, visibleSql, visibleWhere } from "./work-access";
import type { ProjectInput } from "./work-input";

/**
 * Projects. Reading needs `projects.view`, which the caller checks, and is
 * limited to what the person can see. Every change goes through `changeWork`.
 * Client names appear only to people who can see clients.
 */

/* ── Reading ─────────────────────────────────────────────────────────── */

// Written as SQL so that one query can count tasks for one page of projects.
// Every value below is sent separately from the query, never pasted into it.
const orders: Record<ProjectCriteria["sort"], Prisma.Sql> = {
  updated: Prisma.sql`p."updatedAt" DESC, p."id"`,
  target: Prisma.sql`p."targetDate" NULLS LAST, p."priority" DESC, p."id"`,
  priority: Prisma.sql`p."priority" DESC, p."targetDate" NULLS LAST, p."id"`,
  name: Prisma.sql`lower(p."name"), p."name", p."id"`,
  newest: Prisma.sql`p."createdAt" DESC, p."id"`,
};

function matching(access: StudioAccess, { search, status, priority, client, owner, archived }: ProjectCriteria): Prisma.Sql {
  const seesClients = access.permissions.has("clients.view");
  const rules = [visibleSql(access), archived ? Prisma.sql`p."archivedAt" IS NOT NULL` : Prisma.sql`p."archivedAt" IS NULL`];
  if (status) rules.push(Prisma.sql`p."status" = ${status}::"ProjectStatus"`);
  if (priority) rules.push(Prisma.sql`p."priority" = ${priority}::"Priority"`);
  if (client && seesClients) rules.push(Prisma.sql`p."clientId" = ${client}::uuid`);
  if (owner) rules.push(Prisma.sql`p."ownerId" = ${owner}::uuid`);
  if (search) {
    const pattern = containing(search);
    const number = Number(/^(?:PRJ-?)?(\d{1,9})$/i.exec(search)?.[1] ?? 0);
    const fields = [Prisma.sql`p."name" ILIKE ${pattern}`, Prisma.sql`p."number" = ${number}::int`];
    // Otherwise a search could reveal which client a project is for.
    if (seesClients) fields.push(Prisma.sql`EXISTS (SELECT 1 FROM "clients" k WHERE k."id" = p."clientId" AND k."name" ILIKE ${pattern})`);
    rules.push(Prisma.sql`(${Prisma.join(fields, " OR ")})`);
  }
  return Prisma.join(rules, " AND ");
}

/** A task is overdue while its project is going, its due date has passed and it isn't completed. */
const taskCounts = (day: string) => Prisma.sql`
  count(*)::int AS "total",
  count(*) FILTER (WHERE t."status" = 'TODO')::int AS "todo",
  count(*) FILTER (WHERE t."status" = 'IN_PROGRESS')::int AS "inProgress",
  count(*) FILTER (WHERE t."status" = 'IN_REVIEW')::int AS "inReview",
  count(*) FILTER (WHERE t."status" = 'BLOCKED')::int AS "blocked",
  count(*) FILTER (WHERE t."status" = 'COMPLETED')::int AS "completed",
  count(*) FILTER (WHERE t."status" <> 'COMPLETED' AND t."dueDate" < ${day}::date AND p."archivedAt" IS NULL AND p."status" NOT IN ('COMPLETED', 'CANCELLED'))::int AS "overdue"`;

export type TaskCounts = { total: number; todo: number; inProgress: number; inReview: number; blocked: number; completed: number; overdue: number };

export type ProjectListItem = { id: string; number: number; name: string; status: ProjectStatus; priority: Priority; startDate: string | null; targetDate: string | null; updatedAt: string; owner: string; client: string | null } & TaskCounts;
export type ProjectList = { criteria: ProjectCriteria; rows: ProjectListItem[]; total: number; pages: number };

type ProjectRow = Omit<ProjectListItem, "updatedAt"> & { updatedAt: Date };

/** The inner query picks one page, so tasks are counted for those projects only. */
const findPage = (access: StudioAccess, where: Prisma.Sql, sort: ProjectCriteria["sort"], page: number) =>
  getDb().$queryRaw<ProjectRow[]>`
    SELECT p."id"::text AS "id", p."number", p."name", p."status"::text AS "status", p."priority"::text AS "priority",
           p."startDate"::text AS "startDate", p."targetDate"::text AS "targetDate", p."updatedAt", o."name" AS "owner",
           CASE WHEN ${access.permissions.has("clients.view")}::boolean THEN c."name" END AS "client", counts.*
    FROM (SELECT p.* FROM "projects" p WHERE ${where} ORDER BY ${orders[sort]} LIMIT ${PER_PAGE}::int OFFSET ${(page - 1) * PER_PAGE}::int) p
    JOIN "users" o ON o."id" = p."ownerId"
    LEFT JOIN "clients" c ON c."id" = p."clientId"
    CROSS JOIN LATERAL (SELECT ${taskCounts(today())} FROM "tasks" t WHERE t."projectId" = p."id" AND t."archivedAt" IS NULL) counts
    ORDER BY ${orders[sort]}`;

/** One page of the list. Check `projects.view` first. */
export async function listProjects(access: StudioAccess, criteria: ProjectCriteria): Promise<ProjectList> {
  const where = matching(access, criteria);
  const [[count], found] = await Promise.all([getDb().$queryRaw<{ total: number }[]>`SELECT count(*)::int AS "total" FROM "projects" p WHERE ${where}`, findPage(access, where, criteria.sort, criteria.page)]);
  const total = count?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  // Past the end: show the last page instead.
  const page = Math.min(criteria.page, pages);
  const rows = page === criteria.page ? found : await findPage(access, where, criteria.sort, page);
  return { criteria: { ...criteria, page }, rows: rows.map((row) => ({ ...row, updatedAt: row.updatedAt.toISOString() })), total, pages };
}

/** Owners of projects this person can see, for the filter. */
export const listProjectOwners = async (access: StudioAccess): Promise<Person[]> =>
  (await getDb().user.findMany({ where: { projectsOwned: { some: visibleWhere(access) } }, select: { id: true, name: true } })).sort(byName);

/** People who can be chosen as owner or member. Check `projects.manage` first. */
export const listEligiblePeople = async (): Promise<Person[]> => (await getDb().user.findMany({ where: holding("projects.view"), select: { id: true, name: true } })).sort(byName);

export type Option = { id: string; name: string; hint?: string };
const OPTIONS = 10;

/** Clients to choose from, newest changes first. Check `clients.view` first. */
export const findClientOptions = (search: string): Promise<Option[]> =>
  getDb().client.findMany({ where: { archivedAt: null, name: search ? { contains: search.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" } : undefined }, orderBy: [{ updatedAt: "desc" }, { id: "asc" }], take: OPTIONS, select: { id: true, name: true } });

/** Projects to choose from. With `open`, only those that can take new tasks. */
export async function findProjectOptions(access: StudioAccess, search: string, open: boolean): Promise<Option[]> {
  const where = Prisma.join([matching(access, { search, status: "", priority: "", client: "", owner: "", archived: false, sort: "updated", page: 1 }), open ? Prisma.sql`p."status" NOT IN ('COMPLETED', 'CANCELLED')` : Prisma.sql`TRUE`], " AND ");
  const rows = await getDb().$queryRaw<{ id: string; name: string; number: number }[]>`SELECT p."id"::text AS "id", p."name", p."number" FROM "projects" p WHERE ${where} ORDER BY ${orders.updated} LIMIT ${OPTIONS}::int`;
  return rows.map(({ id, name, number }) => ({ id, name, hint: reference(number) }));
}

/** The names behind the ids in a list's filters. Null if the person can't see that record. */
export const clientOption = (access: StudioAccess, id: string): Promise<Option | null> => (access.permissions.has("clients.view") ? getDb().client.findUnique({ where: { id }, select: { id: true, name: true } }) : Promise.resolve(null));
export const projectOption = (access: StudioAccess, id: string): Promise<Option | null> => getDb().project.findFirst({ where: { id, ...visibleWhere(access) }, select: { id: true, name: true } });

const person = { select: { id: true, name: true, status: true } } as const;

/** One project, or null if it doesn't exist or this person can't see it. Check `projects.view` first. */
export async function getProject(access: StudioAccess, id: string) {
  const found = await getDb().project.findFirst({
    where: { id, ...visibleWhere(access) },
    select: {
      id: true,
      number: true,
      name: true,
      description: true,
      status: true,
      priority: true,
      startDate: true,
      targetDate: true,
      completedAt: true,
      version: true,
      archivedAt: true,
      createdAt: true,
      updatedAt: true,
      owner: person,
      createdBy: { select: { name: true } },
      client: { select: { id: true, name: true, archivedAt: true } },
      members: { select: { user: person } },
    },
  });
  if (!found) return null;
  const { members, client, startDate, targetDate, ...project } = found;
  return { ...project, startDate: toDay(startDate), targetDate: toDay(targetDate), client: access.permissions.has("clients.view") ? client : null, members: members.map(({ user }) => user).sort(byName) };
}

/** Counts of a project's tasks, without archived ones. Check that the person can see the project first. */
export async function countTasks(projectId: string): Promise<TaskCounts> {
  const [counts] = await getDb().$queryRaw<TaskCounts[]>`SELECT ${taskCounts(today())} FROM "tasks" t JOIN "projects" p ON p."id" = t."projectId" WHERE t."projectId" = ${projectId}::uuid AND t."archivedAt" IS NULL`;
  return counts ?? { total: 0, todo: 0, inProgress: 0, inReview: 0, blocked: 0, completed: 0, overdue: 0 };
}

/* ── Changing ────────────────────────────────────────────────────────── */

async function assertEligible(tx: Db, ids: string[]): Promise<void> {
  if (ids.length && (await tx.user.count({ where: { id: { in: ids }, ...holding("projects.view") } })) !== ids.length) {
    throw new NothingChanged("Someone you chose can't work on projects any more. Reload the page and choose again.");
  }
}

async function assertClient(tx: Db, actor: StudioAccess, clientId: string | null): Promise<void> {
  if (!clientId) return;
  if (!actor.permissions.has("clients.view")) throw new ForbiddenError("cannot-see-client");
  if (!(await tx.client.count({ where: { id: clientId, archivedAt: null } }))) throw new NothingChanged("That client is archived or no longer exists. Choose another.");
}

const columns = ({ name, description, clientId, ownerId, status, priority, startDate, targetDate }: ProjectInput) => ({ name, description, clientId, ownerId, status, priority, startDate: fromDay(startDate), targetDate: fromDay(targetDate) });

/** Creates a project and its members. Returns its id. */
export const createProject = (input: ProjectInput) =>
  changeWork("projects.manage", "project.created", async ({ tx, actor, audit }) => {
    if (!FIRST_PROJECT_STATUSES.includes(input.status)) throw new NothingChanged("A new project can't start with that status.");
    await assertClient(tx, actor, input.clientId);
    await assertEligible(tx, [input.ownerId, ...input.memberIds]);
    const { id } = await tx.project.create({ data: { ...columns(input), createdById: actor.userId }, select: { id: true } });
    const target = { type: "project", id } as const;
    await audit({ action: "project.created", target });
    if (input.memberIds.length) {
      await tx.projectMember.createMany({ data: input.memberIds.map((userId) => ({ projectId: id, userId })) });
      await audit({ action: "project.member_added", target, details: { fields: ["members"] } });
    }
    return id;
  });

async function saveProject(tx: Db, id: string, version: number, data: Omit<Prisma.ProjectUncheckedUpdateManyInput, "id" | "version">): Promise<void> {
  const { count } = await tx.project.updateMany({ where: { id, version }, data: { ...data, version: { increment: 1 } } });
  if (!count) throw new StaleRecord();
}

const plainFields = ["name", "description", "clientId", "priority", "startDate", "targetDate"] as const satisfies readonly AuditField[];

export const updateProject = (id: string, version: number, form: ProjectInput) =>
  changeWork("projects.manage", "project.updated", async ({ tx, actor, audit }) => {
    const project = await lockProject(tx, actor, id);
    if (project.version !== version) throw new StaleRecord();
    assertNotArchived(project);
    // Someone who can't see clients isn't shown this field, so it stays as it is.
    const input = actor.permissions.has("clients.view") ? form : { ...form, clientId: project.clientId };

    const fields = changedFields<Omit<ProjectInput, "memberIds">>(project, input, plainFields);
    const newStatus = project.status !== input.status;
    const newOwner = project.ownerId !== input.ownerId;
    const added = input.memberIds.filter((userId) => !project.memberIds.includes(userId));
    const removed = project.memberIds.filter((userId) => !input.memberIds.includes(userId));
    if (!fields.length && !newStatus && !newOwner && !added.length && !removed.length) throw new NothingChanged("There are no changes to save.");

    if (fields.includes("clientId")) {
      // Ever issued, so cancelled ones count: `issuedAt` is never emptied, and an issued invoice never changes
      // project. Issuing holds this project's row too, so the answer can't change before this is saved.
      if (await tx.invoice.count({ where: { projectId: id, issuedAt: { not: null } } })) throw new NothingChanged("This project has been invoiced, so its client can't be changed.");
      await assertClient(tx, actor, input.clientId);
    }
    // People who were already part of it may stay, even if they were deactivated since.
    const before = [project.ownerId, ...project.memberIds];
    const after = [input.ownerId, ...input.memberIds];
    await assertEligible(tx, [...new Set([...(newOwner ? [input.ownerId] : []), ...added])]);
    const leaving = before.filter((userId) => !after.includes(userId));
    if (leaving.length && (await tx.task.count({ where: { projectId: id, archivedAt: null, status: { not: "COMPLETED" }, assigneeId: { in: leaving } } }))) {
      throw new NothingChanged("Someone you're removing still has unfinished tasks here. Give those to someone else first.");
    }

    if (newStatus) {
      if (!PROJECT_STEPS[project.status].includes(input.status)) throw new NothingChanged(`A project can't go from ${PROJECT_STATUSES[project.status]} to ${PROJECT_STATUSES[input.status]}.`);
      if (input.status === "COMPLETED") {
        const open = await tx.task.count({ where: { projectId: id, archivedAt: null, status: { not: "COMPLETED" } } });
        if (open) throw new NothingChanged(`This project still has ${open} unfinished ${open === 1 ? "task" : "tasks"}. Complete or archive ${open === 1 ? "it" : "them"} first.`);
      }
    }

    await saveProject(tx, id, version, { ...columns(input), ...(newStatus ? { completedAt: input.status === "COMPLETED" ? new Date() : null } : {}) });
    if (removed.length) await tx.projectMember.deleteMany({ where: { projectId: id, userId: { in: removed } } });
    if (added.length) await tx.projectMember.createMany({ data: added.map((userId) => ({ projectId: id, userId })) });

    const target = { type: "project", id } as const;
    if (fields.length) await audit({ action: "project.updated", target, details: { fields } });
    if (newStatus) await audit({ action: "project.status_changed", target, details: { fields: ["status"] } });
    if (newOwner) await audit({ action: "project.owner_changed", target, details: { fields: ["ownerId"] } });
    if (added.length) await audit({ action: "project.member_added", target, details: { fields: ["members"] } });
    if (removed.length) await audit({ action: "project.member_removed", target, details: { fields: ["members"] } });
  });

export const archiveProject = (id: string, version: number) =>
  changeWork("projects.manage", "project.archived", async ({ tx, actor, audit }) => {
    const project = await lockProject(tx, actor, id);
    if (project.archivedAt) throw new NothingChanged("This project is already archived.");
    await saveProject(tx, id, version, { archivedAt: new Date() });
    await audit({ action: "project.archived", target: { type: "project", id } });
  });

export const restoreProject = (id: string, version: number) =>
  changeWork("projects.manage", "project.restored", async ({ tx, actor, audit }) => {
    const project = await lockProject(tx, actor, id);
    if (!project.archivedAt) throw new NothingChanged("This project isn't archived.");
    await saveProject(tx, id, version, { archivedAt: null });
    await audit({ action: "project.restored", target: { type: "project", id } });
  });

/** Whether tasks can be added or changed. This only decides what to show. */
export const takesTasks = (project: { status: ProjectStatus; archivedAt: Date | null }) => !project.archivedAt && !isClosed(project.status);
