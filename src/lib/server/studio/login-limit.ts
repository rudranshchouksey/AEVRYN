import "server-only";
import { isIPv4 } from "node:net";
import { after } from "next/server";
import { type Db, getDb } from "./db";
import { clientIp, keyedHash, normaliseEmail } from "./request";

/**
 * Login limits, kept in the database so every server shares them:
 *
 *  - 10 attempts per IP address,
 *  - 5 failures per account, whether or not the account exists,
 *  - 20 attempts shared by everyone when there is no trusted IP.
 *
 * Invitation and reset links have their own limit: 30 uses per IP address, or 60 shared.
 *
 * Each covers 15 minutes from the first attempt. Addresses and emails are
 * stored only as keyed hashes. If the database can't be reached this throws,
 * and the login must be refused.
 */
const WINDOW_MS = 15 * 60 * 1000;
const PER_IP = 10;
const PER_ACCOUNT = 5;
const SHARED = 20;
const LINKS_PER_IP = 30;
const LINKS_SHARED = 60;

/** One home or office usually holds a whole IPv6 /64, so count it as one visitor. */
function network(ip: string): string {
  if (isIPv4(ip)) return ip;
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  // The URL parser gives every spelling of an address the same short form.
  const [start, end] = new URL(`http://[${ip}]`).hostname.slice(1, -1).split("::");
  const groups = (part: string | undefined) => (part ? part.split(":") : []);
  const head = groups(start);
  const tail = groups(end);
  const all = end === undefined ? head : [...head, ...Array<string>(8 - head.length - tail.length).fill("0"), ...tail];
  return `${all.slice(0, 4).join(":")}::/64`;
}

type Count = {
  /** Milliseconds until another attempt is allowed; 0 if this one is. */
  wait: number;
  /** True only for the attempt that first went over the limit. */
  justBlocked: boolean;
};

/** Counts one attempt in a single statement, so simultaneous attempts can't slip past. */
async function count(db: Db, key: string, limit: number): Promise<Count> {
  const now = Date.now();
  const expired = now - WINDOW_MS;
  // `lastRequest` holds the start of the window here.
  const [row] = await db.$queryRaw<{ count: number; lastRequest: bigint }[]>`
    INSERT INTO "rate_limits" ("key", "count", "lastRequest") VALUES (${key}, 1, ${now}::bigint)
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "rate_limits"."lastRequest" <= ${expired}::bigint THEN 1 ELSE "rate_limits"."count" + 1 END,
      "lastRequest" = CASE WHEN "rate_limits"."lastRequest" <= ${expired}::bigint THEN ${now}::bigint ELSE "rate_limits"."lastRequest" END
    RETURNING "count", "lastRequest"`;
  if (!row) throw new Error("Login limit could not be read");
  return {
    wait: row.count <= limit ? 0 : Math.max(1, Number(row.lastRequest) + WINDOW_MS - now),
    justBlocked: row.count === limit + 1,
  };
}

/**
 * Removes counters once the response has been sent, so nobody waits for it. If
 * it fails, old counters simply stay a little longer, which is the strict side.
 */
function removeLater(db: Db, where: Parameters<Db["rateLimit"]["deleteMany"]>[0]) {
  after(async () => {
    try {
      await db.rateLimit.deleteMany(where);
    } catch {
      console.error(JSON.stringify({ event: "studio.login_limit_cleanup_failed" }));
    }
  });
}

/** Finished windows are no longer needed. */
const removeFinished = (db: Db) => removeLater(db, { where: { lastRequest: { lte: BigInt(Date.now() - WINDOW_MS) } } });

/** Call before looking up a link's token. Returns 0 if allowed, or the seconds to wait. */
export async function startLinkAttempt(): Promise<number> {
  const db = getDb();
  const ip = await clientIp();
  const { wait } = ip ? await count(db, `link:ip:${keyedHash("link-ip", network(ip))}`, LINKS_PER_IP) : await count(db, "link:shared", LINKS_SHARED);
  if (!wait) removeFinished(db);
  return Math.ceil(wait / 1000);
}

const accountKey = (email: string) => `login:account:${keyedHash("login-account", email)}`;

/** Call after a password reset. `email` must come from the database. */
export const clearLoginFailures = (email: string) => removeLater(getDb(), { where: { key: accountKey(email) } });

export type LoginAttempt =
  | {
      allowed: true;
      /** Sign in with exactly this address: it is the one that was counted. */
      email: string;
      /** Call once the login has fully succeeded. Clears this account's failures. */
      succeeded: () => void;
    }
  | {
      allowed: false;
      email: string;
      retryAfterSeconds: number;
      /** Record only these in the activity log, so blocked attempts can't flood it. */
      justBlocked: boolean;
    };

/**
 * Call before checking a password. The attempt counts as a failure until
 * `succeeded` is called, so many guesses sent at once are still limited. The
 * answer is the same for real and unknown accounts.
 */
export async function startLoginAttempt(rawEmail: string): Promise<LoginAttempt> {
  const db = getDb();
  const email = normaliseEmail(rawEmail);
  const ip = await clientIp();

  // The visitor comes first: once blocked, they can't use up someone else's account limit.
  let result = ip ? await count(db, `login:ip:${keyedHash("login-ip", network(ip))}`, PER_IP) : await count(db, "login:shared", SHARED);
  if (!result.wait) result = await count(db, accountKey(email), PER_ACCOUNT);
  if (result.wait) return { allowed: false, email, retryAfterSeconds: Math.ceil(result.wait / 1000), justBlocked: result.justBlocked };

  removeFinished(db);

  return {
    allowed: true,
    email,
    succeeded: () => clearLoginFailures(email),
  };
}
