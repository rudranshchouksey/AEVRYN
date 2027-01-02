import Link from "next/link";
import { BudgetForm } from "@/components/admin/expense-form";
import { DataTable, Money, Section } from "@/components/admin/finance-parts";
import { LocalTime } from "@/components/admin/local-time";
import { getProjectMoney } from "@/lib/server/studio/finance";
import type { PermissionKey } from "@/lib/studio/access";
import { emptyExpenseCriteria, emptyInvoiceCriteria, expenseListPath, invoiceListPath } from "@/lib/studio/finance";

/** A project's money. Render it only for people with `finance.view` who can see the project. */
export async function ProjectMoney({ projectId, permissions, archived }: { projectId: string; permissions: ReadonlySet<string>; archived: boolean }) {
  const { totals, budget, version, changes } = await getProjectMoney(projectId);
  const can = (permission: PermissionKey) => permissions.has(permission);
  const link = "inline-flex min-h-11 items-center text-link underline underline-offset-4";
  return (
    <Section id="money" title="Money" note="Everything recorded for this project, whatever its date, without drafts, cancelled invoices, voided payments and archived expenses. Invoiced is what was billed, with tax. Payments received is what clients have paid. Invoiced less expenses isn't profit: it includes tax, and leaves out time, salaries and anything not recorded here.">
      <DataTable
        caption="Project money by currency"
        columns={["Currency", "Invoiced, with tax", "Payments received", "Left to pay", "Expenses", "Invoiced less expenses", "Budget", "Budget less expenses"]}
        numbers={[1, 2, 3, 4, 5, 6, 7]}
        empty="Nothing recorded, and no budget set."
        rows={totals.map((row) => ({
          key: row.currency,
          cells: [row.currency, ...[row.invoiced, row.received, row.outstanding, row.expenses, row.difference, row.budget, row.left].map((amount, index) => (amount === null ? "Not set" : <Money key={index} amount={amount} currency={row.currency} />))],
        }))}
      />
      <p className="mt-4 flex flex-wrap gap-x-6 text-small">
        {can("invoices.view") && (
          <Link href={invoiceListPath({ ...emptyInvoiceCriteria, project: projectId })} prefetch={false} className={link}>
            Invoices
          </Link>
        )}
        {can("expenses.view") && (
          <Link href={expenseListPath({ ...emptyExpenseCriteria, project: projectId })} prefetch={false} className={link}>
            Expenses
          </Link>
        )}
        {can("invoices.manage") && (
          <Link href={`/admin/finance/invoices/new?project=${projectId}`} prefetch={false} className={link}>
            New invoice
          </Link>
        )}
        {can("expenses.manage") && (
          <Link href={`/admin/finance/expenses/new?project=${projectId}`} prefetch={false} className={link}>
            Add expense
          </Link>
        )}
      </p>
      {can("budgets.manage") && !archived && <BudgetForm projectId={projectId} budget={budget} version={version} />}
      {changes.length > 0 && (
        <>
          <h3 className="mt-8 font-medium">Budget history</h3>
          <DataTable
            caption="Every change to this project's budget, newest first"
            columns={["Changed", "By", "From", "To"]}
            numbers={[2, 3]}
            empty=""
            rows={changes.map((change) => ({
              key: String(change.version),
              cells: [<LocalTime key="at" iso={change.at} />, change.by, change.from ? <Money key="from" {...change.from} /> : "No budget", change.to ? <Money key="to" {...change.to} /> : "Removed"],
            }))}
          />
        </>
      )}
    </Section>
  );
}
