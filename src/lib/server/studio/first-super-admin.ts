import "server-only";
import { z } from "zod";
import { PERMISSIONS, type RoleKey } from "@/lib/studio/access";
import { writeAudit } from "./audit";
import { getAuth } from "./auth";
import { type Db, getDb, lockAccounts } from "./db";
import { normaliseEmail } from "./request";

/**
 * Creates the first Super Admin. Used only by scripts/create-super-admin.mjs,
 * which a person runs by hand; no page or server action may import it.
 */
const SUPER_ADMIN: RoleKey = "super_admin";

/** A refusal with a message that is safe to show. */
export class SetupRefused extends Error {
  override name = "SetupRefused";
}

export const nameSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^\P{Cc}*$/u);

/** The same rules as the login form. */
export const emailSchema = z
  .string()
  .max(320)
  .transform(normaliseEmail)
  .pipe(z.email().max(254));

/** The password settings and functions that login uses. */
const passwords = async () => (await getAuth().$context).password;

export const passwordLimits = async () => (await passwords()).config;

/** Returns the Super Admin role's id, or refuses. Reads only. */
export async function requireNoSuperAdmin(db: Db): Promise<string> {
  const role = await db.role.findUnique({
    where: { key: SUPER_ADMIN },
    select: { id: true, permissions: { select: { permission: { select: { key: true } } } }, _count: { select: { users: true } } },
  });
  if (!role) throw new SetupRefused("The Super Admin role is missing from this database. Check that the seed has run.");
  // Deactivated holders count too: this command is not a way around a deactivation.
  if (role._count.users > 0) throw new SetupRefused("A Super Admin already exists. This command only creates the first one.");
  const granted = new Set(role.permissions.map(({ permission }) => permission.key));
  if (Object.keys(PERMISSIONS).some((key) => !granted.has(key))) throw new SetupRefused("The Super Admin role doesn't have every permission. Check that the seed has run.");
  return role.id;
}

/** Saves the account, its password, role and activity log entry together, or nothing at all. */
export async function createFirstSuperAdmin(input: { name: string; email: string; password: string }): Promise<void> {
  const name = nameSchema.parse(input.name);
  const email = emailSchema.parse(input.email);

  const { config, hash, verify } = await passwords();
  if (input.password.length < config.minPasswordLength || input.password.length > config.maxPasswordLength) throw new SetupRefused("The password's length isn't allowed.");
  const passwordHash = await hash(input.password);
  // Better to stop here than to save an account nobody can log in to.
  if (!(await verify({ hash: passwordHash, password: input.password }))) throw new SetupRefused("The password could not be checked after hashing.");

  await getDb().$transaction(async (tx) => {
    await lockAccounts(tx);
    // Checked again inside the lock: another run may have finished since the first check.
    const roleId = await requireNoSuperAdmin(tx);
    if (await tx.user.findUnique({ where: { email }, select: { id: true } })) throw new SetupRefused("An account with this email already exists. It was not changed.");

    const user = await tx.user.create({ data: { name, email, status: "ACTIVE" }, select: { id: true } });
    // Better Auth finds password logins by exactly these two values.
    await tx.account.create({ data: { userId: user.id, providerId: "credential", accountId: user.id, password: passwordHash }, select: { id: true } });
    // No assignedById: there is nobody to have assigned it.
    await tx.userRole.create({ data: { userId: user.id, roleId }, select: { id: true } });
    await writeAudit(tx, {
      action: "user.created",
      outcome: "SUCCESS",
      actorId: null,
      target: { type: "user", id: user.id },
      details: { reason: "first-super-admin", role: SUPER_ADMIN },
      ip: null,
    });
  });
}
