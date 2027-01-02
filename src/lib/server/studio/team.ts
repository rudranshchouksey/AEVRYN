import "server-only";
import { type AccountChange, assertCanManage, type StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import { changedFields, StaleRecord } from "./clients";
import { getDb } from "./db";
import type { TeamProfileInput } from "./people-input";
import { changeWork, fromDay, toDay, visibleWhere } from "./work-access";

/**
 * Work details about team members. Names, emails, roles and status belong to
 * their accounts, in accounts.ts. Reading needs `users.view`, which the caller
 * checks, and changing needs `users.manage`.
 */

/** Job titles and open work for the Team page, by person. */
export async function listTeamDetails(access: StudioAccess) {
  const [profiles, work] = await Promise.all([
    getDb().teamProfile.findMany({ select: { userId: true, jobTitle: true, department: true } }),
    getDb().task.groupBy({
      by: ["assigneeId"],
      where: { assigneeId: { not: null }, archivedAt: null, status: { not: "COMPLETED" }, project: { archivedAt: null, status: { notIn: ["COMPLETED", "CANCELLED"] }, ...visibleWhere(access) } },
      _count: { _all: true },
    }),
  ]);
  return { profiles: new Map(profiles.map(({ userId, ...profile }) => [userId, profile])), openTasks: new Map(work.map(({ assigneeId, _count }) => [assigneeId, _count._all])) };
}

const PROJECTS = 50;

/** One person with their details and current projects, or null. */
export async function getMember(access: StudioAccess, id: string) {
  const [user, projects] = await Promise.all([
    getDb().user.findUnique({ where: { id }, select: { id: true, name: true, email: true, status: true, roles: { select: { role: { select: { key: true } } } }, teamProfile: true } }),
    getDb().project.findMany({
      where: { AND: [visibleWhere(access), { archivedAt: null, OR: [{ ownerId: id }, { members: { some: { userId: id } } }] }] },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      take: PROJECTS,
      select: { id: true, number: true, name: true, status: true, ownerId: true },
    }),
  ]);
  if (!user) return null;
  const { teamProfile, roles, ...person } = user;
  const notes = access.permissions.has("users.manage") ? (teamProfile?.notes ?? null) : null;
  return {
    ...person,
    roles: roles.map(({ role }) => role.key),
    // Version 0 means there is no profile yet.
    profile: {
      version: teamProfile?.version ?? 0,
      department: teamProfile?.department ?? null,
      jobTitle: teamProfile?.jobTitle ?? null,
      responsibilities: teamProfile?.responsibilities ?? null,
      phone: teamProfile?.phone ?? null,
      joinedOn: toDay(teamProfile?.joinedOn ?? null),
      about: teamProfile?.about ?? null,
      notes,
    },
    projects: projects.map(({ ownerId, ...project }) => ({ ...project, owns: ownerId === id })),
  };
}

const fieldNames = ["department", "jobTitle", "responsibilities", "phone", "joinedOn", "about", "notes"] as const;
const empty: TeamProfileInput = { department: null, jobTitle: null, responsibilities: null, phone: null, joinedOn: null, about: null, notes: null };

/** The same rule as for accounts, except that people with `users.manage` can also edit their own details. */
export async function assertCanEditProfile({ tx, actor }: Pick<AccountChange, "tx" | "actor">, userId: string): Promise<void> {
  if (userId !== actor.userId) await assertCanManage(tx, actor, userId);
}

/** `version` is 0 for someone without a profile yet. */
export const saveTeamProfile = (userId: string, version: number, input: TeamProfileInput) =>
  changeWork("users.manage", "team_profile.updated", async ({ tx, actor, audit }) => {
    await assertCanEditProfile({ tx, actor }, userId);
    const found = await tx.teamProfile.findUnique({ where: { userId } });
    if ((found?.version ?? 0) !== version) throw new StaleRecord();
    const fields = changedFields<TeamProfileInput>(found ? { ...found, joinedOn: toDay(found.joinedOn) } : empty, input, fieldNames);
    if (!fields.length) throw new NothingChanged("There are no changes to save.");

    const data = { ...input, joinedOn: fromDay(input.joinedOn) };
    const { count } = found
      ? await tx.teamProfile.updateMany({ where: { userId, version }, data: { ...data, version: { increment: 1 } } })
      : await tx.teamProfile.createMany({ data: { ...data, userId }, skipDuplicates: true });
    // Someone else saved first, in the same moment.
    if (!count) throw new StaleRecord();
    await audit({ action: "team_profile.updated", target: { type: "user", id: userId }, details: { fields } });
  });
