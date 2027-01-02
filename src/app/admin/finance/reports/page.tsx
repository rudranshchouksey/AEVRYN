import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { DataTable, Money, Section } from "@/components/admin/finance-parts";
import { DateInput } from "@/components/admin/inputs";
import { Day } from "@/components/admin/work-parts";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { expensesByCategory, invoicesByStatus, receivablesByClient, REPORT_ROWS, totalsByCurrency, totalsByMonth, totalsByProject } from "@/lib/server/studio/finance";
import { readPeriod } from "@/lib/server/studio/finance-input";
import { EXPENSE_CATEGORIES, financialYear, INVOICE_STATUSES, yearLabel, yearRange, yearSoFar } from "@/lib/studio/finance";
import { today } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Financial reports" };

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const more = (rows: unknown[]) => (rows.length > REPORT_ROWS ? ` Only the first ${REPORT_ROWS} rows are shown.` : "");

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("reports.view");
  const period = readPeriod(await searchParams);
  const [totals, months, statuses, owed, categories, projects] = await Promise.all([totalsByCurrency(period), totalsByMonth(period), invoicesByStatus(period), receivablesByClient(), expensesByCategory(period), totalsByProject(period)]);
  const year = financialYear(today());

  return (
    <AdminShell access={access} current="/admin/finance/reports">
      <h1 className="text-display-md">Financial reports</h1>
      <p className="mt-2 text-fg-muted">
        <Day day={period.from} /> to <Day day={period.to} />. Worked out from what is recorded here, so not a set of accounts or a tax record. Currencies are never added together.
      </p>
      <form method="get" aria-label="Report dates" className="mt-8 grid items-end gap-4 sm:grid-cols-3">
        <DateInput name="from" label="From" required value={period.from} />
        <DateInput name="to" label="To" required value={period.to} />
        <div>
          <Button type="submit">Show</Button>
        </div>
      </form>
      <p className="mt-2 flex flex-wrap gap-x-6 text-small">
        {[year, year - 1].map((start) => {
          const { from, to } = start === year ? yearSoFar() : yearRange(start);
          return (
            <Link key={start} href={`/admin/finance/reports?from=${from}&to=${to}`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
              Year {yearLabel(start)}
              {start === year && " so far"}
            </Link>
          );
        })}
      </p>

      <Section id="totals" title="Totals" note="Invoiced is what was billed, with tax, by invoice date. Payments received count by the day they arrived, and expenses by expense date, paid or not. Expenses dated after today count only if the dates above reach them.">
        <DataTable caption="Totals for these dates" columns={["Currency", "Invoiced, with tax", "Payments received", "Expenses"]} numbers={[1, 2, 3]} empty="Nothing is recorded for these dates." rows={totals.map((row) => ({ key: row.currency, cells: [
            row.currency,
            <Money key="invoiced" amount={row.invoiced} currency={row.currency} />,
            <Money key="received" amount={row.received} currency={row.currency} />,
            <Money key="expenses" amount={row.expenses} currency={row.currency} />,
          ] }))} />
      </Section>
      <Section id="months" title="By month" note="Invoiced by invoice date, payments by the day they arrived, expenses by expense date. Months with nothing recorded are left out.">
        <DataTable
          caption="Invoiced, received and spent by month"
          columns={["Month", "Currency", "Invoiced, with tax", "Payments received", "Expenses"]}
          numbers={[2, 3, 4]}
          empty="Nothing is recorded for these dates."
          rows={months.map((row) => ({ key: `${row.month}-${row.currency}`, cells: [monthName.format(new Date(`${row.month}-01T00:00:00Z`)), ...[
            row.currency,
            <Money key="invoiced" amount={row.invoiced} currency={row.currency} />,
            <Money key="received" amount={row.received} currency={row.currency} />,
            <Money key="expenses" amount={row.expenses} currency={row.currency} />,
          ]] }))}
        />
      </Section>
      <Section id="statuses" title="Invoices by status" note="Invoices whose invoice date is in this period, with the status each one has today. Archived ones are left out.">
        <DataTable
          caption="Invoices by status"
          columns={["Status", "Currency", "Invoices", "Total, with tax"]}
          numbers={[2, 3]}
          empty="No invoices for these dates."
          rows={statuses.map((row) => ({ key: `${row.status}-${row.currency}`, cells: [INVOICE_STATUSES[row.status], row.currency, row.invoices, <Money key="total" amount={row.total} currency={row.currency} />] }))}
        />
      </Section>
      <Section id="owed" title="Owed by client" note={`Unpaid amounts with tax, as of today, whatever the dates above.${more(owed)}`}>
        <DataTable
          caption="Outstanding amounts by client"
          columns={["Client", "Currency", "Unpaid invoices", "Left to pay", "Overdue"]}
          numbers={[2, 3, 4]}
          empty="Nothing is owed."
          rows={owed.slice(0, REPORT_ROWS).map((row, index) => ({ key: String(index), cells: [row.client, row.currency, row.invoices, <Money key="left" amount={row.outstanding} currency={row.currency} />, <Money key="late" amount={row.overdue} currency={row.currency} />] }))}
        />
      </Section>
      <Section id="categories" title="Expenses by category" note="By expense date, paid or not.">
        <DataTable
          caption="Expenses by category"
          columns={["Category", "Currency", "Expenses", "Total", "Still unpaid"]}
          numbers={[2, 3, 4]}
          empty="No expenses for these dates."
          rows={categories.map((row) => ({ key: `${row.category}-${row.currency}`, cells: [EXPENSE_CATEGORIES[row.category], row.currency, row.expenses, <Money key="total" amount={row.total} currency={row.currency} />, <Money key="unpaid" amount={row.unpaid} currency={row.currency} />] }))}
        />
      </Section>
      <Section id="projects" title="By project" note={`Only money linked to a project, by the same dates as the totals. The last column isn't profit: it includes tax, and leaves out time, salaries and anything not recorded here.${more(projects)}`}>
        <DataTable
          caption="Totals by project"
          columns={["Project", "Currency", "Invoiced, with tax", "Payments received", "Expenses", "Invoiced less expenses"]}
          numbers={[2, 3, 4, 5]}
          empty="No project has money recorded for these dates."
          rows={projects.slice(0, REPORT_ROWS).map((row) => ({ key: `${row.id}-${row.currency}`, cells: [row.name, ...[
            row.currency,
            <Money key="invoiced" amount={row.invoiced} currency={row.currency} />,
            <Money key="received" amount={row.received} currency={row.currency} />,
            <Money key="expenses" amount={row.expenses} currency={row.currency} />,
          ], <Money key="difference" amount={row.difference} currency={row.currency} />] }))}
        />
      </Section>
    </AdminShell>
  );
}
