import "server-only";
import { z } from "zod";
import { emptyExpenseCriteria, emptyInvoiceCriteria, EXPENSE_CATEGORIES, EXPENSE_SORTS, EXPENSE_STATUSES, type ExpenseCriteria, FINANCE_LIMITS as LIMITS, INVOICE_SORTS, INVOICE_VIEWS, type InvoiceCriteria, PAYMENT_METHODS, yearSoFar } from "@/lib/studio/finance";
import { CURRENCIES, lineAmount, MOST, parseHundredths, toDecimal } from "@/lib/studio/money";
import { today } from "@/lib/studio/projects";
import { check, type FieldErrors, keys, line, orNull, paragraphs, type Parsed } from "./client-input";
import { anyOf, archived, day, failed, fromForm, idOrEmpty, optionalId, outOfOrder, page, search } from "./work-input";

/** Checks everything the browser sends about invoices, payments, expenses and budgets. Totals sent by the browser are never read. */

/** Kept as text such as "1250.50", never as a number, so nothing is lost. */
const hundredths = (message: string, allowZero: boolean, most = MOST) =>
  z.string().transform((value, context) => {
    const amount = parseHundredths(value);
    if (amount !== null && amount <= most && (allowZero || amount > BigInt(0))) return toDecimal(amount);
    context.addIssue({ code: "custom", message });
    return z.NEVER;
  });
const amount = hundredths("Enter an amount above zero, like 1250.50, without commas.", false);

/** A date that must be given. */
const requiredDay = day.transform((value, context) => {
  if (value) return value;
  context.addIssue({ code: "custom", message: "Enter a date." });
  return z.NEVER;
});

const currency = z.enum(keys(CURRENCIES), "Choose a currency.");
const notes = paragraphs(LIMITS.notes).transform(orNull);
const reference = line(LIMITS.reference).transform(orNull);
/** Things that have already happened can't be dated later than today. */
const inFuture = (value: string | null) => value !== null && value > today();

const invoice = z.object({
  clientId: z.uuid("Choose a client."),
  projectId: optionalId,
  currency,
  issueDate: requiredDay,
  dueDate: requiredDay,
  discount: z.string().transform((value) => value.trim() || "0").pipe(hundredths("Enter an amount like 500, or leave it empty.", true)),
  taxName: line(LIMITS.taxName).transform(orNull),
  taxRate: z.union([z.literal("").transform(() => null), hundredths("Enter a percentage from 0 to 100, like 18.", true, BigInt(10_000))], "Enter a percentage from 0 to 100, like 18."),
  notes,
});
const invoiceLine = z.object({
  description: line(LIMITS.description).min(1, "enter a description."),
  quantity: hundredths("enter a quantity above zero, like 1 or 2.5.", false, BigInt("9999999999")),
  unitPrice: hundredths("enter a price like 1250.50, without commas.", true),
});
export type InvoiceLineInput = z.output<typeof invoiceLine>;
export type InvoiceInput = z.output<typeof invoice> & { lines: InvoiceLineInput[] };

/** The form repeats these three names once for each line, so equal positions belong together. */
function readLines(form: FormData): Parsed<InvoiceLineInput[]> {
  const column = (name: string) => (form instanceof FormData ? form.getAll(name).map((value) => (typeof value === "string" ? value : "")) : []);
  const [descriptions, quantities, prices] = [column("lineDescription"), column("lineQuantity"), column("linePrice")];
  if (descriptions.length !== quantities.length || quantities.length !== prices.length || descriptions.length > LIMITS.lines) return failed({ lines: `Use ${LIMITS.lines} lines or fewer.` });
  const lines: InvoiceLineInput[] = [];
  for (const [index, description] of descriptions.entries()) {
    const read = invoiceLine.safeParse({ description, quantity: quantities[index], unitPrice: prices[index] });
    if (!read.success) return failed({ lines: `Line ${index + 1}: ${read.error.issues[0]?.message}` });
    lines.push(read.data);
  }
  return lines.length ? { ok: true, data: lines } : failed({ lines: "Add at least one line." });
}

export function readInvoiceForm(form: FormData): Parsed<InvoiceInput> {
  const input = check(invoice, form);
  const lines = readLines(form);
  if (!input.ok || !lines.ok) return failed({ ...(input.ok ? {} : input.errors), ...(lines.ok ? {} : lines.errors) });
  const errors: FieldErrors = {};
  if (outOfOrder(input.data.issueDate, input.data.dueDate)) errors.dueDate = "The due date can't be before the invoice date.";
  if ((input.data.taxName === null) !== (input.data.taxRate === null)) errors.taxRate = "Enter both a tax name and a percentage, or neither.";
  const cents = (value: string) => parseHundredths(value) ?? BigInt(0);
  if (lines.data.some((item) => lineAmount(cents(item.quantity), cents(item.unitPrice)) > MOST)) errors.lines = "A line's amount is too large.";
  return Object.keys(errors).length ? failed(errors) : { ok: true, data: { ...input.data, lines: lines.data } };
}

const payment = z.object({
  amount,
  receivedOn: requiredDay.refine((value) => !inFuture(value), "This can't be in the future."),
  method: z.enum(keys(PAYMENT_METHODS), "Choose how it was paid."),
  reference,
  notes,
});
export type PaymentInput = z.output<typeof payment>;
export const readPaymentForm = (form: FormData) => check(payment, form);

/** Why an invoice is cancelled or a payment voided. */
const reason = z.object({ reason: paragraphs(LIMITS.reason).pipe(z.string().min(1, "Enter a reason.")) });
export const readReasonForm = (form: FormData) => check(reason, form);

const expense = z.object({
  description: line(LIMITS.description).min(1, "Enter what it was for."),
  category: z.enum(keys(EXPENSE_CATEGORIES), "Choose a category."),
  payee: line(LIMITS.short).transform(orNull),
  currency,
  amount,
  spentOn: requiredDay,
  dueDate: day,
  paidOn: day.refine((value) => !inFuture(value), "This can't be in the future. Leave it empty until it's paid."),
  method: z.union([z.literal("").transform(() => null), z.enum(keys(PAYMENT_METHODS))], "Choose from the list."),
  reference,
  receipt: line(LIMITS.receipt).transform(orNull),
  projectId: optionalId,
  notes,
});
export type ExpenseInput = z.output<typeof expense>;

export function readExpenseForm(form: FormData): Parsed<ExpenseInput> {
  const input = check(expense, form);
  return input.ok && input.data.method && !input.data.paidOn ? failed({ paidOn: "Enter when it was paid, or leave the payment method empty." }) : input;
}

const budget = z.object({ currency, amount });
export const readBudgetForm = (form: FormData) => check(budget, form);

const invoiceCriteria = z.object({ search, status: anyOf(INVOICE_VIEWS), currency: anyOf(CURRENCIES), client: idOrEmpty, project: idOrEmpty, archived, sort: z.enum(keys(INVOICE_SORTS)).catch("newest"), page });
const expenseCriteria = z.object({ search, category: anyOf(EXPENSE_CATEGORIES), status: anyOf(EXPENSE_STATUSES), currency: anyOf(CURRENCIES), project: idOrEmpty, archived, sort: z.enum(keys(EXPENSE_SORTS)).catch("newest"), page });
export const readInvoiceCriteria = (values: Record<string, unknown>): InvoiceCriteria => invoiceCriteria.parse(values);
export const readExpenseCriteria = (values: Record<string, unknown>): ExpenseCriteria => expenseCriteria.parse(values);
export const readInvoiceCriteriaForm = (form: FormData) => readInvoiceCriteria(fromForm(form, emptyInvoiceCriteria));
export const readExpenseCriteriaForm = (form: FormData) => readExpenseCriteria(fromForm(form, emptyExpenseCriteria));

export type Period = { from: string; to: string };

/** The dates a report covers, at most ten years. Anything invalid falls back to this financial year so far. */
export function readPeriod(values: Record<string, unknown>): Period {
  const read = z.object({ from: requiredDay, to: requiredDay }).safeParse(values);
  const sensible = read.success && read.data.from <= read.data.to && Number(read.data.to.slice(0, 4)) - Number(read.data.from.slice(0, 4)) <= 10;
  return sensible ? read.data : yearSoFar();
}
