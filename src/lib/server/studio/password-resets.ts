import "server-only";
import { canManageAccount } from "@/lib/studio/access";
import { assertCanManage, changeAccounts, readActiveUser } from "./access";
import { NothingChanged, revokeAllAccess } from "./accounts";
import { auditRefusal, writeAudit } from "./audit";
import { hashPassword } from "./credentials";
import { type Db, getDb, lockAccounts } from "./db";
import { hashToken, linkTo, newToken } from "./links";
import { clearLoginFailures } from "./login-limit";
import { clientIp } from "./request";

/**
 * Password resets. Someone who may manage the account creates a link and passes
 * it on. It is shown once, works once and lasts 30 minutes. Better Auth has its
 * own reset, but it can't save the change and its activity log entry together.
 *
 * In `verifications`, `identifier` holds the token's hash and `value` holds the
 * account's id followed by the id of whoever created the link.
 */
const VALID_FOR_MS = 30 * 60 * 1000;

const unexpired = (token: string) => ({ identifier: `reset:${hashToken(token)}`, expiresAt: { gt: new Date() } });

/** Returns the link, which can't be shown again. Cancels any earlier one for the same person. */
export const createResetLink = (userId: string) =>
  changeAccounts("users.manage", "user.password_reset_issued", async ({ tx, actor, audit }) => {
    await assertCanManage(tx, actor, userId);
    if (!(await tx.user.count({ where: { id: userId, status: "ACTIVE" } }))) throw new NothingChanged("This account is deactivated. Reactivate it first.");

    const token = newToken();
    await tx.verification.deleteMany({ where: { value: { startsWith: userId } } });
    await tx.verification.create({ data: { identifier: `reset:${hashToken(token)}`, value: `${userId}:${actor.userId}`, expiresAt: new Date(Date.now() + VALID_FOR_MS) }, select: { id: true } });
    await audit({ action: "user.password_reset_issued", target: { type: "user", id: userId } });
    return linkTo("/admin/reset", token);
  });

/**
 * The account this token is for, if it is active and the link's creator could
 * still create the link today. Otherwise a Founder's link for a team member
 * would still work after that person became a Super Admin.
 */
async function findReset(db: Db, token: string) {
  const found = await db.verification.findFirst({ where: unexpired(token), select: { value: true } });
  if (!found) return null;
  const [userId, creatorId] = found.value.split(":");
  const user = await readActiveUser(db, userId);
  const creator = await readActiveUser(db, creatorId);
  return { userId, user: user && creator && canManageAccount(creator, user) ? user : null };
}

/** The email shown to the link's holder, or null if the link doesn't work. Apply the link limit first. */
export async function readReset(token: string): Promise<{ email: string } | null> {
  const user = (await findReset(getDb(), token))?.user;
  return user ? { email: user.email } : null;
}

/** Sets the password and ends every session, or returns false if the link doesn't work. Apply the link limit, and check the password's rules, first. */
export async function resetPassword(token: string, password: string): Promise<boolean> {
  const db = getDb();
  const ip = await clientIp();
  // Without a working link, nobody can make the server hash passwords or wait for the lock.
  if (!(await db.verification.count({ where: unexpired(token) }))) return false;
  const passwordHash = await hashPassword(password);

  const result = await db.$transaction(async (tx) => {
    await lockAccounts(tx);
    // Read inside the lock, so a link can't be used twice or after it was cancelled.
    const reset = await findReset(tx, token);
    if (!reset) return { done: false };
    const { userId, user } = reset;
    if (!user) return { done: false, refusedFor: userId };

    const { count } = await tx.account.updateMany({ where: { userId, providerId: "credential" }, data: { password: passwordHash } });
    if (count !== 1) throw new Error("Expected one password login for this account");
    // Also deletes this link.
    const sessions = await revokeAllAccess(tx, userId);
    await writeAudit(tx, { action: "user.password_reset", outcome: "SUCCESS", actorId: userId, target: { type: "user", id: userId }, details: { sessions }, ip });
    return { done: true, email: user.email };
  });

  if (result.refusedFor) await auditRefusal({ action: "user.password_reset", actorId: null, target: { type: "user", id: result.refusedFor }, details: { reason: "link-not-allowed" }, ip });
  // Wrong guesses at the old password shouldn't stop them from using the new one.
  if (result.email) clearLoginFailures(result.email);
  return result.done;
}
