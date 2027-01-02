"use server";

import { idSchema, readId, readVersion, text, versionSchema } from "@/lib/server/studio/client-input";
import * as expenses from "@/lib/server/studio/expenses";
import { saveBudget as saveProjectBudget } from "@/lib/server/studio/finance";
import { readBudgetForm, readExpenseCriteriaForm, readExpenseForm, readInvoiceCriteriaForm, readInvoiceForm, readPaymentForm, readReasonForm } from "@/lib/server/studio/finance-input";
import * as invoices from "@/lib/server/studio/invoices";
import { readVersionOrZero } from "@/lib/server/studio/work-input";
import { EXPENSE_UNCLEAR } from "@/lib/studio/finance";
import { checkDetails, invalid, read, save, saveAndOpen, type WorkResult } from "@/lib/server/studio/work-results";

/**
 * Everything here can be called by anyone, with any input. Input is checked
 * first, then each function in src/lib/server/studio/ checks access for itself.
 * Amounts and details travel in FormData, which Next.js leaves out of the
 * development log. Totals are always worked out on the server.
 */
export const findInvoices = async (form: FormData) => read("invoices.view", () => invoices.listInvoices(readInvoiceCriteriaForm(form)));
export const findExpenses = async (form: FormData) => read("expenses.view", () => expenses.listExpenses(readExpenseCriteriaForm(form)));

/** Writes a draft, or saves changes to one when the form has an id. */
export async function saveInvoice(form: FormData): Promise<WorkResult> {
  const input = readInvoiceForm(form);
  const path = (id: string) => `/admin/finance/invoices/${id}`;
  if (!form.has("id")) return input.ok ? saveAndOpen(() => invoices.createInvoice(input.data), path) : checkDetails(input.errors);
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  if (!input.ok) return checkDetails(input.errors);
  return saveAndOpen(() => invoices.updateInvoice(id, version, input.data).then(() => id), path);
}

const invoiceSteps = {
  issue: { change: invoices.issueInvoice, message: "Invoice issued." },
  archive: { change: (id: string, version: number) => invoices.setInvoiceArchived(id, version, true), message: "Invoice archived." },
  restore: { change: (id: string, version: number) => invoices.setInvoiceArchived(id, version, false), message: "Invoice restored." },
};

export async function changeInvoice(id: string, version: number, step: string): Promise<WorkResult> {
  const invoice = idSchema.safeParse(id);
  const seen = versionSchema.safeParse(version);
  if (!invoice.success || !seen.success || typeof step !== "string" || !Object.hasOwn(invoiceSteps, step)) return invalid;
  const { change, message } = invoiceSteps[step as keyof typeof invoiceSteps];
  return save(() => change(invoice.data, seen.data), message);
}

export async function cancelInvoice(form: FormData): Promise<WorkResult> {
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  const input = readReasonForm(form);
  return input.ok ? save(() => invoices.cancelInvoice(id, version, input.data.reason), "Invoice cancelled.") : checkDetails(input.errors);
}

export async function recordPayment(form: FormData): Promise<WorkResult> {
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  const input = readPaymentForm(form);
  return input.ok ? save(() => invoices.recordPayment(id, version, input.data), "Payment recorded.") : checkDetails(input.errors);
}

/** The form's id and version are the invoice's. */
export async function voidPayment(form: FormData): Promise<WorkResult> {
  const id = readId(form, "id");
  const paymentId = readId(form, "paymentId");
  const version = readVersion(form);
  if (!id || !paymentId || !version) return invalid;
  const input = readReasonForm(form);
  return input.ok ? save(() => invoices.voidPayment(id, version, paymentId, input.data.reason), "Payment voided.") : checkDetails(input.errors);
}

/** Adds an expense, or saves changes to one when the form has an id. A new one must bring the id it will have, in `newId`. */
export async function saveExpense(form: FormData): Promise<WorkResult> {
  const input = readExpenseForm(form);
  const path = (id: string) => `/admin/finance/expenses/${id}`;
  if (!form.has("id")) {
    const newId = readId(form, "newId");
    if (!newId) return invalid;
    return input.ok ? saveAndOpen(() => expenses.createExpense(newId, input.data), path, EXPENSE_UNCLEAR) : checkDetails(input.errors);
  }
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  if (!input.ok) return checkDetails(input.errors);
  return saveAndOpen(() => expenses.updateExpense(id, version, input.data).then(() => id), path);
}

export async function setExpenseArchived(id: string, version: number, archived: boolean): Promise<WorkResult> {
  const expense = idSchema.safeParse(id);
  const seen = versionSchema.safeParse(version);
  if (!expense.success || !seen.success || typeof archived !== "boolean") return invalid;
  return save(() => expenses.setExpenseArchived(expense.data, seen.data, archived), archived ? "Expense archived." : "Expense restored.");
}

/** Sets a project's budget. An empty amount removes it. */
export async function saveBudget(form: FormData): Promise<WorkResult> {
  const id = readId(form, "id");
  const version = readVersionOrZero(form);
  if (!id || version === undefined) return invalid;
  if (!text(form, "amount").trim()) return save(() => saveProjectBudget(id, version, null), "Budget removed.");
  const input = readBudgetForm(form);
  return input.ok ? save(() => saveProjectBudget(id, version, input.data), "Budget saved.") : checkDetails(input.errors);
}
