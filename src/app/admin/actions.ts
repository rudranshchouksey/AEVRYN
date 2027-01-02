"use server";

import { isAPIError } from "better-auth/api";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAccess } from "@/lib/server/studio/access";
import { writeAudit } from "@/lib/server/studio/audit";
import { getAuth } from "@/lib/server/studio/auth";
import { getDb } from "@/lib/server/studio/db";
import { startLoginAttempt } from "@/lib/server/studio/login-limit";
import { clientIp, keyedHash, normaliseEmail } from "@/lib/server/studio/request";

export type LoginState = { message?: string; errors?: { email?: string; password?: string } };

/** One answer for an unknown email, a wrong password and an inactive account. */
const WRONG: LoginState = { message: "That email and password don't match an active account." };
const UNAVAILABLE: LoginState = { message: "Login isn't available right now. Try again in a few minutes." };

const loginSchema = z.object({
  email: z
    .string()
    .max(320)
    .transform(normaliseEmail)
    .pipe(z.email().max(254)),
  password: z.string().min(1).max(128),
});

/** Deletes the login cookie. Its own settings are reused, or the browser would ignore the request. */
async function clearLoginCookie() {
  const { name, attributes } = (await getAuth().$context).authCookies.sessionToken;
  (await cookies()).set(name, "", { httpOnly: true, sameSite: "lax", secure: attributes.secure, path: attributes.path, maxAge: 0 });
}

/** Checks one login. Returns null once the person is signed in. */
async function attemptLogin(email: string, password: string): Promise<LoginState | null> {
  const db = getDb();
  const ip = await clientIp();

  const attempt = await startLoginAttempt(email);
  const emailHash = keyedHash("email", attempt.email);
  if (!attempt.allowed) {
    if (attempt.justBlocked) await writeAudit(db, { action: "auth.login", outcome: "DENIED", actorId: null, details: { reason: "too-many-attempts", emailHash }, ip });
    const minutes = Math.ceil(attempt.retryAfterSeconds / 60);
    return { message: `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.` };
  }

  const auth = getAuth();
  let signedIn: { token: string; user: { id: string } };
  try {
    // Also refuses inactive accounts: see databaseHooks in auth.ts.
    signedIn = await auth.api.signInEmail({ body: { email: attempt.email, password }, headers: await headers() });
  } catch (error) {
    // Anything but a refusal, such as a database failure, is not a wrong password.
    if (!isAPIError(error) || error.status !== "UNAUTHORIZED") throw error;
    const reason = error.body?.code === "FAILED_TO_CREATE_SESSION" ? "account-not-active" : "wrong-email-or-password";
    await writeAudit(db, { action: "auth.login", outcome: "FAILURE", actorId: null, details: { reason, emailHash }, ip });
    return WRONG;
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.user.update({ where: { id: signedIn.user.id }, data: { lastLoginAt: new Date() }, select: { id: true } });
      await writeAudit(tx, { action: "auth.login", outcome: "SUCCESS", actorId: signedIn.user.id, ip });
    });
  } catch (error) {
    // A login that can't be recorded is refused: take the cookie back, then end the session.
    await clearLoginCookie();
    await db.session.deleteMany({ where: { token: signedIn.token } });
    throw error;
  }
  attempt.succeeded();
  return null;
}

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const input = loginSchema.safeParse(formData instanceof FormData ? { email: formData.get("email"), password: formData.get("password") } : {});
  if (!input.success) {
    const invalid = new Set(input.error.issues.map((issue) => issue.path[0]));
    return {
      errors: {
        email: invalid.has("email") ? "Enter your email address, like name@example.com." : undefined,
        password: invalid.has("password") ? "Enter your password (up to 128 characters)." : undefined,
      },
    };
  }

  try {
    if (!(await getAccess())) {
      const refused = await attemptLogin(input.data.email, input.data.password);
      if (refused) return refused;
    }
  } catch (error) {
    // The kind of error only: its message could contain connection details.
    console.error(JSON.stringify({ event: "studio.login_error", kind: error instanceof Error ? error.name : "unknown" }));
    return UNAVAILABLE;
  }
  redirect("/admin/dashboard");
}

/**
 * Ends this session in the database and records it, together. If that fails it
 * throws and the error page says so, rather than pretending the person is out.
 * The browser then reloads at the login page: see LogoutForm.
 */
export async function logout(): Promise<void> {
  const access = await getAccess();
  if (access) {
    const ip = await clientIp();
    await getDb().$transaction(async (tx) => {
      const { count } = await tx.session.deleteMany({ where: { id: access.sessionId } });
      // Nothing to record if another tab already logged out.
      if (count) await writeAudit(tx, { action: "auth.logout", outcome: "SUCCESS", actorId: access.userId, ip });
    });
    await clearLoginCookie();
  } else {
    // Clears the cookie, and the session of an account that is no longer active.
    await getAuth().api.signOut({ headers: await headers() });
  }
}
