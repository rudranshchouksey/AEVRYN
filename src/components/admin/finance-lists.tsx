"use client";

import { findExpenses, findInvoices } from "@/app/admin/finance/actions";
import { findClientOptions, findProjectOptions } from "@/app/admin/projects/actions";
import { FilterList } from "@/components/admin/filter-list";
import { Money } from "@/components/admin/finance-parts";
import { ExpenseBadge, InvoiceBadge } from "@/components/admin/plain-badge";
import { RecordLink } from "@/components/admin/record-link";
import { Day, Fact } from "@/components/admin/work-parts";
import type { ExpenseList as Expenses, ExpenseListItem } from "@/lib/server/studio/expenses";
import type { InvoiceList as Invoices, InvoiceListItem } from "@/lib/server/studio/invoices";
import type { Option } from "@/lib/server/studio/projects";
import { emptyExpenseCriteria, emptyInvoiceCriteria, EXPENSE_CATEGORIES, EXPENSE_SORTS, EXPENSE_STATUSES, type ExpenseCriteria, expenseListPath, INVOICE_SORTS, INVOICE_VIEWS, type InvoiceCriteria, invoiceListPath } from "@/lib/studio/finance";
import { CURRENCIES } from "@/lib/studio/money";

const top = "flex flex-wrap items-center justify-between gap-x-6 gap-y-2";
const heading = "min-w-0 font-sans text-body font-medium break-words";
const facts = "mt-2 grid grid-cols-2 gap-x-6 gap-y-3 text-small sm:grid-cols-4";

export type PickerChoices = { selected: Option | null; options: Option[] } | null;
const clientPicker = (choices: PickerChoices) => (choices ? [{ name: "client", label: "Client", many: "clients", find: findClientOptions, ...choices }] : []);
const projectPicker = (choices: PickerChoices) => (choices ? [{ name: "project", label: "Project", many: "projects", find: findProjectOptions, ...choices }] : []);

/** `clients` and `projects` are null for people who can't see those. */
export function InvoiceList({ list, clients, projects }: { list: Invoices; clients: PickerChoices; projects: PickerChoices }) {
  return (
    <FilterList<InvoiceCriteria, InvoiceListItem>
      first={list}
      find={findInvoices}
      pathFor={invoiceListPath}
      defaults={emptyInvoiceCriteria}
      label="invoice"
      many="invoices"
      searchHint="Number, client or project"
      filters={[
        { name: "status", label: "Status", options: INVOICE_VIEWS },
        { name: "currency", label: "Currency", options: CURRENCIES },
      ]}
      sorts={INVOICE_SORTS}
      pickers={[...clientPicker(clients), ...projectPicker(projects)]}
      none="Invoices appear here once someone writes one."
      row={(invoice) => (
        <>
          <div className={top}>
            <h2 className={heading}>
              <RecordLink href={`/admin/finance/invoices/${invoice.id}`}>{invoice.number ?? "Draft"}</RecordLink>
            </h2>
            <InvoiceBadge status={invoice.status} />
          </div>
          <dl className={facts}>
            <Fact label="Client">{invoice.client}</Fact>
            <Fact label="Total">
              <Money amount={invoice.total} currency={invoice.currency} />
            </Fact>
            <Fact label="Left to pay">{invoice.status === "DRAFT" || invoice.status === "CANCELLED" ? "Nothing" : <Money amount={invoice.balance} currency={invoice.currency} />}</Fact>
            <Fact label="Due">
              <Day day={invoice.dueDate} />
            </Fact>
            {invoice.project && <Fact label="Project">{invoice.project}</Fact>}
          </dl>
        </>
      )}
    />
  );
}

export function ExpenseList({ list, projects }: { list: Expenses; projects: PickerChoices }) {
  return (
    <FilterList<ExpenseCriteria, ExpenseListItem>
      first={list}
      find={findExpenses}
      pathFor={expenseListPath}
      defaults={emptyExpenseCriteria}
      label="expense"
      many="expenses"
      searchHint="Description, payee, reference or project"
      filters={[
        { name: "category", label: "Category", options: EXPENSE_CATEGORIES },
        { name: "status", label: "Status", options: EXPENSE_STATUSES },
        { name: "currency", label: "Currency", options: CURRENCIES },
      ]}
      sorts={EXPENSE_SORTS}
      pickers={projectPicker(projects)}
      none="Expenses appear here once someone records one."
      row={(expense) => (
        <>
          <div className={top}>
            <h2 className={heading}>
              <RecordLink href={`/admin/finance/expenses/${expense.id}`}>{expense.description}</RecordLink>
            </h2>
            <ExpenseBadge status={expense.status} />
          </div>
          <dl className={facts}>
            <Fact label="Amount">
              <Money amount={expense.amount} currency={expense.currency} />
            </Fact>
            <Fact label="Category">{EXPENSE_CATEGORIES[expense.category]}</Fact>
            <Fact label="Date">
              <Day day={expense.spentOn} />
            </Fact>
            <Fact label={expense.paidOn ? "Paid" : "Due"}>
              <Day day={expense.paidOn ?? expense.dueDate} />
            </Fact>
            {expense.payee && <Fact label="Payee">{expense.payee}</Fact>}
            {expense.project && <Fact label="Project">{expense.project}</Fact>}
          </dl>
        </>
      )}
    />
  );
}
