import "server-only";
import { addDays, FIRST_TASK_STATUSES, isClosed, PER_PAGE, type Priority, type ProjectStatus, TASK_STATUSES, TASK_STEPS, type TaskCriteria, type TaskStatus, today } from "@/lib/studio/projects";
import { Prisma } from "../../../../generated/prisma/client";
import { ForbiddenError, type StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import type { AuditField } from "./audit";
import { changedFields, RecordMissing, StaleRecord } from "./clients";
import { type Db, getDb } from "./db";
import { assertNotArchived, assertOpen, byName, changeWork, containing, fromDay, holding, type LockedProject, lockProject, type Person, toDay, visibleSql, visibleWhere } from "./work-access";
import type { TaskInput } from "./work-input";

/**
 * Tasks. Reading needs `tasks.view`, which the caller checks, and shows only
 * tasks in projects the person can see. `tasks.manage` allows every change. An
 * assignee without it can change only the status of their own tasks.
 */

/* ── Reading ─────────────────────────────────────────────────────────── */

export type TaskListItem = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  overdue: boolean;
  completedAt: string | null;
  updatedAt: string;
  version: number;
  assignee: string | null;
  projectId: string;
  projectName: string;
};
type TaskRow = Omit<TaskListItem, "completedAt" | "updatedAt"> & { completedAt: Date | null; updatedAt: Date };

// Every value below is sent separately from the query, never pasted into it.
const going = Prisma.sql`p."archivedAt" IS NULL AND p."status" NOT IN ('COMPLETED', 'CANCELLED')`;
const unfinished = Prisma.sql`t."archivedAt" IS NULL AND t."status" <> 'COMPLETED' AND ${going}`;

const orders: Record<TaskCriteria["sort"] | "completed", Prisma.Sql> = {
  due: Prisma.sql`t."dueDate" NULLS LAST, t."priority" DESC, t."id"`,
  priority: Prisma.sql`t."priority" DESC, t."dueDate" NULLS LAST, t."id"`,
  updated: Prisma.sql`t."updatedAt" DESC, t."id"`,
  completed: Prisma.sql`t."completedAt" DESC, t."id"`,
};

async function findTasks(where: Prisma.Sql, sort: keyof typeof orders, limit: number, skip = 0): Promise<TaskListItem[]> {
  const rows = await getDb().$queryRaw<TaskRow[]>`
    SELECT t."id"::text AS "id", t."title", t."status"::text AS "status", t."priority"::text AS "priority", t."dueDate"::text AS "dueDate",
           COALESCE(t."dueDate" < ${today()}::date AND ${unfinished}, FALSE) AS "overdue", t."completedAt", t."updatedAt", t."version",
           a."name" AS "assignee", p."id"::text AS "projectId", p."name" AS "projectName"
    FROM "tasks" t
    JOIN "projects" p ON p."id" = t."projectId"
    LEFT JOIN "users" a ON a."id" = t."assigneeId"
    WHERE ${where} ORDER BY ${orders[sort]} LIMIT ${limit}::int OFFSET ${skip}::int`;
  return rows.map((row) => ({ ...row, completedAt: row.completedAt?.toISOString() ?? null, updatedAt: row.updatedAt.toISOString() }));
}

const countTasks = async (where: Prisma.Sql) => (await getDb().$queryRaw<{ total: number }[]>`SELECT count(*)::int AS "total" FROM "tasks" t JOIN "projects" p ON p."id" = t."projectId" WHERE ${where}`)[0]?.total ?? 0;

function matching(access: StudioAccess, { search, project, status, priority, assignee, due, archived }: TaskCriteria): Prisma.Sql {
  const rules = [visibleSql(access)];
  if (archived) rules.push(Prisma.sql`t."archivedAt" IS NOT NULL`);
  // Archived projects take their tasks out of the list, unless someone asks for that project.
  else rules.push(Prisma.sql`t."archivedAt" IS NULL`, ...(project ? [] : [Prisma.sql`p."archivedAt" IS NULL`]));
  if (status === "open") rules.push(Prisma.sql`t."status" <> 'COMPLETED'`, ...(archived ? [] : [going]));
  else if (status !== "any") rules.push(Prisma.sql`t."status" = ${status}::"TaskStatus"`);
  if (project) rules.push(Prisma.sql`t."projectId" = ${project}::uuid`);
  if (priority) rules.push(Prisma.sql`t."priority" = ${priority}::"Priority"`);
  if (assignee === "none") rules.push(Prisma.sql`t."assigneeId" IS NULL`);
  else if (assignee) rules.push(Prisma.sql`t."assigneeId" = ${assignee}::uuid`);
  if (due === "overdue") rules.push(Prisma.sql`t."dueDate" < ${today()}::date`, unfinished);
  if (due === "week") rules.push(Prisma.sql`t."dueDate" BETWEEN ${today()}::date AND ${addDays(today(), 7)}::date`, unfinished);
  if (search) {
    const pattern = containing(search);
    rules.push(Prisma.sql`(t."title" ILIKE ${pattern} OR p."name" ILIKE ${pattern})`);
  }
  return Prisma.join(rules, " AND ");
}

export type TaskList = { criteria: TaskCriteria; rows: TaskListItem[]; total: number; pages: number };

/** One page of the list. Check `tasks.view` first. */
export async function listTasks(access: StudioAccess, criteria: TaskCriteria): Promise<TaskList> {
  const where = matching(access, criteria);
  const [total, found] = await Promise.all([countTasks(where), findTasks(where, criteria.sort, PER_PAGE, (criteria.page - 1) * PER_PAGE)]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  // Past the end: show the last page instead.
  const page = Math.min(criteria.page, pages);
  return { criteria: { ...criteria, page }, rows: page === criteria.page ? found : await findTasks(where, criteria.sort, PER_PAGE, (page - 1) * PER_PAGE), total, pages };
}

/** People with tasks this person can see, for the filter. */
export const listAssignees = async (access: StudioAccess): Promise<Person[]> =>
  (await getDb().user.findMany({ where: { tasksAssigned: { some: { project: visibleWhere(access) } } }, select: { id: true, name: true } })).sort(byName);

/** A project's unfinished tasks, soonest first. Check that the person can see the project first. */
export const listNextTasks = (projectId: string, limit: number) => findTasks(Prisma.sql`t."projectId" = ${projectId}::uuid AND ${unfinished}`, "due", limit);

export const MY_TASKS_LIMIT = 100;

/** Someone's own work: unfinished tasks, and those completed in the last 14 days. Check `tasks.view` first. */
export async function listMyTasks(access: StudioAccess) {
  const mine = Prisma.sql`${visibleSql(access)} AND t."assigneeId" = ${access.userId}::uuid`;
  const since = `${addDays(today(), -14)}T00:00:00Z`;
  const [open, completed] = await Promise.all([
    // One more than shown tells whether there are others.
    findTasks(Prisma.sql`${mine} AND ${unfinished}`, "due", MY_TASKS_LIMIT + 1),
    findTasks(Prisma.sql`${mine} AND t."archivedAt" IS NULL AND p."archivedAt" IS NULL AND t."status" = 'COMPLETED' AND t."completedAt" >= ${since}::timestamptz`, "completed", 10),
  ]);
  return { open: open.slice(0, MY_TASKS_LIMIT), more: open.length > MY_TASKS_LIMIT, completed };
}

const person = { select: { id: true, name: true, status: true } } as const;

/** One task with its project, or null if it doesn't exist or this person can't see it. Check `tasks.view` first. */
export async function getTask(access: StudioAccess, id: string) {
  const found = await getDb().task.findFirst({
    where: { id, project: visibleWhere(access) },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      priority: true,
      startDate: true,
      dueDate: true,
      completedAt: true,
      version: true,
      archivedAt: true,
      createdAt: true,
      updatedAt: true,
      assignee: person,
      createdBy: { select: { name: true } },
      project: { select: { id: true, number: true, name: true, status: true, archivedAt: true, ownerId: true, members: { select: { userId: true } } } },
    },
  });
  if (!found) return null;
  const { startDate, dueDate, project, ...task } = found;
  const { members, ownerId, ...rest } = project;
  const due = toDay(dueDate);
  return {
    ...task,
    startDate: toDay(startDate),
    dueDate: due,
    overdue: due !== null && due < today() && task.status !== "COMPLETED" && !task.archivedAt && !project.archivedAt && !isClosed(project.status as ProjectStatus),
    project: { ...rest, peopleIds: [ownerId, ...members.map(({ userId }) => userId)] },
  };
}

/** The people on a project who can be given tasks. */
export const listPossibleAssignees = async (peopleIds: string[]): Promise<Person[]> => (await getDb().user.findMany({ where: { id: { in: peopleIds }, ...holding("tasks.view") }, select: { id: true, name: true } })).sort(byName);

/* ── Changing ────────────────────────────────────────────────────────── */

const isOnProject = (project: LockedProject, userId: string) => userId === project.ownerId || project.memberIds.includes(userId);

/**
 * People can leave a project once their tasks there are completed or archived.
 * When such a task becomes unfinished again, someone who has left no longer gets it.
 */
const assigneeStillThere = (project: LockedProject, assigneeId: string | null) => (assigneeId && isOnProject(project, assigneeId) ? assigneeId : null);

async function assertAssignee(tx: Db, project: LockedProject, assigneeId: string | null): Promise<void> {
  if (!assigneeId) return;
  if (!isOnProject(project, assigneeId) || !(await tx.user.count({ where: { id: assigneeId, ...holding("tasks.view") } }))) {
    throw new NothingChanged("That person can't be given tasks in this project. Add them to the project first, or choose someone else.");
  }
}

/** Finds a task's project, locks it, then reads the task. A task never changes project, so the first read can't go stale. */
async function lockTask(tx: Db, actor: StudioAccess, id: string) {
  const found = await tx.task.findUnique({ where: { id }, select: { projectId: true } });
  if (!found) throw new RecordMissing();
  const project = await lockProject(tx, actor, found.projectId);
  const { startDate, dueDate, ...task } = await tx.task.findUniqueOrThrow({
    where: { id },
    select: { title: true, description: true, status: true, priority: true, assigneeId: true, startDate: true, dueDate: true, version: true, archivedAt: true },
  });
  return { project, task: { ...task, startDate: toDay(startDate), dueDate: toDay(dueDate) } };
}

async function saveTask(tx: Db, id: string, version: number, data: Omit<Prisma.TaskUncheckedUpdateManyInput, "id" | "version" | "projectId">): Promise<void> {
  const { count } = await tx.task.updateMany({ where: { id, version }, data: { ...data, version: { increment: 1 } } });
  if (!count) throw new StaleRecord();
}

function assertStep(from: TaskStatus, to: TaskStatus): void {
  if (!TASK_STEPS[from].includes(to)) throw new NothingChanged(`A task can't go from ${TASK_STATUSES[from]} to ${TASK_STATUSES[to]}.`);
}

const assertTaskNotArchived = (task: { archivedAt: Date | null }) => {
  if (task.archivedAt) throw new NothingChanged("This task is archived. Restore it first.");
};

/** Set on completing a task, and emptied on reopening it. */
const completion = (status: TaskStatus) => ({ completedAt: status === "COMPLETED" ? new Date() : null });

const columns = ({ startDate, dueDate, ...input }: TaskInput) => ({ ...input, startDate: fromDay(startDate), dueDate: fromDay(dueDate) });

/** Returns the new task's id. */
export const createTask = (projectId: string, input: TaskInput) =>
  changeWork("tasks.manage", "task.created", async ({ tx, actor, audit }) => {
    const project = await lockProject(tx, actor, projectId);
    assertOpen(project);
    if (!FIRST_TASK_STATUSES.includes(input.status)) throw new NothingChanged("A new task can't start with that status.");
    await assertAssignee(tx, project, input.assigneeId);
    const { id } = await tx.task.create({ data: { ...columns(input), projectId, createdById: actor.userId }, select: { id: true } });
    await audit({ action: "task.created", target: { type: "task", id } });
    if (input.assigneeId) await audit({ action: "task.assigned", target: { type: "task", id }, details: { fields: ["assigneeId"] } });
    return id;
  });

const plainFields = ["title", "description", "startDate", "dueDate"] as const satisfies readonly AuditField[];

export const updateTask = (id: string, version: number, form: TaskInput) =>
  changeWork("tasks.manage", "task.updated", async ({ tx, actor, audit }) => {
    const { project, task } = await lockTask(tx, actor, id);
    if (task.version !== version) throw new StaleRecord();
    assertOpen(project);
    assertTaskNotArchived(task);
    const newStatus = task.status !== form.status;
    const reopening = newStatus && task.status === "COMPLETED";
    // Only an unchanged assignee is checked here. A newly chosen one is checked below, and refused if they aren't on the project.
    const input = reopening && form.assigneeId === task.assigneeId ? { ...form, assigneeId: assigneeStillThere(project, task.assigneeId) } : form;
    const fields = changedFields<TaskInput>(task, input, plainFields);
    const newPriority = task.priority !== input.priority;
    const newAssignee = task.assigneeId !== input.assigneeId;
    if (!fields.length && !newStatus && !newPriority && !newAssignee) throw new NothingChanged("There are no changes to save.");
    if (newStatus) assertStep(task.status, input.status);
    // Someone deactivated since may stay assigned, but can't be newly chosen.
    if (newAssignee) await assertAssignee(tx, project, input.assigneeId);

    await saveTask(tx, id, version, { ...columns(input), ...(newStatus ? completion(input.status) : {}) });
    const target = { type: "task", id } as const;
    if (fields.length) await audit({ action: "task.updated", target, details: { fields } });
    if (newStatus) await audit({ action: "task.status_changed", target, details: { fields: ["status"] } });
    if (newPriority) await audit({ action: "task.priority_changed", target, details: { fields: ["priority"] } });
    if (newAssignee) await audit({ action: "task.assigned", target, details: { fields: ["assigneeId"] } });
  });

/** The one change an assignee can make without `tasks.manage`, and only to their own task. */
export const setTaskStatus = (id: string, version: number, status: TaskStatus) =>
  changeWork("tasks.view", "task.status_changed", async ({ tx, actor, audit }) => {
    const { project, task } = await lockTask(tx, actor, id);
    if (!actor.permissions.has("tasks.manage") && task.assigneeId !== actor.userId) throw new ForbiddenError("not-task-assignee", { type: "task", id });
    if (task.version !== version) throw new StaleRecord();
    assertOpen(project);
    assertTaskNotArchived(task);
    if (task.status === status) throw new NothingChanged("The task already has this status.");
    assertStep(task.status, status);
    const assigneeId = task.status === "COMPLETED" ? assigneeStillThere(project, task.assigneeId) : task.assigneeId;
    await saveTask(tx, id, version, { status, assigneeId, ...completion(status) });
    await audit({ action: "task.status_changed", target: { type: "task", id }, details: { fields: ["status"] } });
    if (assigneeId !== task.assigneeId) await audit({ action: "task.assigned", target: { type: "task", id }, details: { fields: ["assigneeId"] } });
  });

export const archiveTask = (id: string, version: number) =>
  changeWork("tasks.manage", "task.archived", async ({ tx, actor, audit }) => {
    const { project, task } = await lockTask(tx, actor, id);
    assertNotArchived(project);
    if (task.archivedAt) throw new NothingChanged("This task is already archived.");
    await saveTask(tx, id, version, { archivedAt: new Date() });
    await audit({ action: "task.archived", target: { type: "task", id } });
  });

/** Needs an open project, or an unfinished task could come back into a completed one, or to someone no longer on it. */
export const restoreTask = (id: string, version: number) =>
  changeWork("tasks.manage", "task.restored", async ({ tx, actor, audit }) => {
    const { project, task } = await lockTask(tx, actor, id);
    assertOpen(project);
    if (!task.archivedAt) throw new NothingChanged("This task isn't archived.");
    const assigneeId = task.status === "COMPLETED" ? task.assigneeId : assigneeStillThere(project, task.assigneeId);
    await saveTask(tx, id, version, { archivedAt: null, assigneeId });
    await audit({ action: "task.restored", target: { type: "task", id } });
    if (assigneeId !== task.assigneeId) await audit({ action: "task.assigned", target: { type: "task", id }, details: { fields: ["assigneeId"] } });
  });
