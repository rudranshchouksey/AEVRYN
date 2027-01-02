import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "./db";
import { studioEnv } from "./env";

/**
 * Better Auth checks passwords and keeps sessions. Roles, invitations, login
 * limits and the audit log are ours.
 *
 * Call it only from the server, through `getAuth().api`. Never add a route
 * handler for it: that would publish sign-up, delete-user and some 30 other
 * endpoints. Its built-in rate limiter covers only those endpoints, so server
 * actions must apply our own login limits first.
 */
function createAuth() {
  const env = studioEnv();
  const db = getDb();

  return betterAuth({
    appName: "AEVRYN Studio OS",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: prismaAdapter(db, { provider: "postgresql", transaction: true }),
    telemetry: { enabled: false },
    rateLimit: { enabled: false },

    emailAndPassword: {
      enabled: true,
      // Accounts come only from invitations.
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 30 * 60,
      revokeSessionsOnPasswordReset: true,
    },

    // Reset tokens are stored only as hashes.
    verification: { storeIdentifier: "hashed" },

    session: {
      // A fixed 12 hours: never extended, and always read from the database.
      expiresIn: 12 * 60 * 60,
      disableSessionRefresh: true,
      cookieCache: { enabled: false },
    },

    databaseHooks: {
      session: {
        create: {
          // Returning false stops the session from being created.
          before: async (session) => {
            const user = await db.user.findUnique({ where: { id: session.userId }, select: { status: true } });
            if (user?.status !== "ACTIVE") return false;
          },
        },
      },
    },

    advanced: {
      // PostgreSQL generates the ids.
      database: { generateId: "uuid" },
      cookiePrefix: "aevryn-studio",
      useSecureCookies: env.BETTER_AUTH_URL.startsWith("https://"),
      // The cookie is sent only to /admin, never to public pages.
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax", path: "/admin" },
      // Only Vercel sets this header itself; anywhere else a visitor could forge it.
      ipAddress: process.env.VERCEL ? { ipAddressHeaders: ["x-vercel-forwarded-for"] } : { disableIpTracking: true },
    },

    // Must stay last: it writes Better Auth's cookies from server actions.
    plugins: [nextCookies()],
  });
}

type Auth = ReturnType<typeof createAuth>;
let auth: Auth | undefined;

/** Created on first use, so the public site never needs Studio OS settings. */
export function getAuth(): Auth {
  return (auth ??= createAuth());
}
