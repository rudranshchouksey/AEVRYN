/**
 * Adds the approved roles, permissions and the links between them, taken from
 * src/lib/studio/access.ts. It never creates users and never deletes anything.
 *
 *   npm run db:seed              preview only, never connects
 *   npm run db:seed -- --apply   writes to the database in DIRECT_URL
 *
 * Safe to run again: records are matched by `key`, so their ids never change.
 * Run `npm run db:generate` first.
 */
import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import { PERMISSIONS, ROLES } from "../src/lib/studio/access.ts";

const permissions = Object.entries(PERMISSIONS).map(([key, description]) => ({ key, description }));
const roles = Object.entries(ROLES).map(([key, role]) => ({ key, ...role }));
const linkCount = roles.reduce((total, role) => total + role.permissions.length, 0);

// The approved totals. If access.ts changes, this stops until they are reviewed and updated.
if (roles.length !== 6 || permissions.length !== 17 || linkCount !== 54) {
  throw new Error(`Expected 6 roles, 17 permissions and 54 links; access.ts has ${roles.length}, ${permissions.length} and ${linkCount}.`);
}

if (!process.argv.includes("--apply")) {
  console.log(`Preview only. Would ensure ${roles.length} roles, ${permissions.length} permissions and ${linkCount} links:`);
  for (const role of roles) console.log(`- ${role.name} (${role.key}): ${role.permissions.join(", ")}`);
  process.exit(0);
}

if (existsSync(".env")) process.loadEnvFile(".env");
const connectionString = process.env.DIRECT_URL;
if (!connectionString) throw new Error("DIRECT_URL is not set.");

const target = new URL(connectionString);
console.log(`Seeding ${target.pathname.slice(1)} on ${target.hostname}`);

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  // One transaction: either everything is added or nothing is.
  const result = await prisma.$transaction(
    async (tx) => {
      const permissionIds = new Map();
      for (const { key, description } of permissions) {
        const row = await tx.permission.upsert({ where: { key }, create: { key, description }, update: { description } });
        permissionIds.set(key, row.id);
      }

      const links = [];
      for (const { key, name, description, permissions: granted } of roles) {
        const row = await tx.role.upsert({ where: { key }, create: { key, name, description }, update: { name, description } });
        for (const permission of granted) links.push({ roleId: row.id, permissionId: permissionIds.get(permission) });
      }

      // Existing links are left as they are.
      const added = await tx.rolePermission.createMany({ data: links, skipDuplicates: true });

      return {
        roles: await tx.role.count(),
        permissions: await tx.permission.count(),
        links: await tx.rolePermission.count(),
        linksAdded: added.count,
      };
    },
    // Each query crosses to the US and back, so allow more than the default 5 seconds.
    { maxWait: 20_000, timeout: 60_000 },
  );

  console.log(`Done. Database now has ${result.roles} roles, ${result.permissions} permissions and ${result.links} links (${result.linksAdded} new).`);
  if (result.roles !== roles.length || result.permissions !== permissions.length || result.links !== linkCount) {
    console.warn("The totals differ from access.ts, so the database holds extra records. Nothing was removed.");
  }
} catch (error) {
  // The full error can contain connection details, so show only its type and code.
  console.error(`Seeding failed: ${error?.name ?? "Error"} ${error?.code ?? ""}. It is safe to run again.`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
