import "server-only";
import { z } from "zod";

/**
 * Studio OS settings. Read on first use rather than at startup, so the public
 * site builds and runs without them. Problems list setting names, never values.
 */
const isLocal = (url: URL) => !process.env.VERCEL && (url.hostname === "localhost" || url.hostname === "127.0.0.1");

const parseUrl = (value: string) => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

const schema = z.object({
  DATABASE_URL: z.string("is missing").refine((value) => {
    const url = parseUrl(value);
    return url !== null && /^postgres(ql)?:$/.test(url.protocol) && url.hostname !== "" && url.pathname.length > 1;
  }, "must be a PostgreSQL address"),
  BETTER_AUTH_SECRET: z.string("is missing").min(32, "must be at least 32 characters"),
  // Only the origin: login cookies are marked Secure when it is https.
  BETTER_AUTH_URL: z
    .string("is missing")
    .refine((value) => {
      const url = parseUrl(value);
      return url !== null && url.pathname === "/" && !url.search && !url.hash && (url.protocol === "https:" || (url.protocol === "http:" && isLocal(url)));
    }, "must be an https address without a path (http is allowed only on localhost)")
    .transform((value) => new URL(value).origin),
});

export type StudioEnv = z.infer<typeof schema>;

/** For pages that say "not configured" instead of failing. */
export function inspectStudioEnv(): { ok: true; env: StudioEnv } | { ok: false; problems: string[] } {
  const { DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL } = process.env;
  const result = schema.safeParse({
    // A blank line in .env counts as missing.
    DATABASE_URL: DATABASE_URL || undefined,
    BETTER_AUTH_SECRET: BETTER_AUTH_SECRET || undefined,
    BETTER_AUTH_URL: BETTER_AUTH_URL || undefined,
  });
  if (result.success) return { ok: true, env: result.data };
  return { ok: false, problems: result.error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`) };
}

export function studioEnv(): StudioEnv {
  const result = inspectStudioEnv();
  if (!result.ok) throw new Error(`Studio OS is not configured: ${result.problems.join("; ")}`);
  return result.env;
}
