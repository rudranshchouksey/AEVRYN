import type { Currency } from "./money";
import { listPath, today } from "./projects";

/** Invoices, payments and expenses: labels, limits and list options shared by the pages and the server. */

/** What is saved is only Draft, Issued or Cancelled. The others are worked out from payments and dates. */
export const INVOICE_STATUSES = { DRAFT: "Draft", ISSUED: "Issued", PARTIALLY_PAID: "Partially paid", OVERDUE: "Overdue", PAID: "Paid", CANCELLED: "Cancelled" } as const;
export type InvoiceStatus = keyof typeof INVOICE_STATUSES;
/** "unpaid" means issued with something still to pay, whether or not it's overdue. */
export const INVOICE_VIEWS = { unpaid: "Waiting for payment", ...INVOICE_STATUSES } as const;

export const PAYMENT_METHODS = { BANK_TRANSFER: "Bank transfer", UPI: "UPI", CARD: "Card", CASH: "Cash", CHEQUE: "Cheque", OTHER: "Other" } as const;
export type PaymentMethod = keyof typeof PAYMENT_METHODS;
export const EXPENSE_CATEGORIES = {
  SOFTWARE: "Software and subscriptions",
  EQUIPMENT: "Equipment",
  CONTRACTORS: "Partners, creators and contractors",
  MARKETING: "Marketing",
  TRAVEL: "Travel",
  OFFICE: "Office",
  PROFESSIONAL_FEES: "Professional fees",
  BANK_CHARGES: "Bank charges",
  OTHER: "Other",
} as const;
export type ExpenseCategory = keyof typeof EXPENSE_CATEGORIES;
export const EXPENSE_STATUSES = { unpaid: "Unpaid", overdue: "Overdue", paid: "Paid" } as const;

export const FINANCE_LIMITS = { description: 300, short: 120, reference: 120, receipt: 300, notes: 4000, reason: 500, lines: 50, taxName: 40 } as const;

/** The financial year runs from April to March, and is named by the year it starts in. */
export const financialYear = (day: string) => Number(day.slice(0, 4)) - (day.slice(5, 7) < "04" ? 1 : 0);
export const yearLabel = (year: number) => `${year}-${String((year + 1) % 100).padStart(2, "0")}`;
export const yearRange = (year: number) => ({ from: `${year}-04-01`, to: `${year + 1}-03-31` });
/** This financial year up to today, so that expenses dated later don't count yet. */
export const yearSoFar = () => ({ from: yearRange(financialYear(today())).from, to: today() });
export const invoiceNumber = (year: number, count: number) => `AEV/${yearLabel(year)}/${String(count).padStart(4, "0")}`;

export const INVOICE_SORTS = { newest: "Newest first", due: "Due date", total: "Largest first" } as const;
export const EXPENSE_SORTS = { newest: "Newest first", due: "Due date", amount: "Largest first" } as const;

/** Safe to say, because each new-expense form can be saved only once. */
export const EXPENSE_UNCLEAR = "This may not have been saved. Try again from here: it can't be added twice.";

/** What a list shows. An empty string means "any". */
export type InvoiceCriteria = { search: string; status: keyof typeof INVOICE_VIEWS | ""; currency: Currency | ""; client: string; project: string; archived: boolean; sort: keyof typeof INVOICE_SORTS; page: number };
export type ExpenseCriteria = { search: string; category: ExpenseCategory | ""; status: keyof typeof EXPENSE_STATUSES | ""; currency: Currency | ""; project: string; archived: boolean; sort: keyof typeof EXPENSE_SORTS; page: number };
export const emptyInvoiceCriteria: InvoiceCriteria = { search: "", status: "", currency: "", client: "", project: "", archived: false, sort: "newest", page: 1 };
export const emptyExpenseCriteria: ExpenseCriteria = { search: "", category: "", status: "", currency: "", project: "", archived: false, sort: "newest", page: 1 };
export const invoiceListPath = (criteria: InvoiceCriteria) => listPath("/admin/finance/invoices", criteria, emptyInvoiceCriteria);
export const expenseListPath = (criteria: ExpenseCriteria) => listPath("/admin/finance/expenses", criteria, emptyExpenseCriteria);
