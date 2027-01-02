import "server-only";
import { redirect } from "next/navigation";
import type { PermissionKey } from "@/lib/studio/access";
import { isClosed } from "@/lib/studio/projects";
import { Prisma } from "../../../../generated/prisma/client";
import { type AccountChange, ForbiddenError, getAccess, readAccess, type StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import { type AuditAction, auditRefusal, writeAudit } from "./audit";
import { RecordMissing } from "./clients";
import { type Db, getDb } from "./db";
import { clientIp } from "./request";

/**
 * Who can see which projects, and how every project and task change is made.
 *
 * `projects.view_all` shows every project. Without it, people see only projects
 * they own or are members of, and the tasks in those. Anything else is treated
 * as if it didn't exist, for reading and for changing.
 */
type Viewer = Pick<StudioAccess, "userId" | "permissions">;

/** For SQL in which the projects table is called `p`. */
export const visibleSql = ({ userId, permissions }: Viewer): Prisma.Sql =>
  permissions.has("projects.view_all")
    ? Prisma.sql`TRUE`
    : Prisma.sql`(p."ownerId" = ${userId}::uuid OR EXISTS (SELECT 1 FROM "project_members" pm WHERE pm."projectId" = p."id" AND pm."userId" = ${userId}::uuid))`;

/** The same rule for Prisma queries. */
export const visibleWhere = ({ userId, permissions }: Viewer): Prisma.ProjectWhereInput => (permissions.has("projects.view_all") ? {} : { OR: [{ ownerId: userId }, { members: { some: { userId } } }] });

/** Turns %, _ and \ into ordinary characters, and matches the text anywhere. */
export const containing = (search: string) => `%${search.replace(/[\\%_]/g, "\\$&")}%`;

/** Active accounts whose role includes this permission. */
export const holding = (permission: PermissionKey) => ({ status: "ACTIVE", roles: { some: { role: { permissions: { some: { permission: { key: permission } } } } } } }) satisfies Prisma.UserWhereInput;

export type Person = { id: string; name: string };
/** Sorted here because this database sorts capitals before small letters. */
export const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "en");

/** Database dates as YYYY-MM-DD, and back. */
export const toDay = (date: Date | null) => date?.toISOString().slice(0, 10) ?? null;
export const fromDay = (day: string | null) => (day ? new Date(`${day}T00:00:00Z`) : null);

/**
 * For every change to projects, tasks, people and finance. It follows the same rules as
 * `changeClients`: access is read again inside the transaction, and the change
 * is saved together with its activity log entries or not at all. Throws
 * ForbiddenError when refused, after recording it.
 */
export async function changeWork<T>(permission: PermissionKey, action: AuditAction, change: (context: AccountChange) => Promise<T>): Promise<T> {
  const signedIn = await getAccess();
  if (!signedIn) redirect("/admin/login");
  const ip = await clientIp();

  try {
    return await getDb().$transaction(async (tx) => {
      const actor = await readAccess(tx, signedIn.sessionId);
      if (!actor) throw new ForbiddenError("session-ended");
      if (!actor.permissions.has(permission)) throw new ForbiddenError("missing-permission");

      let recorded = false;
      const result = await change({
        tx,
        actor,
        audit: async (entry) => {
          await writeAudit(tx, { ...entry, outcome: "SUCCESS", actorId: actor.userId, ip });
          recorded = true;
        },
      });
      // Undoes the change: nothing may happen without a record of it.
      if (!recorded) throw new Error("Change was not audited");
      return result;
    });
  } catch (error) {
    // Recorded after the transaction is undone, or the entry would be undone too.
    if (error instanceof ForbiddenError) {
      await auditRefusal({ action, actorId: signedIn.userId, target: error.target, details: { permission, reason: error.reason }, ip });
    }
    throw error;
  }
}

/**
 * Holds a project's row until the transaction ends, then reads it. Call it first
 * in every change to a project or its tasks: changes to one project then run one
 * at a time, so its tasks, members and status always agree with each other.
 */
export async function lockProject(tx: Db, actor: Viewer, id: string) {
  await tx.$queryRaw`SELECT 1 AS "locked" FROM "projects" WHERE "id" = ${id}::uuid FOR UPDATE`;
  // Read after the lock, so members added a moment ago are included.
  const project = await tx.project.findFirst({
    where: { id, ...visibleWhere(actor) },
    select: { name: true, description: true, clientId: true, ownerId: true, status: true, priority: true, startDate: true, targetDate: true, version: true, archivedAt: true, members: { select: { userId: true } } },
  });
  if (!project) throw new RecordMissing();
  const { members, startDate, targetDate, ...rest } = project;
  return { ...rest, startDate: toDay(startDate), targetDate: toDay(targetDate), memberIds: members.map(({ userId }) => userId) };
}

export type LockedProject = Awaited<ReturnType<typeof lockProject>>;

export function assertNotArchived(project: LockedProject): void {
  if (project.archivedAt) throw new NothingChanged("This project is archived. Restore it first.");
}

/** Tasks can change only while their project is going. */
export function assertOpen(project: LockedProject): void {
  assertNotArchived(project);
  if (isClosed(project.status)) throw new NothingChanged("This project is completed or cancelled. Reopen it first.");
}
