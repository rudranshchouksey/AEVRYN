"use server";

import { z } from "zod";
import { passwordLimits } from "@/lib/server/studio/credentials";
import { reportError, tokenSchema, tooManyAttempts, UNAVAILABLE } from "@/lib/server/studio/links";
import { startLinkAttempt } from "@/lib/server/studio/login-limit";
import { readReset, resetPassword } from "@/lib/server/studio/password-resets";

/*
 * Open to anyone with a link, so both actions check the link and a visitor
 * limit for themselves. They take FormData because Next.js prints plain
 * arguments in the development log, and a token must never appear there.
 */

export type ResetCheck = { ok: true; email: string } | { ok: false; message: string };
export type ResetState = { done?: boolean; message?: string; error?: string };

/** One answer for a wrong, used, cancelled or expired link. */
const INVALID = "This password reset link doesn't work. It may have expired, been replaced or already been used. Ask the person who sent it for a new one.";

export async function checkReset(formData: FormData): Promise<ResetCheck> {
  const token = tokenSchema.safeParse(formData instanceof FormData ? formData.get("token") : null);
  if (!token.success) return { ok: false, message: INVALID };
  try {
    const wait = await startLinkAttempt();
    if (wait) return { ok: false, message: tooManyAttempts(wait) };
    const reset = await readReset(token.data);
    return reset ? { ok: true, ...reset } : { ok: false, message: INVALID };
  } catch (error) {
    reportError("studio.reset_check_error", error);
    return { ok: false, message: UNAVAILABLE };
  }
}

export async function saveNewPassword(formData: FormData): Promise<ResetState> {
  const field = (key: string) => (formData instanceof FormData ? formData.get(key) : null);
  const token = tokenSchema.safeParse(field("token"));
  if (!token.success) return { message: INVALID };
  try {
    const { minPasswordLength, maxPasswordLength } = await passwordLimits();
    const password = z.string().min(minPasswordLength).max(maxPasswordLength).safeParse(field("password"));
    if (!password.success) return { error: `Choose a password of ${minPasswordLength} to ${maxPasswordLength} characters.` };
    const wait = await startLinkAttempt();
    if (wait) return { message: tooManyAttempts(wait) };
    return (await resetPassword(token.data, password.data)) ? { done: true } : { message: INVALID };
  } catch (error) {
    reportError("studio.reset_error", error);
    return { message: UNAVAILABLE };
  }
}
