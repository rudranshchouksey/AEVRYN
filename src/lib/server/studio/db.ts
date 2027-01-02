import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { type Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { studioEnv } from "./env";

function createClient() {
  const adapter = new PrismaPg({
    connectionString: studioEnv().DATABASE_URL,
    // The driver waits forever by default. An unreachable database must fail, not hang.
    connectionTimeoutMillis: 10_000,
    // Opening a connection from outside the US takes about 3 seconds, so on a developer's computer
    // it stays open for 5 idle minutes. Vercel can pause a server at any time, so there it closes
    // after the driver's usual 10 seconds.
    idleTimeoutMillis: process.env.VERCEL ? 10_000 : 300_000,
  });
  return new PrismaClient({ adapter, errorFormat: "minimal", transactionOptions: { maxWait: 10_000, timeout: 20_000 } });
}

/** What queries accept: the client itself, or an open transaction. */
export type Db = Prisma.TransactionClient;

/** Any fixed number works, as long as nothing else in this database uses it. */
const ACCOUNT_LOCK = 7_316_482;

/**
 * Makes account changes run one at a time. Call it first inside a transaction;
 * the lock is released when that transaction ends, however it ends.
 */
export async function lockAccounts(tx: Db): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(${ACCOUNT_LOCK}::bigint)`;
}

// In development, modules reload on every edit; reusing one client avoids piling up connections.
const store = globalThis as unknown as { studioDb?: PrismaClient };

/** The Studio OS database, through the pooled address. Created on first use; public pages never call it. */
export function getDb(): PrismaClient {
  return (store.studioDb ??= createClient());
}
