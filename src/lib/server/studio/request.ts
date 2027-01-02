import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { studioEnv } from "./env";

/**
 * The visitor's IP address, or null when it can't be trusted. Only Vercel's own
 * header counts, and only on Vercel: anywhere else a visitor could forge it.
 */
export async function clientIp(): Promise<string | null> {
  if (!process.env.VERCEL) return null;
  const value = (await headers()).get("x-vercel-forwarded-for")?.trim() ?? "";
  // Exactly one plain address: lists and zone suffixes are refused.
  return isIP(value) && !value.includes("%") ? value : null;
}

/** The one form of an email used for lookups, storage and limits. */
export const normaliseEmail = (email: string) => email.normalize("NFKC").trim().toLowerCase();

/**
 * A stable stand-in for a personal value. It can't be reversed or guessed
 * without BETTER_AUTH_SECRET. `purpose` keeps hashes for different uses apart.
 */
export const keyedHash = (purpose: string, value: string) =>
  createHmac("sha256", studioEnv().BETTER_AUTH_SECRET).update(`studio-os:${purpose}:${value}`).digest("hex");
