import "server-only";
import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { type Access, canGrantRole, canManageAccount, type PermissionKey, type RoleKey } from "@/lib/studio/access";
import { Prisma } from "../../../../generated/prisma/client";
import { type AuditAction, type AuditEntry, auditRefusal, writeAudit } from "./audit";
import { getAuth } from "./auth";
import { type Db, getDb, lockAccounts } from "./db";
import { clientIp } from "./request";

/**
 * Who is signed in and what they may do. Every admin page and server action
 * must call a guard from this file itself; layouts and Proxy are never enough.
 *
 * Everything is read from the database. If it can't be read, these functions
 * throw: an error never turns into access.
 */
export type StudioAccess = Access & { sessionId: string; name: string; email: string };

const LOGIN = "/admin/login";

type AccessRow = { id: string; name: string; email: string; role: string | null; permission: string | null };

/** Used in both queries below. They return one row per role and permission. */
const columns = Prisma.sql`u."id"::text AS "id", u."name", u."email", r."key" AS "role", p."key" AS "permission"`;
const roleJoins = Prisma.sql`
    LEFT JOIN "user_roles" ur ON ur."userId" = u."id"
    LEFT JOIN "roles" r ON r."id" = ur."roleId"
    LEFT JOIN "role_permissions" rp ON rp."roleId" = r."id"
    LEFT JOIN "permissions" p ON p."id" = rp."permissionId"`;

function toAccess(rows: AccessRow[]) {
  const [person] = rows;
  if (!person) return null;
  return {
    userId: person.id,
    name: person.name,
    email: person.email,
    roles: new Set(rows.flatMap(({ role }) => role ?? [])),
    permissions: new Set(rows.flatMap(({ permission }) => permission ?? [])),
  };
}

/**
 * One live session, its active account, roles and permissions; or null. Written
 * as a single query because Prisma would send six, one after another, and every
 * admin page waits for this.
 *
 * clock_timestamp(), not now(): inside a transaction now() stays at its start, so
 * a session that expired while waiting for the account lock would still count.
 */
export async function readAccess(db: Db, sessionId: string): Promise<StudioAccess | null> {
  const access = toAccess(
    await db.$queryRaw<AccessRow[]>`
    SELECT ${columns}
    FROM "sessions" s
    JOIN "users" u ON u."id" = s."userId"${roleJoins}
    WHERE s."id" = ${sessionId}::uuid AND s."expiresAt" > clock_timestamp() AND u."status" = 'ACTIVE'`,
  );
  return access && { ...access, sessionId };
}

/** An active account's current roles and permissions, or null. For checking someone who isn't the one signed in. */
export async function readActiveUser(db: Db, userId: string): Promise<(Access & { email: string }) | null> {
  return toAccess(
    await db.$queryRaw<AccessRow[]>`
    SELECT ${columns}
    FROM "users" u${roleJoins}
    WHERE u."id" = ${userId}::uuid AND u."status" = 'ACTIVE'`,
  );
}

/**
 * The signed-in person, or null if signed out, expired, revoked or deactivated.
 * Read at most once while rendering a page, and never kept between requests.
 */
export const getAccess = cache(async (): Promise<StudioAccess | null> => {
  // Better Auth checks the cookie's signature and finds the session.
  const session = await getAuth().api.getSession({ headers: await headers() });
  return session ? readAccess(getDb(), session.session.id) : null;
});

/** Thrown when someone may not make a change. Pages use `forbidden()` instead. The message is safe to log, not to show. */
export class ForbiddenError extends Error {
  constructor(
    readonly reason: string,
    readonly target?: AuditEntry["target"],
  ) {
    super(`Forbidden: ${reason}`);
    this.name = "ForbiddenError";
  }
}

/**
 * For pages: call it before reading any data, and never inside try/catch.
 * Signed-out visitors go to login. Without the permission, the page is replaced
 * by admin/forbidden.tsx and sent with HTTP 403.
 *
 * The 403 needs this to finish before the page starts sending. A loading.tsx, or
 * calling this inside <Suspense>, would still refuse but send 200 instead.
 */
export async function requirePermission(permission: PermissionKey): Promise<StudioAccess> {
  // Wait for a real visitor, so a build never needs the Studio OS settings.
  await connection();
  const access = await getAccess();
  if (!access) redirect(LOGIN);
  if (!access.permissions.has(permission)) {
    await auditRefusal({ action: "access.page", actorId: access.userId, details: { permission }, ip: await clientIp() });
    forbidden();
  }
  return access;
}

export type AccountChange = {
  tx: Db;
  actor: StudioAccess;
  /** Records the change in the same transaction. */
  audit: (entry: Omit<AuditEntry, "actorId" | "ip" | "outcome">) => Promise<void>;
};

/**
 * For server actions that change accounts, roles, sessions or invitations.
 *
 * Changes run one at a time under a database lock, and the actor's access is
 * read again inside it, so someone deactivated or demoted a moment ago can't
 * finish a change. Everything, including the audit entry, is saved together or
 * not at all. Throws ForbiddenError when refused, after recording the refusal.
 */
export async function changeAccounts<T>(permission: PermissionKey, action: AuditAction, change: (context: AccountChange) => Promise<T>): Promise<T> {
  const signedIn = await getAccess();
  if (!signedIn) redirect(LOGIN);
  const ip = await clientIp();

  try {
    return await getDb().$transaction(async (tx) => {
      await lockAccounts(tx);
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
      if (!recorded) throw new Error("Account change was not audited");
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

/** Inside changeAccounts: refuses unless the actor may manage this account. */
export async function assertCanManage(tx: Db, actor: Access, userId: string): Promise<void> {
  const target = await tx.user.findUnique({ where: { id: userId }, select: { roles: { select: { role: { select: { key: true } } } } } });
  const allowed = target !== null && canManageAccount(actor, { userId, roles: new Set(target.roles.map(({ role }) => role.key)) });
  if (!allowed) throw new ForbiddenError("cannot-manage-account", { type: "user", id: userId });
}

/**
 * Inside changeAccounts: refuses unless the actor may hand out this role. What
 * the role can do is read from the database, not from the browser or the code.
 */
export async function assertCanGrant(tx: Db, actor: Access, roleKey: string): Promise<{ id: string; key: string }> {
  const role = await tx.role.findUnique({ where: { key: roleKey }, select: { id: true, key: true, permissions: { select: { permission: { select: { key: true } } } } } });
  if (!role) throw new ForbiddenError("unknown-role");
  if (!canGrantRole(actor, { key: role.key, permissions: role.permissions.map(({ permission }) => permission.key) })) {
    throw new ForbiddenError("cannot-grant-role", { type: "role", id: role.id });
  }
  return { id: role.id, key: role.key };
}

/** Inside changeAccounts, after removing a role or deactivating someone: undoes it if no active Super Admin is left. */
export async function assertSuperAdminRemains(tx: Db): Promise<void> {
  const superAdmin: RoleKey = "super_admin";
  const remaining = await tx.user.count({ where: { status: "ACTIVE", roles: { some: { role: { key: superAdmin } } } } });
  if (remaining === 0) throw new ForbiddenError("last-super-admin");
}
