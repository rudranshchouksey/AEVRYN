import "server-only";
import type { ExpenseCategory, InvoiceStatus } from "@/lib/studio/finance";
import type { Currency } from "@/lib/studio/money";
import { today } from "@/lib/studio/projects";
import { Prisma } from "../../../../generated/prisma/client";
import { NothingChanged } from "./accounts";
import { StaleRecord } from "./clients";
import { getDb } from "./db";
import type { Period } from "./finance-input";
import { invoicesWithPaid, statusSql } from "./invoices";
import { assertNotArchived, changeWork, lockProject } from "./work-access";

/**
 * Totals for the overview, project pages and reports. Everything is added up by
 * the database from saved records, exactly, and separately for each currency.
 * The caller checks `finance.view` or `reports.view`.
 *
 * Invoiced: issued invoices, by invoice date. Drafts and cancelled ones don't count.
 * Received: payments, by the date received. Voided ones don't count.
 * Expenses: paid or not, by expense date. Archived ones don't count.
 */

// Every value below is sent separately from the query, never pasted into it.
const movements = Prisma.sql`(
  SELECT i."currency", i."issueDate" AS "day", i."projectId", i."total" AS "invoiced", 0::numeric AS "received", 0::numeric AS "expenses" FROM "invoices" i WHERE i."status" = 'ISSUED'
  UNION ALL
  SELECT i."currency", y."receivedOn", i."projectId", 0, y."amount", 0 FROM "payments" y JOIN "invoices" i ON i."id" = y."invoiceId" WHERE y."voidedAt" IS NULL
  UNION ALL
  SELECT e."currency", e."spentOn", e."projectId", 0, 0, e."amount" FROM "expenses" e WHERE e."archivedAt" IS NULL
) m`;
const sums = Prisma.sql`sum(m."invoiced")::text AS "invoiced", sum(m."received")::text AS "received", sum(m."expenses")::text AS "expenses"`;
const within = ({ from, to }: Period) => Prisma.sql`m."day" BETWEEN ${from}::date AND ${to}::date`;

export type Movement = { currency: Currency; invoiced: string; received: string; expenses: string };

export const totalsByCurrency = (period: Period) => getDb().$queryRaw<Movement[]>`SELECT m."currency"::text AS "currency", ${sums} FROM ${movements} WHERE ${within(period)} GROUP BY m."currency" ORDER BY m."currency"`;

/** Months without any records are left out. */
export const totalsByMonth = (period: Period) =>
  getDb().$queryRaw<(Movement & { month: string })[]>`SELECT to_char(m."day", 'YYYY-MM') AS "month", m."currency"::text AS "currency", ${sums} FROM ${movements} WHERE ${within(period)} GROUP BY 1, m."currency" ORDER BY 1 DESC, m."currency"`;

export type Receivable = { currency: Currency; outstanding: string; overdue: string; invoices: number; late: number };

/** What is owed now, whenever it was invoiced. */
export const receivables = () =>
  getDb().$queryRaw<Receivable[]>`
    SELECT i."currency"::text AS "currency", sum(i."total" - pay."paid")::text AS "outstanding", COALESCE(sum(i."total" - pay."paid") FILTER (WHERE i."dueDate" < ${today()}::date), 0)::text AS "overdue",
           count(*)::int AS "invoices", (count(*) FILTER (WHERE i."dueDate" < ${today()}::date))::int AS "late"
    FROM ${invoicesWithPaid} WHERE i."status" = 'ISSUED' AND pay."paid" < i."total" GROUP BY i."currency" ORDER BY i."currency"`;

/** The longest a report's table gets. */
export const REPORT_ROWS = 50;

/** One more than shown tells the page whether there are others. */
export const receivablesByClient = () =>
  getDb().$queryRaw<(Omit<Receivable, "late"> & { client: string })[]>`
    SELECT c."name" AS "client", i."currency"::text AS "currency", sum(i."total" - pay."paid")::text AS "outstanding", COALESCE(sum(i."total" - pay."paid") FILTER (WHERE i."dueDate" < ${today()}::date), 0)::text AS "overdue", count(*)::int AS "invoices"
    FROM ${invoicesWithPaid} JOIN "clients" c ON c."id" = i."clientId" WHERE i."status" = 'ISSUED' AND pay."paid" < i."total"
    GROUP BY c."id", i."currency" ORDER BY i."currency", sum(i."total" - pay."paid") DESC, c."id" LIMIT ${REPORT_ROWS + 1}::int`;

/** By the status each invoice has now, for invoices dated in the period. */
export const invoicesByStatus = (period: Period) =>
  getDb().$queryRaw<{ status: InvoiceStatus; currency: Currency; invoices: number; total: string }[]>`
    SELECT s."status", s."currency", count(*)::int AS "invoices", sum(s."total")::text AS "total"
    FROM (SELECT ${statusSql()} AS "status", i."currency"::text AS "currency", i."total" FROM ${invoicesWithPaid} WHERE i."archivedAt" IS NULL AND i."issueDate" BETWEEN ${period.from}::date AND ${period.to}::date) s
    GROUP BY s."status", s."currency" ORDER BY s."currency", s."status"`;

export const expensesByCategory = (period: Period) =>
  getDb().$queryRaw<{ category: ExpenseCategory; currency: Currency; expenses: number; total: string; unpaid: string }[]>`
    SELECT e."category"::text AS "category", e."currency"::text AS "currency", count(*)::int AS "expenses", sum(e."amount")::text AS "total", COALESCE(sum(e."amount") FILTER (WHERE e."paidOn" IS NULL), 0)::text AS "unpaid"
    FROM "expenses" e WHERE e."archivedAt" IS NULL AND e."spentOn" BETWEEN ${period.from}::date AND ${period.to}::date
    GROUP BY e."category", e."currency" ORDER BY e."currency", sum(e."amount") DESC`;

export type ProjectTotals = Movement & { id: string; name: string; difference: string };

/** Projects with any money in the period, most recent work first. */
export const totalsByProject = (period: Period, limit = REPORT_ROWS) =>
  getDb().$queryRaw<ProjectTotals[]>`
    SELECT p."id"::text AS "id", p."name", m."currency"::text AS "currency", ${sums}, (sum(m."invoiced") - sum(m."expenses"))::text AS "difference"
    FROM ${movements} JOIN "projects" p ON p."id" = m."projectId" WHERE ${within(period)}
    GROUP BY p."id", m."currency" ORDER BY max(m."day") DESC, p."id", m."currency" LIMIT ${limit + 1}::int`;

/* ── One project ─────────────────────────────────────────────────────── */

/** All time, for each currency used. Check that the person can see the project first. */
export async function getProjectMoney(projectId: string) {
  const [totals, budget, changes] = await Promise.all([
    // An invoice can't be overpaid, so what is left across all of them is exactly invoiced less received.
    getDb().$queryRaw<(Movement & { outstanding: string; difference: string; budget: string | null; left: string | null })[]>`
      SELECT COALESCE(t."currency", b."currency"::text) AS "currency", COALESCE(t."invoiced", 0)::text AS "invoiced", COALESCE(t."received", 0)::text AS "received", COALESCE(t."expenses", 0)::text AS "expenses",
             COALESCE(t."invoiced" - t."received", 0)::text AS "outstanding", COALESCE(t."invoiced" - t."expenses", 0)::text AS "difference", b."amount"::text AS "budget", (b."amount" - COALESCE(t."expenses", 0))::text AS "left"
      FROM (SELECT m."currency"::text AS "currency", sum(m."invoiced") AS "invoiced", sum(m."received") AS "received", sum(m."expenses") AS "expenses" FROM ${movements} WHERE m."projectId" = ${projectId}::uuid GROUP BY m."currency") t
      FULL JOIN (SELECT "currency", "amount" FROM "project_budgets" WHERE "projectId" = ${projectId}::uuid) b ON b."currency"::text = t."currency"
      ORDER BY 1`,
    getDb().projectBudget.findUnique({ where: { projectId }, select: { currency: true, amount: true } }),
    getDb().budgetChange.findMany({ where: { projectId }, orderBy: { version: "desc" }, include: { changedBy: { select: { name: true } } } }),
  ]);
  return {
    totals,
    budget: budget && { ...budget, amount: budget.amount.toFixed(2) },
    /** What the form sends back. It keeps counting when a budget is removed. */
    version: changes[0]?.version ?? 0,
    changes: changes.map(({ version, previousAmount, previousCurrency, amount, currency, changedBy, createdAt }) => ({
      version,
      from: previousAmount && previousCurrency && { amount: previousAmount.toFixed(2), currency: previousCurrency },
      to: amount && currency && { amount: amount.toFixed(2), currency },
      by: changedBy.name,
      at: createdAt.toISOString(),
    })),
  };
}

/** `version` is that of the newest change, or 0 if there has never been a budget. Null removes it. Every change is kept, with the old and new amounts. */
export const saveBudget = (projectId: string, version: number, input: { currency: Currency; amount: string } | null) => {
  const action = input ? "budget.saved" : "budget.removed";
  return changeWork("budgets.manage", action, async ({ tx, actor, audit }) => {
    assertNotArchived(await lockProject(tx, actor, projectId));
    // The project's row is locked, so nobody else can be changing this.
    const [found, newest] = [await tx.projectBudget.findUnique({ where: { projectId } }), await tx.budgetChange.findFirst({ where: { projectId }, orderBy: { version: "desc" }, select: { version: true } })];
    if ((newest?.version ?? 0) !== version) throw new StaleRecord();
    if (input ? found?.currency === input.currency && found.amount.toFixed(2) === input.amount : !found) throw new NothingChanged("There are no changes to save.");
    const next = version + 1;
    if (!input) await tx.projectBudget.delete({ where: { projectId }, select: { projectId: true } });
    else await tx.projectBudget.upsert({ where: { projectId }, create: { ...input, projectId, version: next }, update: { ...input, version: next }, select: { projectId: true } });
    await tx.budgetChange.create({
      data: { projectId, version: next, previousAmount: found?.amount, previousCurrency: found?.currency, amount: input?.amount, currency: input?.currency, changedById: actor.userId },
      select: { version: true },
    });
    await audit({ action, target: { type: "budget", id: projectId }, details: input ? { fields: ["currency", "amount"] } : undefined });
  });
};
