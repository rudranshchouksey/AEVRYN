import "server-only";
import { redirect } from "next/navigation";
import { canDeleteNote, type ClientCriteria, CLIENTS_PER_PAGE, type Kind, type Relationship, type Stage } from "@/lib/studio/clients";
import { Prisma } from "../../../../generated/prisma/client";
import { type AccountChange, ForbiddenError, getAccess, readAccess, type StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import { type AuditAction, type AuditField, auditRefusal, writeAudit } from "./audit";
import type { ClientInput, ContactInput } from "./client-input";
import { type Db, getDb } from "./db";
import { clientIp } from "./request";

/**
 * Clients and partners. Reading needs `clients.view`, which the caller checks.
 * Every change goes through `changeClients`, which checks `clients.manage`.
 * Contacts and notes are in client-contacts.ts and client-notes.ts.
 *
 * Confidential: nothing here may reach the public website.
 */

/** Someone else changed the record since this person loaded it. Nothing was saved. */
export class StaleRecord extends Error {
  override name = "StaleRecord";
}

/** The record doesn't exist, or doesn't belong to this client. */
export class RecordMissing extends Error {
  override name = "RecordMissing";
}

/* ── Reading ─────────────────────────────────────────────────────────── */

// Written as SQL because this database sorts capitals before small letters, and Prisma can't change that.
// Every value below is sent separately from the query, never pasted into it.
const orders: Record<ClientCriteria["sort"], Prisma.Sql> = {
  name: Prisma.sql`lower(c."name"), c."name", c."id"`,
  "name-desc": Prisma.sql`lower(c."name") DESC, c."name" DESC, c."id" DESC`,
  updated: Prisma.sql`c."updatedAt" DESC, c."id"`,
  newest: Prisma.sql`c."createdAt" DESC, c."id"`,
  oldest: Prisma.sql`c."createdAt", c."id"`,
};

function matching({ search, relationship, stage, owner, archived }: ClientCriteria): Prisma.Sql {
  const rules = [archived ? Prisma.sql`c."archivedAt" IS NOT NULL` : Prisma.sql`c."archivedAt" IS NULL`];
  if (relationship) rules.push(Prisma.sql`c."relationship" = ${relationship}::"ClientRelationship"`);
  if (stage) rules.push(Prisma.sql`c."stage" = ${stage}::"ClientStage"`);
  if (owner === "none") rules.push(Prisma.sql`c."ownerId" IS NULL`);
  else if (owner) rules.push(Prisma.sql`c."ownerId" = ${owner}::uuid`);
  if (search) {
    // %, _ and \ are special here, so they are escaped to match themselves.
    const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    rules.push(Prisma.sql`(c."name" ILIKE ${pattern} OR EXISTS (SELECT 1 FROM "contacts" k WHERE k."clientId" = c."id" AND k."name" ILIKE ${pattern}))`);
  }
  return Prisma.join(rules, " AND ");
}

type ClientRow = Omit<ClientListItem, "updatedAt"> & { updatedAt: Date };

const findPage = (where: Prisma.Sql, sort: ClientCriteria["sort"], page: number) =>
  getDb().$queryRaw<ClientRow[]>`
    SELECT c."id"::text AS "id", c."name", c."kind"::text AS "kind", c."relationship"::text AS "relationship", c."stage"::text AS "stage",
           c."updatedAt", o."name" AS "owner", p."name" AS "primaryContact"
    FROM "clients" c
    LEFT JOIN "users" o ON o."id" = c."ownerId"
    LEFT JOIN "contacts" p ON p."id" = c."primaryContactId"
    WHERE ${where} ORDER BY ${orders[sort]} LIMIT ${CLIENTS_PER_PAGE}::int OFFSET ${(page - 1) * CLIENTS_PER_PAGE}::int`;

const countMatching = async (where: Prisma.Sql) => {
  const [row] = await getDb().$queryRaw<{ total: number }[]>`SELECT count(*)::int AS "total" FROM "clients" c WHERE ${where}`;
  return row?.total ?? 0;
};

export type ClientListItem = { id: string; name: string; kind: Kind; relationship: Relationship; stage: Stage; updatedAt: string; owner: string | null; primaryContact: string | null };
export type ClientList = { criteria: ClientCriteria; clients: ClientListItem[]; total: number; pages: number };

/** One page of the list. Check `clients.view` first. */
export async function listClients(criteria: ClientCriteria): Promise<ClientList> {
  const where = matching(criteria);
  const [total, found] = await Promise.all([countMatching(where), findPage(where, criteria.sort, criteria.page)]);
  const pages = Math.max(1, Math.ceil(total / CLIENTS_PER_PAGE));
  // Past the end, usually because clients were archived meanwhile: show the last page instead.
  const page = Math.min(criteria.page, pages);
  const rows = page === criteria.page ? found : await findPage(where, criteria.sort, page);
  return {
    criteria: { ...criteria, page },
    clients: rows.map((row) => ({ ...row, updatedAt: row.updatedAt.toISOString() })),
    total,
    pages,
  };
}

export type Person = { id: string; name: string };
/** Sorted here for the same reason as the list above. */
const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "en");

/** People who look after at least one client, for the filter. Check `clients.view` first. */
export const listOwners = async (): Promise<Person[]> => (await getDb().user.findMany({ where: { clientsOwned: { some: {} } }, select: { id: true, name: true } })).sort(byName);

/** An owner must have an active account and be able to see clients. */
const canOwn = { status: "ACTIVE", roles: { some: { role: { permissions: { some: { permission: { key: "clients.view" } } } } } } } satisfies Prisma.UserWhereInput;

/** Check `clients.manage` first. */
export const listPossibleOwners = async (): Promise<Person[]> => (await getDb().user.findMany({ where: canOwn, select: { id: true, name: true } })).sort(byName);

/** One client with their contacts and newest notes, or null. Check `clients.view` first. */
export async function getClient(id: string, actor: StudioAccess, noteLimit: number) {
  const client = await getDb().client.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      kind: true,
      relationship: true,
      stage: true,
      website: true,
      country: true,
      summary: true,
      version: true,
      archivedAt: true,
      createdAt: true,
      updatedAt: true,
      primaryContactId: true,
      owner: { select: { name: true, status: true } },
      contacts: { orderBy: { id: "asc" }, select: { id: true, name: true, jobTitle: true, email: true, phone: true, version: true } },
      // One more than needed shows whether there are older ones.
      notes: { orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: noteLimit + 1, select: { id: true, body: true, createdAt: true, authorId: true, author: { select: { name: true } } } },
    },
  });
  if (!client) return null;
  const { notes, contacts, ...rest } = client;
  return {
    ...rest,
    contacts: contacts.sort(byName),
    hasOlderNotes: notes.length > noteLimit,
    // Read newest first, shown oldest first.
    notes: notes
      .slice(0, noteLimit)
      .reverse()
      .map(({ authorId, author, createdAt, ...note }) => ({ ...note, createdAt: createdAt.toISOString(), author: author.name, canDelete: canDeleteNote(actor, authorId) })),
  };
}

/** What the edit form starts from, or null. Check `clients.manage` first. */
export const getClientForEdit = (id: string) =>
  getDb().client.findUnique({
    where: { id },
    select: { id: true, name: true, kind: true, relationship: true, stage: true, website: true, country: true, summary: true, ownerId: true, version: true, archivedAt: true, owner: { select: { id: true, name: true } } },
  });

/* ── Changing ────────────────────────────────────────────────────────── */

/**
 * For every change to clients, contacts and notes. It follows the same rules as
 * `changeAccounts`, without that function's lock: access is read again inside
 * the transaction, and the change is saved together with its activity log
 * entries or not at all. Throws ForbiddenError when refused, after recording it.
 */
export async function changeClients<T>(action: AuditAction, change: (context: AccountChange) => Promise<T>): Promise<T> {
  const signedIn = await getAccess();
  if (!signedIn) redirect("/admin/login");
  const ip = await clientIp();
  const permission = "clients.manage";

  try {
    return await getDb().$transaction(async (tx) => {
      const actor = await readAccess(tx, signedIn.sessionId);
      if (!actor) throw new ForbiddenError("session-ended");
      if (!actor.permissions.has(permission)) throw new ForbiddenError("missing-permission");

      let recorded = false;
      const result = await change({
        tx,
        actor,
        audit: async (entry) => {
          await writeAudit(tx, { ...entry, outcome: "SUCCESS", actorId: actor.userId, ip });
          recorded = true;
        },
      });
      // Undoes the change: nothing may happen without a record of it.
      if (!recorded) throw new Error("Client change was not audited");
      return result;
    });
  } catch (error) {
    // Recorded after the transaction is undone, or the entry would be undone too.
    if (error instanceof ForbiddenError) {
      await auditRefusal({ action, actorId: signedIn.userId, target: error.target, details: { permission, reason: error.reason }, ip });
    }
    throw error;
  }
}

type LockedClient = ClientInput & { primaryContactId: string | null; version: number; archivedAt: Date | null };

/**
 * Reads a client and holds their row until the transaction ends. Call it first
 * in every change to a client, their contacts or their notes. Changes to one
 * client then run one at a time and always lock in the same order.
 */
export async function lockClient(tx: Db, id: string): Promise<LockedClient> {
  const [client] = await tx.$queryRaw<LockedClient[]>`
    SELECT "name", "kind"::text AS "kind", "relationship"::text AS "relationship", "stage"::text AS "stage", "website", "country", "summary",
           "ownerId"::text AS "ownerId", "primaryContactId"::text AS "primaryContactId", "version", "archivedAt"
    FROM "clients" WHERE "id" = ${id}::uuid FOR UPDATE`;
  if (!client) throw new RecordMissing();
  return client;
}

/** Archived clients can't be edited or added to until they are restored. */
export function assertNotArchived(client: LockedClient): void {
  if (client.archivedAt) throw new NothingChanged("This client is archived. Restore them first.");
}

/** Saves only if the version is still the one the person loaded, and raises it by one. */
export async function saveClient(tx: Db, id: string, version: number, data: Omit<Prisma.ClientUncheckedUpdateManyInput, "id" | "version">): Promise<void> {
  const { count } = await tx.client.updateMany({ where: { id, version }, data: { ...data, version: { increment: 1 } } });
  if (!count) throw new StaleRecord();
}

/** The fields whose values differ. */
export const changedFields = <T extends object>(before: T, after: T, fields: readonly (keyof T & AuditField)[]) => fields.filter((field) => before[field] !== after[field]);

export async function assertCanOwn(tx: Db, ownerId: string | null): Promise<void> {
  if (ownerId && !(await tx.user.count({ where: { id: ownerId, ...canOwn } }))) throw new NothingChanged("That person can't look after clients any more. Choose someone else.");
}

/** Creates a client, and their main contact if one was entered. Returns the client's id. */
export const createClient = (input: ClientInput, contact: ContactInput | null) =>
  changeClients("client.created", async ({ tx, audit }) => {
    await assertCanOwn(tx, input.ownerId);
    const { id } = await tx.client.create({ data: input, select: { id: true } });
    await audit({ action: "client.created", target: { type: "client", id } });
    if (contact) {
      const { id: contactId } = await tx.contact.create({ data: { ...contact, clientId: id }, select: { id: true } });
      // Both records are new and still unseen, so the client stays at version 1.
      await tx.client.update({ where: { id }, data: { primaryContactId: contactId }, select: { id: true } });
      await audit({ action: "contact.created", target: { type: "contact", id: contactId } });
      await audit({ action: "client.primary_contact_changed", target: { type: "client", id }, details: { fields: ["primaryContactId"] } });
    }
    return id;
  });

export const clientFields = ["name", "kind", "relationship", "stage", "website", "country", "summary", "ownerId"] as const;

export const updateClient = (id: string, version: number, input: ClientInput) =>
  changeClients("client.updated", async ({ tx, audit }) => {
    const client = await lockClient(tx, id);
    if (client.version !== version) throw new StaleRecord();
    assertNotArchived(client);
    const fields = changedFields<ClientInput>(client, input, clientFields);
    if (!fields.length) throw new NothingChanged("There are no changes to save.");
    // Someone deactivated since may stay the owner, but can't be newly chosen.
    if (fields.includes("ownerId")) await assertCanOwn(tx, input.ownerId);
    await saveClient(tx, id, version, input);
    await audit({ action: "client.updated", target: { type: "client", id }, details: { fields } });
  });

export const archiveClient = (id: string, version: number) =>
  changeClients("client.archived", async ({ tx, audit }) => {
    const client = await lockClient(tx, id);
    if (client.archivedAt) throw new NothingChanged("This client is already archived.");
    await saveClient(tx, id, version, { archivedAt: new Date() });
    await audit({ action: "client.archived", target: { type: "client", id } });
  });

export const restoreClient = (id: string, version: number) =>
  changeClients("client.restored", async ({ tx, audit }) => {
    const client = await lockClient(tx, id);
    if (!client.archivedAt) throw new NothingChanged("This client isn't archived.");
    await saveClient(tx, id, version, { archivedAt: null });
    await audit({ action: "client.restored", target: { type: "client", id } });
  });
