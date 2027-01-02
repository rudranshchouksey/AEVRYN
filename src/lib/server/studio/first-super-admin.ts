import "server-only";
import { PERMISSIONS, type RoleKey } from "@/lib/studio/access";
import { writeAudit } from "./audit";
import { createAccount, emailSchema, hashPassword, nameSchema, passwordLimits } from "./credentials";
import { type Db, getDb, lockAccounts } from "./db";

/**
 * Creates the first Super Admin. Used only by scripts/create-super-admin.mjs,
 * which a person runs by hand; no page or server action may import it.
 */
const SUPER_ADMIN: RoleKey = "super_admin";

/** A refusal with a message that is safe to show. */
export class SetupRefused extends Error {
  override name = "SetupRefused";
}

export { emailSchema, nameSchema, passwordLimits };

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

  const { minPasswordLength, maxPasswordLength } = await passwordLimits();
  if (input.password.length < minPasswordLength || input.password.length > maxPasswordLength) throw new SetupRefused("The password's length isn't allowed.");
  const passwordHash = await hashPassword(input.password);

  await getDb().$transaction(async (tx) => {
    await lockAccounts(tx);
    // Checked again inside the lock: another run may have finished since the first check.
    const roleId = await requireNoSuperAdmin(tx);
    if (await tx.user.findUnique({ where: { email }, select: { id: true } })) throw new SetupRefused("An account with this email already exists. It was not changed.");

    // No assignedById: there is nobody to have assigned it.
    const userId = await createAccount(tx, { name, email, passwordHash, roleId });
    await writeAudit(tx, {
      action: "user.created",
      outcome: "SUCCESS",
      actorId: null,
      target: { type: "user", id: userId },
      details: { reason: "first-super-admin", role: SUPER_ADMIN },
      ip: null,
    });
  });
}
