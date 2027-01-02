import "server-only";
import { financialYear, type InvoiceCriteria, invoiceNumber, type InvoiceStatus } from "@/lib/studio/finance";
import { type Currency, formatMoney, invoiceTotals, MOST, parseHundredths, toDecimal } from "@/lib/studio/money";
import { PER_PAGE, today } from "@/lib/studio/projects";
import { Prisma } from "../../../../generated/prisma/client";
import type { StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import type { AuditField } from "./audit";
import { RecordMissing, StaleRecord } from "./clients";
import { type Db, getDb } from "./db";
import type { InvoiceInput, PaymentInput } from "./finance-input";
import { changeWork, containing, toDay, visibleWhere } from "./work-access";

/**
 * Invoices and the payments received for them. Reading needs `invoices.view`,
 * which the caller checks.
 *
 * Only a draft can be edited. Issuing gives it the next number and freezes it.
 * After that it can only be paid, or cancelled while nothing has been paid.
 */

/* ── Reading ─────────────────────────────────────────────────────────── */

// Every value below is sent separately from the query, never pasted into it.

/** Invoices `i`, each with `paid`: its payments, without voided ones. */
export const invoicesWithPaid = Prisma.sql`"invoices" i CROSS JOIN LATERAL (SELECT COALESCE(sum(y."amount"), 0) AS "paid" FROM "payments" y WHERE y."invoiceId" = i."id" AND y."voidedAt" IS NULL) pay`;

/** The only place that decides what counts as paid, partly paid or overdue. Use it with the tables above. */
export const statusSql = () => Prisma.sql`(CASE
  WHEN i."status" <> 'ISSUED' THEN i."status"::text
  WHEN pay."paid" >= i."total" THEN 'PAID'
  WHEN i."dueDate" < ${today()}::date THEN 'OVERDUE'
  WHEN pay."paid" > 0 THEN 'PARTIALLY_PAID'
  ELSE 'ISSUED' END)`;

const orders: Record<InvoiceCriteria["sort"], Prisma.Sql> = {
  newest: Prisma.sql`i."issueDate" DESC, i."createdAt" DESC, i."id"`,
  due: Prisma.sql`i."dueDate", i."id"`,
  total: Prisma.sql`i."total" DESC, i."id"`,
};

export type InvoiceListItem = { id: string; number: string | null; client: string; project: string | null; status: InvoiceStatus; currency: Currency; issueDate: string; dueDate: string; total: string; paid: string; balance: string };
export type InvoiceList = { criteria: InvoiceCriteria; rows: InvoiceListItem[]; total: number; pages: number };

const from = Prisma.sql`${invoicesWithPaid} JOIN "clients" c ON c."id" = i."clientId" LEFT JOIN "projects" p ON p."id" = i."projectId"`;

function matching({ search, status, currency, client, project, archived }: InvoiceCriteria): Prisma.Sql {
  const rules = [archived ? Prisma.sql`i."archivedAt" IS NOT NULL` : Prisma.sql`i."archivedAt" IS NULL`];
  if (status === "unpaid") rules.push(Prisma.sql`i."status" = 'ISSUED' AND pay."paid" < i."total"`);
  else if (status) rules.push(Prisma.sql`${statusSql()} = ${status}`);
  if (currency) rules.push(Prisma.sql`i."currency" = ${currency}::"Currency"`);
  if (client) rules.push(Prisma.sql`i."clientId" = ${client}::uuid`);
  if (project) rules.push(Prisma.sql`i."projectId" = ${project}::uuid`);
  if (search) {
    const pattern = containing(search);
    rules.push(Prisma.sql`(i."number" ILIKE ${pattern} OR i."billedTo" ILIKE ${pattern} OR c."name" ILIKE ${pattern} OR p."name" ILIKE ${pattern})`);
  }
  return Prisma.join(rules, " AND ");
}

const findInvoices = (where: Prisma.Sql, order: Prisma.Sql, limit: number, skip = 0) =>
  getDb().$queryRaw<InvoiceListItem[]>`
    SELECT i."id"::text AS "id", i."number", COALESCE(i."billedTo", c."name") AS "client", p."name" AS "project", ${statusSql()} AS "status", i."currency"::text AS "currency",
           i."issueDate"::text AS "issueDate", i."dueDate"::text AS "dueDate", i."total"::text AS "total", pay."paid"::text AS "paid", (i."total" - pay."paid")::text AS "balance"
    FROM ${from} WHERE ${where} ORDER BY ${order} LIMIT ${limit}::int OFFSET ${skip}::int`;

export async function listInvoices(criteria: InvoiceCriteria): Promise<InvoiceList> {
  const where = matching(criteria);
  const order = orders[criteria.sort];
  const [[count], found] = await Promise.all([getDb().$queryRaw<{ total: number }[]>`SELECT count(*)::int AS "total" FROM ${from} WHERE ${where}`, findInvoices(where, order, PER_PAGE, (criteria.page - 1) * PER_PAGE)]);
  const total = count?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(criteria.page, pages);
  return { criteria: { ...criteria, page }, rows: page === criteria.page ? found : await findInvoices(where, order, PER_PAGE, (page - 1) * PER_PAGE), total, pages };
}

/** Everything still waiting for payment, soonest due first. */
export const listUnpaid = (limit: number) => findInvoices(Prisma.sql`i."status" = 'ISSUED' AND pay."paid" < i."total"`, orders.due, limit);

/** One invoice with its lines and payments, or null. */
export async function getInvoice(access: StudioAccess, id: string) {
  const [[summary], found] = await Promise.all([
    findInvoices(Prisma.sql`i."id" = ${id}::uuid`, orders.newest, 1),
    getDb().invoice.findUnique({
      where: { id },
      include: {
        client: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
        createdBy: { select: { name: true } },
        lines: { orderBy: { position: "asc" } },
        payments: { orderBy: [{ receivedOn: "asc" }, { createdAt: "asc" }], include: { recordedBy: { select: { name: true } } } },
      },
    }),
  ]);
  if (!summary || !found) return null;
  return {
    ...summary,
    version: found.version,
    clientId: found.clientId,
    // The client's page needs its own permission.
    clientHref: access.permissions.has("clients.view") ? `/admin/clients/${found.clientId}` : null,
    currentClient: found.client,
    projectRef: found.project,
    subtotal: found.subtotal.toFixed(2),
    discount: found.discount.toFixed(2),
    taxName: found.taxName,
    taxRate: found.taxRate?.toFixed(2) ?? null,
    taxAmount: found.taxAmount.toFixed(2),
    notes: found.notes,
    createdBy: found.createdBy.name,
    createdAt: found.createdAt.toISOString(),
    issuedAt: found.issuedAt?.toISOString() ?? null,
    cancelledAt: found.cancelledAt?.toISOString() ?? null,
    cancelReason: found.cancelReason,
    archivedAt: found.archivedAt?.toISOString() ?? null,
    lines: found.lines.map(({ description, quantity, unitPrice }) => ({ description, quantity: quantity.toFixed(2), unitPrice: unitPrice.toFixed(2) })),
    payments: found.payments.map(({ id, amount, receivedOn, method, reference, notes, voidedAt, voidReason, recordedBy }) => ({
      id,
      amount: amount.toFixed(2),
      receivedOn: toDay(receivedOn),
      method,
      reference,
      notes,
      voided: voidedAt !== null,
      voidReason,
      recordedBy: recordedBy.name,
    })),
  };
}

/* ── Changing ────────────────────────────────────────────────────────── */

const cents = (value: string) => parseHundredths(value) ?? BigInt(0);

/** Worked out here from the lines, whatever the browser showed. */
function totalsOf({ lines, discount, taxRate }: InvoiceInput) {
  const totals = invoiceTotals(
    lines.map(({ quantity, unitPrice }) => ({ quantity: cents(quantity), unitPrice: cents(unitPrice) })),
    cents(discount),
    cents(taxRate ?? "0"),
  );
  if (cents(discount) > totals.subtotal) throw new NothingChanged("The discount is more than the invoice.");
  if (totals.total <= BigInt(0)) throw new NothingChanged("The total must be more than zero.");
  if (totals.subtotal > MOST || totals.total > MOST) throw new NothingChanged("The total is too large.");
  return { subtotal: toDecimal(totals.subtotal), taxAmount: toDecimal(totals.taxAmount), total: toDecimal(totals.total) };
}

const columns = ({ clientId, projectId, currency, discount, taxName, taxRate, notes, issueDate, dueDate }: InvoiceInput) => ({ clientId, projectId, currency, discount, taxName, taxRate, notes, issueDate: new Date(`${issueDate}T00:00:00Z`), dueDate: new Date(`${dueDate}T00:00:00Z`) });
const lineRows = (invoiceId: string, lines: InvoiceInput["lines"]) => lines.map((item, index) => ({ ...item, invoiceId, position: index + 1 }));

/**
 * A project can be billed only to its own client. Its row is held until the
 * transaction ends, so nobody can change the client meanwhile: updateProject
 * waits, then finds the issued invoice. Several invoices can hold it at once.
 */
async function assertProjectFits(tx: Db, actor: StudioAccess, projectId: string | null, clientId: string): Promise<void> {
  if (!projectId) return;
  await tx.$queryRaw`SELECT 1 AS "locked" FROM "projects" WHERE "id" = ${projectId}::uuid FOR SHARE`;
  if (!(await tx.project.count({ where: { AND: [visibleWhere(actor), { id: projectId, clientId }] } }))) throw new NothingChanged("That project isn't for this client. Choose another, or leave it empty.");
}

/** Returns the client's name. Their row is held until the transaction ends, so they can't be archived or renamed meanwhile. */
async function assertBillable(tx: Db, clientId: string, refusal = "That client is archived or no longer exists. Choose another."): Promise<string> {
  await tx.$queryRaw`SELECT 1 AS "locked" FROM "clients" WHERE "id" = ${clientId}::uuid FOR SHARE`;
  const client = await tx.client.findFirst({ where: { id: clientId, archivedAt: null }, select: { name: true } });
  if (!client) throw new NothingChanged(refusal);
  return client.name;
}

/** Holds the invoice's row until the transaction ends, so its payments and status can't change meanwhile. */
async function lockInvoice(tx: Db, id: string) {
  await tx.$queryRaw`SELECT 1 AS "locked" FROM "invoices" WHERE "id" = ${id}::uuid FOR UPDATE`;
  const invoice = await tx.invoice.findUnique({ where: { id }, include: { lines: { orderBy: { position: "asc" } } } });
  if (!invoice) throw new RecordMissing();
  const { _sum } = await tx.payment.aggregate({ where: { invoiceId: id, voidedAt: null }, _sum: { amount: true } });
  const paid = cents(_sum.amount?.toFixed(2) ?? "0");
  return { ...invoice, paid, balance: cents(invoice.total.toFixed(2)) - paid };
}

async function saveInvoice(tx: Db, id: string, version: number, data: Omit<Prisma.InvoiceUncheckedUpdateManyInput, "id" | "version">): Promise<void> {
  const { count } = await tx.invoice.updateMany({ where: { id, version }, data: { ...data, version: { increment: 1 } } });
  if (!count) throw new StaleRecord();
}

/** Creates a draft. Returns its id. */
export const createInvoice = (input: InvoiceInput) =>
  changeWork("invoices.manage", "invoice.created", async ({ tx, actor, audit }) => {
    const totals = totalsOf(input);
    await assertBillable(tx, input.clientId);
    await assertProjectFits(tx, actor, input.projectId, input.clientId);
    const { id } = await tx.invoice.create({ data: { ...columns(input), ...totals, status: "DRAFT", createdById: actor.userId }, select: { id: true } });
    await tx.invoiceLine.createMany({ data: lineRows(id, input.lines) });
    await audit({ action: "invoice.created", target: { type: "invoice", id } });
    return id;
  });

const plainFields = ["clientId", "projectId", "currency", "issueDate", "dueDate", "discount", "taxName", "taxRate", "notes"] as const satisfies readonly AuditField[];

export const updateInvoice = (id: string, version: number, input: InvoiceInput) =>
  changeWork("invoices.manage", "invoice.updated", async ({ tx, actor, audit }) => {
    const invoice = await lockInvoice(tx, id);
    if (invoice.version !== version) throw new StaleRecord();
    if (invoice.status !== "DRAFT") throw new NothingChanged("Only a draft can be edited. Cancel this invoice and write a new one instead.");
    if (invoice.archivedAt) throw new NothingChanged("This draft is archived. Restore it first.");

    const before = { ...invoice, issueDate: toDay(invoice.issueDate), dueDate: toDay(invoice.dueDate), discount: invoice.discount.toFixed(2), taxRate: invoice.taxRate?.toFixed(2) ?? null };
    const fields: AuditField[] = plainFields.filter((field) => before[field] !== input[field]);
    const linesBefore = invoice.lines.map(({ description, quantity, unitPrice }) => [description, quantity.toFixed(2), unitPrice.toFixed(2)]);
    if (JSON.stringify(linesBefore) !== JSON.stringify(input.lines.map(({ description, quantity, unitPrice }) => [description, quantity, unitPrice]))) fields.push("lines");
    if (!fields.length) throw new NothingChanged("There are no changes to save.");

    const totals = totalsOf(input);
    if (fields.includes("clientId")) await assertBillable(tx, input.clientId);
    await assertProjectFits(tx, actor, input.projectId, input.clientId);
    await saveInvoice(tx, id, version, { ...columns(input), ...totals });
    if (fields.includes("lines")) {
      await tx.invoiceLine.deleteMany({ where: { invoiceId: id } });
      await tx.invoiceLine.createMany({ data: lineRows(id, input.lines) });
    }
    await audit({ action: "invoice.updated", target: { type: "invoice", id }, details: { fields } });
  });

/** Gives a draft the next number in its financial year. From then on it can't be edited. */
export const issueInvoice = (id: string, version: number) =>
  changeWork("invoices.manage", "invoice.issued", async ({ tx, actor, audit }) => {
    const invoice = await lockInvoice(tx, id);
    if (invoice.version !== version) throw new StaleRecord();
    if (invoice.status !== "DRAFT") throw new NothingChanged("This invoice has already been issued.");
    if (invoice.archivedAt) throw new NothingChanged("This draft is archived. Restore it first.");
    const issueDate = toDay(invoice.issueDate) ?? "";
    if (issueDate > today()) throw new NothingChanged("The invoice date is in the future. Issue it on that day, or change the date first.");
    // The project may have moved to another client since the draft was written. Also keeps it from moving now.
    await assertProjectFits(tx, actor, invoice.projectId, invoice.clientId);
    const billedTo = await assertBillable(tx, invoice.clientId, "This client is archived, so the invoice can't be issued. Restore the client first.");

    const year = financialYear(issueDate);
    // One statement, which also makes other invoices wait until this transaction ends. So numbers
    // can't repeat, and one that isn't used after all is given back.
    const [counter] = await tx.$queryRaw<{ last: number }[]>`
      INSERT INTO "invoice_counters" AS n ("year", "last") VALUES (${year}::int, 1)
      ON CONFLICT ("year") DO UPDATE SET "last" = n."last" + 1 RETURNING n."last"`;
    if (!counter) throw new Error("No invoice number was given");
    await saveInvoice(tx, id, version, { status: "ISSUED", number: invoiceNumber(year, counter.last), billedTo, issuedAt: new Date() });
    await audit({ action: "invoice.issued", target: { type: "invoice", id }, details: { fields: ["status"] } });
  });

/** It keeps its number, and no longer counts towards any total. The reason stays on the invoice. */
export const cancelInvoice = (id: string, version: number, reason: string) =>
  changeWork("invoices.manage", "invoice.cancelled", async ({ tx, audit }) => {
    const invoice = await lockInvoice(tx, id);
    if (invoice.status !== "ISSUED") throw new NothingChanged("Only an issued invoice can be cancelled.");
    if (invoice.paid > BigInt(0)) throw new NothingChanged("This invoice has payments. Void them first if they were recorded by mistake.");
    await saveInvoice(tx, id, version, { status: "CANCELLED", cancelledAt: new Date(), cancelReason: reason });
    await audit({ action: "invoice.cancelled", target: { type: "invoice", id }, details: { fields: ["status", "reason"] } });
  });

export const setInvoiceArchived = (id: string, version: number, archive: boolean) => {
  const action = archive ? "invoice.archived" : "invoice.restored";
  return changeWork("invoices.manage", action, async ({ tx, audit }) => {
    const invoice = await lockInvoice(tx, id);
    // It counts towards totals, so it must stay in sight.
    if (invoice.status === "ISSUED") throw new NothingChanged("An issued invoice can't be archived.");
    if ((invoice.archivedAt !== null) === archive) throw new NothingChanged(archive ? "This invoice is already archived." : "This invoice isn't archived.");
    await saveInvoice(tx, id, version, { archivedAt: archive ? new Date() : null });
    await audit({ action, target: { type: "invoice", id } });
  });
};

/** Refuses more than what is left to pay. `version` is the invoice's, so sending the form twice can't record it twice. */
export const recordPayment = (invoiceId: string, version: number, input: PaymentInput) =>
  changeWork("payments.record", "payment.recorded", async ({ tx, actor, audit }) => {
    const invoice = await lockInvoice(tx, invoiceId);
    if (invoice.version !== version) throw new StaleRecord();
    if (invoice.status !== "ISSUED") throw new NothingChanged("Payments can be recorded only for an issued invoice.");
    if (invoice.balance <= BigInt(0)) throw new NothingChanged("This invoice is already paid in full.");
    if (cents(input.amount) > invoice.balance) throw new NothingChanged(`That's more than the ${formatMoney(toDecimal(invoice.balance), invoice.currency)} left to pay.`);
    const { receivedOn, ...payment } = input;
    const { id } = await tx.payment.create({ data: { ...payment, receivedOn: new Date(`${receivedOn}T00:00:00Z`), invoiceId, recordedById: actor.userId }, select: { id: true } });
    await saveInvoice(tx, invoiceId, version, {});
    await audit({ action: "payment.recorded", target: { type: "payment", id } });
  });

/** For a payment recorded by mistake. It stays visible as it was, with the reason, and the amount is owed again. */
export const voidPayment = (invoiceId: string, version: number, id: string, reason: string) =>
  changeWork("payments.record", "payment.voided", async ({ tx, audit }) => {
    const invoice = await lockInvoice(tx, invoiceId);
    if (invoice.version !== version) throw new StaleRecord();
    const { count } = await tx.payment.updateMany({ where: { id, invoiceId, voidedAt: null }, data: { voidedAt: new Date(), voidReason: reason } });
    if (!count) throw new RecordMissing();
    await saveInvoice(tx, invoiceId, version, {});
    await audit({ action: "payment.voided", target: { type: "payment", id }, details: { fields: ["reason"] } });
  });
