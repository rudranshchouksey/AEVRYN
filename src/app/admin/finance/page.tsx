import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { DataTable, Money, Section } from "@/components/admin/finance-parts";
import { InvoiceBadge, ExpenseBadge } from "@/components/admin/plain-badge";
import { Day } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { listUpcomingExpenses } from "@/lib/server/studio/expenses";
import { receivables, totalsByCurrency, totalsByMonth, totalsByProject } from "@/lib/server/studio/finance";
import { listUnpaid } from "@/lib/server/studio/invoices";
import { emptyInvoiceCriteria, financialYear, invoiceListPath, yearLabel, yearSoFar } from "@/lib/studio/finance";
import { today } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Finance" };

const ROWS = 10;
const link = "text-link underline underline-offset-4";
const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function FinancePage() {
  const access = await requirePermission("finance.view");
  const seesInvoices = access.permissions.has("invoices.view");
  const seesExpenses = access.permissions.has("expenses.view");
  const year = financialYear(today());
  // Nothing dated after today is part of this year's totals yet.
  const period = yearSoFar();
  const [totals, owed, months, projects, unpaid, upcoming] = await Promise.all([totalsByCurrency(period), receivables(), totalsByMonth(period), totalsByProject(period, ROWS), seesInvoices ? listUnpaid(ROWS) : [], seesExpenses ? listUpcomingExpenses(ROWS) : []]);

  return (
    <AdminShell access={access} current="/admin/finance">
      <h1 className="text-display-md">Finance</h1>
      <p className="mt-2 text-fg-muted">Worked out from what is recorded here. It isn&rsquo;t a set of accounts or a tax record. Currencies are never added together.</p>

      <Section id="year" title={`This financial year so far, ${yearLabel(year)}`} note="Invoiced is what was billed, with tax, by invoice date. It isn't money received: payments are counted separately, by the day they arrived. Expenses count by expense date, paid or not, up to today.">
        <DataTable caption="Totals this financial year" columns={["Currency", "Invoiced, with tax", "Payments received", "Expenses"]} numbers={[1, 2, 3]} empty="Nothing is recorded for this year yet." rows={totals.map((row) => ({ key: row.currency, cells: [
            row.currency,
            <Money key="invoiced" amount={row.invoiced} currency={row.currency} />,
            <Money key="received" amount={row.received} currency={row.currency} />,
            <Money key="expenses" amount={row.expenses} currency={row.currency} />,
          ] }))} />
      </Section>

      <Section id="owed" title="Owed to AEVRYN now" note="Every unpaid amount on issued invoices, with tax, from any year.">
        <DataTable
          caption="Outstanding invoices by currency"
          columns={["Currency", "Left to pay", "Overdue", "Unpaid invoices", "Overdue invoices"]}
          numbers={[1, 2, 3, 4]}
          empty="Nothing is owed."
          rows={owed.map((row) => ({ key: row.currency, cells: [row.currency, <Money key="left" amount={row.outstanding} currency={row.currency} />, <Money key="late" amount={row.overdue} currency={row.currency} />, row.invoices, row.late] }))}
        />
      </Section>

      {seesInvoices && (
        <Section id="unpaid" title="Waiting for payment" note={`The ${ROWS} due soonest.`}>
          <DataTable
            caption="Invoices waiting for payment"
            columns={["Invoice", "Client", "Due", "Left to pay", "Status"]}
            numbers={[3]}
            empty="No invoices are waiting for payment."
            rows={unpaid.map((row) => ({
              key: row.id,
              cells: [
                <Link key="invoice" href={`/admin/finance/invoices/${row.id}`} prefetch={false} className={link}>
                  {row.number}
                </Link>,
                row.client,
                <Day key="due" day={row.dueDate} />,
                <Money key="left" amount={row.balance} currency={row.currency} />,
                <InvoiceBadge key="status" status={row.status} />,
              ],
            }))}
          />
          <p className="mt-4 text-small">
            <Link href={invoiceListPath({ ...emptyInvoiceCriteria, status: "unpaid", sort: "due" })} prefetch={false} className={`inline-flex min-h-11 items-center ${link}`}>
              All unpaid invoices
            </Link>
          </p>
        </Section>
      )}

      {seesExpenses && (
        <Section id="upcoming" title="To pay" note={`Unpaid expenses with a due date, the ${ROWS} soonest.`}>
          <DataTable
            caption="Expenses to pay"
            columns={["Expense", "Payee", "Due", "Amount", "Status"]}
            numbers={[3]}
            empty="No unpaid expenses have a due date."
            rows={upcoming.map((row) => ({
              key: row.id,
              cells: [
                <Link key="expense" href={`/admin/finance/expenses/${row.id}`} prefetch={false} className={link}>
                  {row.description}
                </Link>,
                row.payee ?? "Not added",
                <Day key="due" day={row.dueDate} />,
                <Money key="amount" amount={row.amount} currency={row.currency} />,
                <ExpenseBadge key="status" status={row.status} />,
              ],
            }))}
          />
        </Section>
      )}

      <Section id="months" title="By month" note="This financial year up to today, by the same dates as above. Months with nothing recorded are left out.">
        <DataTable
          caption="Totals by month"
          columns={["Month", "Currency", "Invoiced, with tax", "Payments received", "Expenses"]}
          numbers={[2, 3, 4]}
          empty="Nothing is recorded for this year yet."
          rows={months.map((row) => ({ key: `${row.month}-${row.currency}`, cells: [monthName.format(new Date(`${row.month}-01T00:00:00Z`)), ...[
            row.currency,
            <Money key="invoiced" amount={row.invoiced} currency={row.currency} />,
            <Money key="received" amount={row.received} currency={row.currency} />,
            <Money key="expenses" amount={row.expenses} currency={row.currency} />,
          ]] }))}
        />
      </Section>

      <Section id="projects" title="Projects" note={`This financial year up to today, the ${ROWS} with the latest records. Invoiced less expenses isn't profit.`}>
        <DataTable
          caption="Totals by project"
          columns={["Project", "Currency", "Invoiced, with tax", "Payments received", "Expenses"]}
          numbers={[2, 3, 4]}
          empty="No project has any money recorded this year."
          rows={projects.slice(0, ROWS).map((row) => ({
            key: `${row.id}-${row.currency}`,
            cells: [
              <Link key="project" href={`/admin/projects/${row.id}`} prefetch={false} className={link}>
                {row.name}
              </Link>,
              ...[
            row.currency,
            <Money key="invoiced" amount={row.invoiced} currency={row.currency} />,
            <Money key="received" amount={row.received} currency={row.currency} />,
            <Money key="expenses" amount={row.expenses} currency={row.currency} />,
          ],
            ],
          }))}
        />
      </Section>
    </AdminShell>
  );
}
