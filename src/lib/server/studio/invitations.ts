import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { type Access, canGrantRole } from "@/lib/studio/access";
import { assertCanGrant, changeAccounts, ForbiddenError } from "./access";
import { NothingChanged } from "./accounts";
import { auditRefusal, writeAudit } from "./audit";
import { createAccount, hashPassword } from "./credentials";
import { type Db, getDb, lockAccounts } from "./db";
import { studioEnv } from "./env";
import { clientIp } from "./request";

/**
 * Invitations: the only way to join Studio OS. Whoever invites someone gets a
 * link to pass on. It is shown once, works once and lasts 72 hours. Its token
 * follows the `#`, which browsers never send to a server, so it can't end up in
 * access logs. The database holds only the token's hash.
 */
const VALID_FOR_MS = 72 * 60 * 60 * 1000;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Not accepted, cancelled or expired. */
const open = () => ({ acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } });

const roleSelect = { id: true, key: true, name: true, permissions: { select: { permission: { select: { key: true } } } } } as const;
type RoleRow = { key: string; permissions: { permission: { key: string } }[] };
const permissionKeys = (role: RoleRow) => role.permissions.map(({ permission }) => permission.key);

const mayGrant = (actor: Access, role: RoleRow) => canGrantRole(actor, { key: role.key, permissions: permissionKeys(role) });

export type OpenInvitation = { id: string; email: string; expiresAt: Date; invitedBy: string; roleName: string; canCancel: boolean };

/** Call `requirePermission("users.invite")`, or check that permission, first. */
export async function listInvitations(actor: Access): Promise<OpenInvitation[]> {
  const invitations = await getDb().invitation.findMany({
    where: open(),
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    select: { id: true, email: true, expiresAt: true, invitedBy: { select: { name: true } }, role: { select: roleSelect } },
  });
  return invitations.map(({ role, invitedBy, ...invitation }) => ({ ...invitation, invitedBy: invitedBy.name, roleName: role.name, canCancel: mayGrant(actor, role) }));
}

/** Creates an invitation and returns its link, which can't be shown again. Cancels any earlier one for the same email. */
export const createInvitation = (email: string, roleKey: string) =>
  changeAccounts("users.invite", "invitation.created", async ({ tx, actor, audit }) => {
    const role = await assertCanGrant(tx, actor, roleKey);
    if (await tx.user.findUnique({ where: { email }, select: { id: true } })) throw new NothingChanged("Someone with this email already has an account.");

    const earlier = await tx.invitation.findMany({ where: { email, ...open() }, select: { id: true, role: { select: roleSelect } } });
    for (const invitation of earlier) {
      // Otherwise a Founder could cancel a Super Admin's invitation by replacing it.
      if (!mayGrant(actor, invitation.role)) throw new ForbiddenError("cannot-cancel-invitation", { type: "invitation", id: invitation.id });
      await tx.invitation.update({ where: { id: invitation.id }, data: { revokedAt: new Date(), revokedById: actor.userId }, select: { id: true } });
      await audit({ action: "invitation.revoked", target: { type: "invitation", id: invitation.id }, details: { reason: "replaced" } });
    }

    const token = randomBytes(32).toString("base64url");
    const { id } = await tx.invitation.create({
      data: { email, roleId: role.id, invitedById: actor.userId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + VALID_FOR_MS) },
      select: { id: true },
    });
    await audit({ action: "invitation.created", target: { type: "invitation", id }, details: { role: role.key } });
    return { id, link: new URL(`/admin/invite#${token}`, studioEnv().BETTER_AUTH_URL).href };
  });

export const cancelInvitation = (id: string) =>
  changeAccounts("users.invite", "invitation.revoked", async ({ tx, actor, audit }) => {
    const invitation = await tx.invitation.findFirst({ where: { id, ...open() }, select: { role: { select: roleSelect } } });
    if (!invitation) throw new NothingChanged("This invitation has already been used, cancelled or expired.");
    if (!mayGrant(actor, invitation.role)) throw new ForbiddenError("cannot-cancel-invitation", { type: "invitation", id });
    await tx.invitation.update({ where: { id }, data: { revokedAt: new Date(), revokedById: actor.userId }, select: { id: true } });
    await audit({ action: "invitation.revoked", target: { type: "invitation", id }, details: { reason: "cancelled" } });
  });

/**
 * The open invitation for this token, if the person who sent it could still
 * send it today: active, allowed to invite, and allowed to give out the role.
 */
async function findInvitation(db: Db, token: string) {
  const found = await db.invitation.findFirst({
    where: { tokenHash: hashToken(token), ...open() },
    select: {
      id: true,
      email: true,
      role: { select: roleSelect },
      invitedBy: { select: { id: true, status: true, roles: { select: { role: { select: roleSelect } } } } },
    },
  });
  if (!found) return null;
  const roles = found.invitedBy.roles.map(({ role }) => role);
  const inviter: Access = { userId: found.invitedBy.id, roles: new Set(roles.map(({ key }) => key)), permissions: new Set(roles.flatMap(permissionKeys)) };
  const stillAllowed = found.invitedBy.status === "ACTIVE" && inviter.permissions.has("users.invite") && mayGrant(inviter, found.role);
  return { id: found.id, email: found.email, role: found.role, inviterId: inviter.userId, stillAllowed };
}

/** What the link's holder sees before joining, or null if the link doesn't work. Apply the link limit first. */
export async function readInvitation(token: string): Promise<{ email: string; roleName: string } | null> {
  const invitation = await findInvitation(getDb(), token);
  return invitation?.stillAllowed ? { email: invitation.email, roleName: invitation.role.name } : null;
}

/** Creates the account, or returns false if the link doesn't work. Apply the link limit, and check the name and password's rules, first. */
export async function acceptInvitation(token: string, name: string, password: string): Promise<boolean> {
  const db = getDb();
  const ip = await clientIp();
  // Without a working link, nobody can make the server hash passwords or wait for the lock.
  if (!(await db.invitation.count({ where: { tokenHash: hashToken(token), ...open() } }))) return false;
  const passwordHash = await hashPassword(password);

  const result = await db.$transaction(async (tx) => {
    await lockAccounts(tx);
    // Read inside the lock, so a link can't be used twice or after it was cancelled.
    const invitation = await findInvitation(tx, token);
    if (!invitation) return { joined: false };
    if (!invitation.stillAllowed) return { joined: false, refused: { id: invitation.id, reason: "inviter-lost-access" } };
    if (await tx.user.findUnique({ where: { email: invitation.email }, select: { id: true } })) return { joined: false, refused: { id: invitation.id, reason: "account-exists" } };

    const userId = await createAccount(tx, { name, email: invitation.email, passwordHash, roleId: invitation.role.id, assignedById: invitation.inviterId });
    await tx.invitation.update({ where: { id: invitation.id }, data: { acceptedAt: new Date(), acceptedUserId: userId }, select: { id: true } });
    await writeAudit(tx, { action: "invitation.accepted", outcome: "SUCCESS", actorId: userId, target: { type: "invitation", id: invitation.id }, ip });
    await writeAudit(tx, { action: "user.created", outcome: "SUCCESS", actorId: userId, target: { type: "user", id: userId }, details: { reason: "invitation", role: invitation.role.key }, ip });
    return { joined: true };
  });
  if (result.refused) await auditRefusal({ action: "invitation.accepted", actorId: null, target: { type: "invitation", id: result.refused.id }, details: { reason: result.refused.reason }, ip });
  return result.joined;
}
