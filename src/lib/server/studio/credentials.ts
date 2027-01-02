import "server-only";
import { z } from "zod";
import { getAuth } from "./auth";
import type { Db } from "./db";
import { normaliseEmail } from "./request";

/** The rules for a person's name, email and password, and the one way to save a new account. */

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

/** Hashes a new password the way login expects. Check its length first. */
export async function hashPassword(password: string): Promise<string> {
  const { hash, verify } = await passwords();
  const passwordHash = await hash(password);
  // Better to stop here than to save an account nobody can log in to.
  if (!(await verify({ hash: passwordHash, password }))) throw new Error("The password could not be checked after hashing.");
  return passwordHash;
}

/** Saves an active account with its password and one role. Call it inside a transaction that holds the account lock. */
export async function createAccount(tx: Db, person: { name: string; email: string; passwordHash: string; roleId: string; assignedById?: string }): Promise<string> {
  const { id } = await tx.user.create({ data: { name: person.name, email: person.email, status: "ACTIVE" }, select: { id: true } });
  // Better Auth finds password logins by exactly these two values.
  await tx.account.create({ data: { userId: id, providerId: "credential", accountId: id, password: person.passwordHash }, select: { id: true } });
  await tx.userRole.create({ data: { userId: id, roleId: person.roleId, assignedById: person.assignedById }, select: { id: true } });
  return id;
}
