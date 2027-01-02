import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

/*
 * The only Prisma config file. Scripts name it with --config so that another
 * file can never be picked up instead.
 *
 * Prisma commands use the direct address (DIRECT_URL). The running app uses the
 * pooled one (DATABASE_URL). There is no fallback between them: migrations
 * through a connection pooler can fail partway.
 */

// Prisma 7 doesn't read .env itself. Values already in the environment win.
if (existsSync(".env")) process.loadEnvFile(".env");

const directUrl = process.env.DIRECT_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Left out when unset, so `validate` and `generate` still work without a database.
  ...(directUrl ? { datasource: { url: directUrl } } : {}),
});
