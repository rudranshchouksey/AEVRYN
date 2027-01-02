import "server-only";
import { assertCanGrant, assertCanManage, assertSuperAdminRemains, changeAccounts } from "./access";
import { type Db, getDb } from "./db";

/**
 * Team accounts. Every change goes through `changeAccounts`, which checks
 * `users.manage`, takes the account lock and saves the change with its activity
 * log entries, or saves nothing. `assertCanManage` then refuses changes to
 * yourself, and changes to Founders and Super Admins by anyone but a Super Admin.
 */

/** Nothing needed changing, usually because someone else just did it. The message is safe to show. */
export class NothingChanged extends Error {
  override name = "NothingChanged";
}

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  active: boolean;
  lastLoginAt: Date | null;
  /** Normally one. */
  roles: string[];
};

/** Call `requirePermission("users.view")` first. */
export async function listTeam(): Promise<TeamMember[]> {
  const users = await getDb().user.findMany({
    orderBy: [{ status: "asc" }, { name: "asc" }, { id: "asc" }],
    select: { id: true, name: true, email: true, status: true, lastLoginAt: true, roles: { select: { role: { select: { key: true } } } } },
  });
  return users.map(({ status, roles, ...user }) => ({ ...user, active: status === "ACTIVE", roles: roles.map(({ role }) => role.key) }));
}

/** Ends every session and cancels password-reset links, whose `value` starts with the person's id. Returns the number of sessions. */
export async function revokeAllAccess(tx: Db, userId: string): Promise<number> {
  const { count } = await tx.session.deleteMany({ where: { userId } });
  await tx.verification.deleteMany({ where: { value: { startsWith: userId } } });
  return count;
}

/** Gives someone one role in place of any they had. Applies to their next page or action. */
export const changeRole = (userId: string, roleKey: string) =>
  changeAccounts("users.manage", "user.role_granted", async ({ tx, actor, audit }) => {
    await assertCanManage(tx, actor, userId);
    const role = await assertCanGrant(tx, actor, roleKey);

    const current = await tx.userRole.findMany({ where: { userId }, select: { id: true, role: { select: { key: true } } } });
    const removed = current.filter((held) => held.role.key !== role.key);
    const alreadyHeld = removed.length < current.length;
    if (alreadyHeld && removed.length === 0) throw new NothingChanged("They already have this role.");

    const target = { type: "user", id: userId } as const;
    if (!alreadyHeld) {
      await tx.userRole.create({ data: { userId, roleId: role.id, assignedById: actor.userId }, select: { id: true } });
      await audit({ action: "user.role_granted", target, details: { role: role.key } });
    }
    if (removed.length) await tx.userRole.deleteMany({ where: { id: { in: removed.map(({ id }) => id) } } });
    for (const held of removed) await audit({ action: "user.role_removed", target, details: { role: held.role.key } });

    await assertSuperAdminRemains(tx);
  });

export const deactivate = (userId: string) =>
  changeAccounts("users.manage", "user.deactivated", async ({ tx, actor, audit }) => {
    await assertCanManage(tx, actor, userId);
    const { count } = await tx.user.updateMany({ where: { id: userId, status: "ACTIVE" }, data: { status: "DEACTIVATED", deactivatedAt: new Date() } });
    if (!count) throw new NothingChanged("This account is already deactivated.");
    const sessions = await revokeAllAccess(tx, userId);
    await assertSuperAdminRemains(tx);
    await audit({ action: "user.deactivated", target: { type: "user", id: userId }, details: { sessions } });
  });

export const reactivate = (userId: string) =>
  changeAccounts("users.manage", "user.activated", async ({ tx, actor, audit }) => {
    await assertCanManage(tx, actor, userId);
    // A login made at the moment of deactivation can leave a session behind. It must not come back to life.
    const sessions = await revokeAllAccess(tx, userId);
    // An anonymised account no longer belongs to anyone.
    const { count } = await tx.user.updateMany({ where: { id: userId, status: "DEACTIVATED", anonymisedAt: null }, data: { status: "ACTIVE", deactivatedAt: null } });
    if (!count) throw new NothingChanged("This account can't be reactivated. It may already be active.");
    await audit({ action: "user.activated", target: { type: "user", id: userId }, details: { sessions } });
  });

export const signOutEverywhere = (userId: string) =>
  changeAccounts("users.manage", "user.sessions_revoked", async ({ tx, actor, audit }) => {
    await assertCanManage(tx, actor, userId);
    const { count } = await tx.session.deleteMany({ where: { userId } });
    if (!count) throw new NothingChanged("They weren't logged in anywhere.");
    await audit({ action: "user.sessions_revoked", target: { type: "user", id: userId }, details: { sessions: count } });
  });
