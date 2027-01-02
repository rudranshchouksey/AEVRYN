import "server-only";
import { PER_PAGE } from "@/lib/studio/projects";
import type { Stage } from "@/lib/studio/clients";
import type { PartnerCriteria } from "@/lib/studio/people";
import { Prisma } from "../../../../generated/prisma/client";
import type { StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import type { ClientInput, ContactInput } from "./client-input";
import { assertCanOwn, assertNotArchived, changedFields, clientFields, getClient, getClientForEdit, lockClient, RecordMissing, saveClient, StaleRecord } from "./clients";
import { getDb } from "./db";
import type { PartnerProfileInput } from "./people-input";
import type { Option } from "./projects";
import { changeWork, containing, fromDay, toDay } from "./work-access";

/**
 * Partners. A partner is a client record whose relationship is Partner, so its
 * contacts, notes and archiving work exactly as in clients.ts. This file adds
 * the partner profile. Reading needs `partners.view`, which the caller checks.
 */

export type PartnerListItem = { id: string; name: string; stage: Stage; category: string | null; location: string | null; country: string | null; contact: string | null; updatedAt: string };
export type PartnerList = { criteria: PartnerCriteria; rows: PartnerListItem[]; total: number; pages: number };

// Every value below is sent separately from the query, never pasted into it.
const orders: Record<PartnerCriteria["sort"], Prisma.Sql> = {
  name: Prisma.sql`lower(c."name"), c."name", c."id"`,
  updated: Prisma.sql`c."updatedAt" DESC, c."id"`,
  newest: Prisma.sql`c."createdAt" DESC, c."id"`,
};
const from = Prisma.sql`"clients" c LEFT JOIN "partner_profiles" f ON f."clientId" = c."id"`;

function matching({ search, status, archived }: PartnerCriteria): Prisma.Sql {
  const rules = [Prisma.sql`c."relationship" = 'PARTNER'`, archived ? Prisma.sql`c."archivedAt" IS NOT NULL` : Prisma.sql`c."archivedAt" IS NULL`];
  if (status) rules.push(Prisma.sql`c."stage" = ${status}::"ClientStage"`);
  if (search) {
    const pattern = containing(search);
    rules.push(Prisma.sql`(c."name" ILIKE ${pattern} OR f."category" ILIKE ${pattern} OR f."services" ILIKE ${pattern} OR EXISTS (SELECT 1 FROM "contacts" k WHERE k."clientId" = c."id" AND k."name" ILIKE ${pattern}))`);
  }
  return Prisma.join(rules, " AND ");
}

const findPage = (where: Prisma.Sql, sort: PartnerCriteria["sort"], page: number) =>
  getDb().$queryRaw<(Omit<PartnerListItem, "updatedAt"> & { updatedAt: Date })[]>`
    SELECT c."id"::text AS "id", c."name", c."stage"::text AS "stage", f."category", f."location", c."country", k."name" AS "contact", c."updatedAt"
    FROM ${from} LEFT JOIN "contacts" k ON k."id" = c."primaryContactId"
    WHERE ${where} ORDER BY ${orders[sort]} LIMIT ${PER_PAGE}::int OFFSET ${(page - 1) * PER_PAGE}::int`;

export async function listPartners(criteria: PartnerCriteria): Promise<PartnerList> {
  const where = matching(criteria);
  const [[count], found] = await Promise.all([getDb().$queryRaw<{ total: number }[]>`SELECT count(*)::int AS "total" FROM ${from} WHERE ${where}`, findPage(where, criteria.sort, criteria.page)]);
  const total = count?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(criteria.page, pages);
  const rows = page === criteria.page ? found : await findPage(where, criteria.sort, page);
  return { criteria: { ...criteria, page }, rows: rows.map((row) => ({ ...row, updatedAt: row.updatedAt.toISOString() })), total, pages };
}

const noProfile = { category: null, location: null, services: null, startedOn: null };

async function readProfile(clientId: string): Promise<PartnerProfileInput> {
  const found = await getDb().partnerProfile.findUnique({ where: { clientId }, select: { category: true, location: true, services: true, startedOn: true } });
  return found ? { ...found, startedOn: toDay(found.startedOn) } : noProfile;
}

/** One partner with contacts and newest notes, or null. A client who isn't a partner counts as missing. */
export async function getPartner(access: StudioAccess, id: string, noteLimit: number) {
  const [client, profile] = await Promise.all([getClient(id, access, noteLimit), readProfile(id)]);
  return client?.relationship === "PARTNER" ? { ...client, profile } : null;
}

/** Check `partners.manage` first. */
export async function getPartnerForEdit(id: string) {
  const [client, profile] = await Promise.all([getClientForEdit(id), readProfile(id)]);
  return client?.relationship === "PARTNER" ? { ...client, profile } : null;
}

export const findPartnerOptions = (search: string): Promise<Option[]> =>
  getDb().client.findMany({ where: { relationship: "PARTNER", archivedAt: null, name: search ? { contains: search.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" } : undefined }, orderBy: [{ updatedAt: "desc" }, { id: "asc" }], take: 10, select: { id: true, name: true } });

/* ── Changing ────────────────────────────────────────────────────────── */

type PartnerInput = { client: ClientInput; profile: PartnerProfileInput };

const profileColumns = ({ startedOn, ...profile }: PartnerProfileInput) => ({ ...profile, startedOn: fromDay(startedOn) });

/** Creates the client record, its profile and, if one was entered, its main contact. Returns the id. */
export const createPartner = ({ client, profile, contact }: PartnerInput & { contact: ContactInput | null }) =>
  changeWork("partners.manage", "partner.created", async ({ tx, audit }) => {
    await assertCanOwn(tx, client.ownerId);
    const { id } = await tx.client.create({ data: { ...client, relationship: "PARTNER" }, select: { id: true } });
    await tx.partnerProfile.create({ data: { ...profileColumns(profile), clientId: id }, select: { clientId: true } });
    await audit({ action: "partner.created", target: { type: "client", id } });
    if (contact) {
      const { id: contactId } = await tx.contact.create({ data: { ...contact, clientId: id }, select: { id: true } });
      // Both records are new and still unseen, so the partner stays at version 1.
      await tx.client.update({ where: { id }, data: { primaryContactId: contactId }, select: { id: true } });
      await audit({ action: "contact.created", target: { type: "contact", id: contactId } });
    }
    return id;
  });

const profileFields = ["category", "location", "services", "startedOn"] as const;

export const updatePartner = (id: string, version: number, { client: input, profile }: PartnerInput) =>
  changeWork("partners.manage", "partner.updated", async ({ tx, audit }) => {
    const client = await lockClient(tx, id);
    if (client.relationship !== "PARTNER") throw new RecordMissing();
    if (client.version !== version) throw new StaleRecord();
    assertNotArchived(client);
    const found = await tx.partnerProfile.findUnique({ where: { clientId: id }, select: { category: true, location: true, services: true, startedOn: true } });
    const before = found ? { ...found, startedOn: toDay(found.startedOn) } : noProfile;
    const fields = [...changedFields<ClientInput>(client, input, clientFields), ...changedFields<PartnerProfileInput>(before, profile, profileFields)];
    if (!fields.length) throw new NothingChanged("There are no changes to save.");
    // Someone deactivated since may stay the owner, but can't be newly chosen.
    if (fields.includes("ownerId")) await assertCanOwn(tx, input.ownerId);
    await saveClient(tx, id, version, { ...input, relationship: "PARTNER" });
    const data = profileColumns(profile);
    await tx.partnerProfile.upsert({ where: { clientId: id }, create: { ...data, clientId: id }, update: data, select: { clientId: true } });
    await audit({ action: "partner.updated", target: { type: "client", id }, details: { fields } });
  });
