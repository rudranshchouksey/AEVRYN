import "server-only";
import type { EXPENSE_STATUSES, ExpenseCategory, ExpenseCriteria } from "@/lib/studio/finance";
import type { Currency } from "@/lib/studio/money";
import { PER_PAGE, today } from "@/lib/studio/projects";
import { Prisma } from "../../../../generated/prisma/client";
import type { StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import { RecordMissing, StaleRecord } from "./clients";
import { type Db, getDb } from "./db";
import type { ExpenseInput } from "./finance-input";
import { changeWork, containing, fromDay, toDay, visibleWhere } from "./work-access";

/** Expenses. Reading needs `expenses.view`, which the caller checks. Archived ones count towards nothing. Once paid, one can only be archived or restored. */

export type ExpenseStatus = keyof typeof EXPENSE_STATUSES;
export type ExpenseListItem = { id: string; description: string; category: ExpenseCategory; payee: string | null; project: string | null; status: ExpenseStatus; currency: Currency; amount: string; spentOn: string; dueDate: string | null; paidOn: string | null };
export type ExpenseList = { criteria: ExpenseCriteria; rows: ExpenseListItem[]; total: number; pages: number };

// Every value below is sent separately from the query, never pasted into it.
const statusSql = () => Prisma.sql`(CASE WHEN e."paidOn" IS NOT NULL THEN 'paid' WHEN e."dueDate" < ${today()}::date THEN 'overdue' ELSE 'unpaid' END)`;
const orders: Record<ExpenseCriteria["sort"], Prisma.Sql> = {
  newest: Prisma.sql`e."spentOn" DESC, e."createdAt" DESC, e."id"`,
  due: Prisma.sql`e."dueDate" NULLS LAST, e."id"`,
  amount: Prisma.sql`e."amount" DESC, e."id"`,
};
const from = Prisma.sql`"expenses" e LEFT JOIN "projects" p ON p."id" = e."projectId"`;

function matching({ search, category, status, currency, project, archived }: ExpenseCriteria): Prisma.Sql {
  const rules = [archived ? Prisma.sql`e."archivedAt" IS NOT NULL` : Prisma.sql`e."archivedAt" IS NULL`];
  if (category) rules.push(Prisma.sql`e."category" = ${category}::"ExpenseCategory"`);
  // Overdue ones are unpaid too.
  if (status === "unpaid") rules.push(Prisma.sql`e."paidOn" IS NULL`);
  else if (status) rules.push(Prisma.sql`${statusSql()} = ${status}`);
  if (currency) rules.push(Prisma.sql`e."currency" = ${currency}::"Currency"`);
  if (project) rules.push(Prisma.sql`e."projectId" = ${project}::uuid`);
  if (search) {
    const pattern = containing(search);
    rules.push(Prisma.sql`(e."description" ILIKE ${pattern} OR e."payee" ILIKE ${pattern} OR e."reference" ILIKE ${pattern} OR p."name" ILIKE ${pattern})`);
  }
  return Prisma.join(rules, " AND ");
}

const findExpenses = (where: Prisma.Sql, order: Prisma.Sql, limit: number, skip = 0) =>
  getDb().$queryRaw<ExpenseListItem[]>`
    SELECT e."id"::text AS "id", e."description", e."category"::text AS "category", e."payee", p."name" AS "project", ${statusSql()} AS "status", e."currency"::text AS "currency",
           e."amount"::text AS "amount", e."spentOn"::text AS "spentOn", e."dueDate"::text AS "dueDate", e."paidOn"::text AS "paidOn"
    FROM ${from} WHERE ${where} ORDER BY ${order} LIMIT ${limit}::int OFFSET ${skip}::int`;

export async function listExpenses(criteria: ExpenseCriteria): Promise<ExpenseList> {
  const where = matching(criteria);
  const order = orders[criteria.sort];
  const [[count], found] = await Promise.all([getDb().$queryRaw<{ total: number }[]>`SELECT count(*)::int AS "total" FROM ${from} WHERE ${where}`, findExpenses(where, order, PER_PAGE, (criteria.page - 1) * PER_PAGE)]);
  const total = count?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(criteria.page, pages);
  return { criteria: { ...criteria, page }, rows: page === criteria.page ? found : await findExpenses(where, order, PER_PAGE, (page - 1) * PER_PAGE), total, pages };
}

/** Unpaid expenses with a due date, soonest first. */
export const listUpcomingExpenses = (limit: number) => findExpenses(Prisma.sql`e."archivedAt" IS NULL AND e."paidOn" IS NULL AND e."dueDate" IS NOT NULL`, orders.due, limit);

export async function getExpense(id: string) {
  const [[summary], found] = await Promise.all([
    findExpenses(Prisma.sql`e."id" = ${id}::uuid`, orders.newest, 1),
    getDb().expense.findUnique({ where: { id }, select: { version: true, method: true, reference: true, receipt: true, notes: true, archivedAt: true, createdAt: true, updatedAt: true, createdBy: { select: { name: true } }, project: { select: { id: true, name: true } } } }),
  ]);
  if (!summary || !found) return null;
  const { project: projectRef, createdBy, archivedAt, createdAt, updatedAt, ...rest } = found;
  return { ...summary, ...rest, projectRef, createdBy: createdBy.name, archivedAt: archivedAt?.toISOString() ?? null, createdAt: createdAt.toISOString(), updatedAt: updatedAt.toISOString() };
}

/* ── Changing ────────────────────────────────────────────────────────── */

const columns = ({ spentOn, dueDate, paidOn, ...input }: ExpenseInput) => ({ ...input, spentOn: new Date(`${spentOn}T00:00:00Z`), dueDate: fromDay(dueDate), paidOn: fromDay(paidOn) });

async function assertProject(tx: Db, actor: StudioAccess, projectId: string | null): Promise<void> {
  if (projectId && !(await tx.project.count({ where: { AND: [visibleWhere(actor), { id: projectId }] } }))) throw new NothingChanged("That project no longer exists. Choose another.");
}

/** Holds the row until the transaction ends, so changes to one expense run one at a time. */
async function lockExpense(tx: Db, id: string) {
  await tx.$queryRaw`SELECT 1 AS "locked" FROM "expenses" WHERE "id" = ${id}::uuid FOR UPDATE`;
  const expense = await tx.expense.findUnique({ where: { id } });
  if (!expense) throw new RecordMissing();
  return { ...expense, amount: expense.amount.toFixed(2), spentOn: toDay(expense.spentOn), dueDate: toDay(expense.dueDate), paidOn: toDay(expense.paidOn) };
}

async function saveExpense(tx: Db, id: string, version: number, data: Omit<Prisma.ExpenseUncheckedUpdateManyInput, "id" | "version">): Promise<void> {
  const { count } = await tx.expense.updateMany({ where: { id, version }, data: { ...data, version: { increment: 1 } } });
  if (!count) throw new StaleRecord();
}

const fieldNames = ["description", "category", "payee", "currency", "amount", "spentOn", "dueDate", "paidOn", "method", "reference", "receipt", "projectId", "notes"] as const;

/** An earlier try of the same form has already saved it. */
class AlreadySaved extends Error {
  override name = "AlreadySaved";
}

/**
 * Saves a new expense under the id its form chose, and returns that id. Trying
 * the same form again sends the same id, which the database can hold only once,
 * so nothing is added or logged twice. Two forms never share an id, so equal
 * expenses entered separately are both kept.
 */
export const createExpense = (id: string, input: ExpenseInput) =>
  changeWork("expenses.manage", "expense.created", async ({ tx, actor, audit }) => {
    await assertProject(tx, actor, input.projectId);
    // If the first try is still being saved, this waits for it.
    const { count } = await tx.expense.createMany({ data: { ...columns(input), id, createdById: actor.userId }, skipDuplicates: true });
    if (!count) {
      const saved = await lockExpense(tx, id);
      if (saved.createdById !== actor.userId) throw new NothingChanged("This couldn't be added. Open Add expense again and re-enter it.");
      if (fieldNames.some((field) => saved[field] !== input[field])) throw new NothingChanged("An earlier try was saved, with different details. Check it in the Expenses list. If this is a separate expense, open Add expense again.");
      throw new AlreadySaved();
    }
    await audit({ action: "expense.created", target: { type: "expense", id } });
    return id;
  }).catch((error: unknown) => {
    if (error instanceof AlreadySaved) return id;
    throw error;
  });

/**
 * The only way to change an expense's details, and closed once it's paid.
 *
 * For Phase 6: receipts and other files belong in a table of their own that
 * points to the expense, with their own actions. Those must not write to this
 * table or go through here, so a paid expense can gain a file and still be exactly
 * what was paid.
 */
export const updateExpense = (id: string, version: number, input: ExpenseInput) =>
  changeWork("expenses.manage", "expense.updated", async ({ tx, actor, audit }) => {
    const expense = await lockExpense(tx, id);
    if (expense.version !== version) throw new StaleRecord();
    if (expense.archivedAt) throw new NothingChanged("This expense is archived. Restore it first.");
    // The saved record decides, whatever the form says. Marking an unpaid one as paid is the last edit it can have.
    if (expense.paidOn) throw new NothingChanged("This expense is paid, so it can't be edited. If it's wrong, archive it and add a correct one.");
    const fields = fieldNames.filter((field) => expense[field] !== input[field]);
    if (!fields.length) throw new NothingChanged("There are no changes to save.");
    if (fields.includes("projectId")) await assertProject(tx, actor, input.projectId);
    await saveExpense(tx, id, version, columns(input));
    await audit({ action: "expense.updated", target: { type: "expense", id }, details: { fields } });
  });

export const setExpenseArchived = (id: string, version: number, archive: boolean) => {
  const action = archive ? "expense.archived" : "expense.restored";
  return changeWork("expenses.manage", action, async ({ tx, audit }) => {
    const expense = await lockExpense(tx, id);
    if ((expense.archivedAt !== null) === archive) throw new NothingChanged(archive ? "This expense is already archived." : "This expense isn't archived.");
    await saveExpense(tx, id, version, { archivedAt: archive ? new Date() : null });
    await audit({ action, target: { type: "expense", id } });
  });
};
