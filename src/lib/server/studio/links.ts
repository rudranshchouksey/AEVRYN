import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { studioEnv } from "./env";

/**
 * Secret links, for invitations and password resets. The token follows the `#`,
 * which browsers never send to a server, so it can't end up in access logs. The
 * database holds only its hash.
 */
export const newToken = () => randomBytes(32).toString("base64url");
export const tokenSchema = z.string().regex(/^[\w-]{43}$/);
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const linkTo = (path: "/admin/invite" | "/admin/reset", token: string) => new URL(`${path}#${token}`, studioEnv().BETTER_AUTH_URL).href;

export const UNAVAILABLE = "Studio OS isn't available right now. Try again in a few minutes.";

export function tooManyAttempts(retryAfterSeconds: number): string {
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}

/** Logs the kind of error only: its message could contain connection details. */
export function reportError(event: string, error: unknown): void {
  console.error(JSON.stringify({ event, kind: error instanceof Error ? error.name : "unknown" }));
}
