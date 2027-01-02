import "server-only";
import type { Availability, CreatorCriteria, CreatorStatus } from "@/lib/studio/people";
import { PER_PAGE } from "@/lib/studio/projects";
import { Prisma } from "../../../../generated/prisma/client";
import type { StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import { RecordMissing, StaleRecord } from "./clients";
import { type Db, getDb } from "./db";
import type { CreatorInput } from "./people-input";
import type { Option } from "./projects";
import { changeWork, containing } from "./work-access";

/**
 * Creators and talent. Reading needs `creators.view`, which the caller checks.
 * Internal notes are read only for people with `creators.manage`.
 */

export type CreatorListItem = { id: string; name: string; specialty: string; status: CreatorStatus; availability: Availability | null; country: string | null; projects: number; updatedAt: string };
export type CreatorList = { criteria: CreatorCriteria; rows: CreatorListItem[]; total: number; pages: number };

// Every value below is sent separately from the query, never pasted into it.
const orders: Record<CreatorCriteria["sort"], Prisma.Sql> = {
  name: Prisma.sql`lower(c."name"), c."name", c."id"`,
  updated: Prisma.sql`c."updatedAt" DESC, c."id"`,
  newest: Prisma.sql`c."createdAt" DESC, c."id"`,
};

function matching({ search, status, availability, archived }: CreatorCriteria): Prisma.Sql {
  const rules = [archived ? Prisma.sql`c."archivedAt" IS NOT NULL` : Prisma.sql`c."archivedAt" IS NULL`];
  if (status) rules.push(Prisma.sql`c."status" = ${status}::"CreatorStatus"`);
  if (availability) rules.push(Prisma.sql`c."availability" = ${availability}::"Availability"`);
  if (search) {
    const pattern = containing(search);
    rules.push(Prisma.sql`(c."name" ILIKE ${pattern} OR c."specialty" ILIKE ${pattern} OR c."skills" ILIKE ${pattern})`);
  }
  return Prisma.join(rules, " AND ");
}

const findPage = (where: Prisma.Sql, sort: CreatorCriteria["sort"], page: number) =>
  getDb().$queryRaw<(Omit<CreatorListItem, "updatedAt"> & { updatedAt: Date })[]>`
    SELECT c."id"::text AS "id", c."name", c."specialty", c."status"::text AS "status", c."availability"::text AS "availability", c."country", c."updatedAt",
           (SELECT count(*)::int FROM "collaborations" l WHERE l."creatorId" = c."id" AND l."removedAt" IS NULL) AS "projects"
    FROM "creators" c WHERE ${where} ORDER BY ${orders[sort]} LIMIT ${PER_PAGE}::int OFFSET ${(page - 1) * PER_PAGE}::int`;

export async function listCreators(criteria: CreatorCriteria): Promise<CreatorList> {
  const where = matching(criteria);
  const [[count], found] = await Promise.all([getDb().$queryRaw<{ total: number }[]>`SELECT count(*)::int AS "total" FROM "creators" c WHERE ${where}`, findPage(where, criteria.sort, criteria.page)]);
  const total = count?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(criteria.page, pages);
  const rows = page === criteria.page ? found : await findPage(where, criteria.sort, page);
  return { criteria: { ...criteria, page }, rows: rows.map((row) => ({ ...row, updatedAt: row.updatedAt.toISOString() })), total, pages };
}

export async function getCreator(access: StudioAccess, id: string) {
  const creator = await getDb().creator.findUnique({ where: { id }, omit: { notes: !access.permissions.has("creators.manage") } });
  return creator && { ...creator, notes: creator.notes ?? null };
}

export const findCreatorOptions = async (search: string): Promise<Option[]> =>
  (
    await getDb().creator.findMany({
      where: { archivedAt: null, name: search ? { contains: search.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" } : undefined },
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      take: 10,
      select: { id: true, name: true, specialty: true },
    })
  ).map(({ id, name, specialty }) => ({ id, name: `${name} (${specialty})` }));

/* ── Changing ────────────────────────────────────────────────────────── */

/** Holds the row until the transaction ends, so changes to one creator run one at a time. */
async function lockCreator(tx: Db, id: string) {
  await tx.$queryRaw`SELECT 1 AS "locked" FROM "creators" WHERE "id" = ${id}::uuid FOR UPDATE`;
  const creator = await tx.creator.findUnique({ where: { id } });
  if (!creator) throw new RecordMissing();
  return creator;
}

async function saveCreator(tx: Db, id: string, version: number, data: Omit<Prisma.CreatorUncheckedUpdateManyInput, "id" | "version">): Promise<void> {
  const { count } = await tx.creator.updateMany({ where: { id, version }, data: { ...data, version: { increment: 1 } } });
  if (!count) throw new StaleRecord();
}

export const createCreator = (input: CreatorInput) =>
  changeWork("creators.manage", "creator.created", async ({ tx, audit }) => {
    const { id } = await tx.creator.create({ data: input, select: { id: true } });
    await audit({ action: "creator.created", target: { type: "creator", id } });
    return id;
  });

const fieldNames = ["name", "specialty", "status", "availability", "email", "phone", "country", "links", "skills", "notes"] as const;

export const updateCreator = (id: string, version: number, input: CreatorInput) =>
  changeWork("creators.manage", "creator.updated", async ({ tx, audit }) => {
    const creator = await lockCreator(tx, id);
    if (creator.version !== version) throw new StaleRecord();
    if (creator.archivedAt) throw new NothingChanged("This creator is archived. Restore them first.");
    // As text, because links are a list.
    const fields = fieldNames.filter((field) => String(creator[field] ?? "") !== String(input[field] ?? ""));
    if (!fields.length) throw new NothingChanged("There are no changes to save.");
    await saveCreator(tx, id, version, input);
    await audit({ action: "creator.updated", target: { type: "creator", id }, details: { fields } });
  });

export const setCreatorArchived = (id: string, version: number, archive: boolean) => {
  const action = archive ? "creator.archived" : "creator.restored";
  return changeWork("creators.manage", action, async ({ tx, audit }) => {
    const creator = await lockCreator(tx, id);
    if ((creator.archivedAt !== null) === archive) throw new NothingChanged(archive ? "This creator is already archived." : "This creator isn't archived.");
    await saveCreator(tx, id, version, { archivedAt: archive ? new Date() : null });
    await audit({ action, target: { type: "creator", id } });
  });
};
