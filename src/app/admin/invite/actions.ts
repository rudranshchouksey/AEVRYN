"use server";

import { z } from "zod";
import { nameSchema, passwordLimits } from "@/lib/server/studio/credentials";
import { acceptInvitation, readInvitation } from "@/lib/server/studio/invitations";
import { startLinkAttempt } from "@/lib/server/studio/login-limit";

/*
 * Open to anyone with a link, so both actions check the link and a visitor
 * limit for themselves. They take FormData because Next.js prints plain
 * arguments in the development log, and a token must never appear there.
 */

export type InvitationCheck = { ok: true; email: string; roleName: string } | { ok: false; message: string };
export type JoinState = { joined?: boolean; message?: string; errors?: { name?: string; password?: string } };

/** One answer for a wrong, used, cancelled or expired link. */
const INVALID = "This invitation link doesn't work. It may have expired, been cancelled or already been used. Ask the person who invited you for a new one.";
const UNAVAILABLE = "Studio OS isn't available right now. Try again in a few minutes.";

const tokenSchema = z.string().regex(/^[\w-]{43}$/);

function report(event: string, error: unknown) {
  // The kind of error only: its message could contain connection details.
  console.error(JSON.stringify({ event, kind: error instanceof Error ? error.name : "unknown" }));
}

const tooMany = (retryAfterSeconds: number) => {
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
};

export async function checkInvitation(formData: FormData): Promise<InvitationCheck> {
  const token = tokenSchema.safeParse(formData instanceof FormData ? formData.get("token") : null);
  if (!token.success) return { ok: false, message: INVALID };
  try {
    const wait = await startLinkAttempt();
    if (wait) return { ok: false, message: tooMany(wait) };
    const invitation = await readInvitation(token.data);
    return invitation ? { ok: true, ...invitation } : { ok: false, message: INVALID };
  } catch (error) {
    report("studio.invitation_check_error", error);
    return { ok: false, message: UNAVAILABLE };
  }
}

export async function join(formData: FormData): Promise<JoinState> {
  const field = (key: string) => (formData instanceof FormData ? formData.get(key) : null);
  const token = tokenSchema.safeParse(field("token"));
  if (!token.success) return { message: INVALID };
  try {
    const { minPasswordLength, maxPasswordLength } = await passwordLimits();
    const name = nameSchema.safeParse(field("name"));
    const password = z.string().min(minPasswordLength).max(maxPasswordLength).safeParse(field("password"));
    if (!name.success || !password.success) {
      return {
        errors: {
          name: name.success ? undefined : "Enter your name (up to 100 characters).",
          password: password.success ? undefined : `Choose a password of ${minPasswordLength} to ${maxPasswordLength} characters.`,
        },
      };
    }
    const wait = await startLinkAttempt();
    if (wait) return { message: tooMany(wait) };
    return (await acceptInvitation(token.data, name.data, password.data)) ? { joined: true } : { message: INVALID };
  } catch (error) {
    report("studio.invitation_accept_error", error);
    return { message: UNAVAILABLE };
  }
}
