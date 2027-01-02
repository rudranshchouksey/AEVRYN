import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../../../generated/prisma/client";
import { studioEnv } from "./env";

function createClient() {
  const adapter = new PrismaPg({
    connectionString: studioEnv().DATABASE_URL,
    // The driver waits forever by default. An unreachable database must fail, not hang.
    connectionTimeoutMillis: 10_000,
  });
  return new PrismaClient({ adapter, errorFormat: "minimal", transactionOptions: { maxWait: 10_000, timeout: 20_000 } });
}

// In development, modules reload on every edit; reusing one client avoids piling up connections.
const store = globalThis as unknown as { studioDb?: PrismaClient };

/** The Studio OS database, through the pooled address. Created on first use; public pages never call it. */
export function getDb(): PrismaClient {
  return (store.studioDb ??= createClient());
}
