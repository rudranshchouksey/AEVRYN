"use client";

import { unstable_rethrow } from "next/navigation";
import { useRef } from "react";
import { saveBudget, saveExpense } from "@/app/admin/finance/actions";
import { findProjectOptions } from "@/app/admin/projects/actions";
import { DateInput, Select, TextArea, TextInput } from "@/components/admin/inputs";
import { RecordForm } from "@/components/admin/record-form";
import { RecordPicker } from "@/components/admin/record-picker";
import type { Option } from "@/lib/server/studio/projects";
import { EXPENSE_CATEGORIES, EXPENSE_UNCLEAR, type ExpenseCategory, FINANCE_LIMITS as LIMITS, PAYMENT_METHODS, type PaymentMethod } from "@/lib/studio/finance";
import { CURRENCIES, type Currency } from "@/lib/studio/money";

type Expense = { id: string; version: number; description: string; category: ExpenseCategory; payee: string | null; currency: Currency; amount: string; spentOn: string; dueDate: string | null; paidOn: string | null; method: PaymentMethod | null; reference: string | null; receipt: string | null; notes: string | null; projectRef: Option | null };
const wide = "sm:col-span-2";

export function ExpenseForm({ expense, projects, project = null, firstDay }: { expense?: Expense; projects: Option[]; project?: Option | null; firstDay: string }) {
  // Chosen on the first try and kept for every retry of this form, so the server can tell a retry from a new expense.
  const newId = useRef<string>(undefined);
  const add = async (form: FormData) => {
    newId.current ??= crypto.randomUUID();
    form.set("newId", newId.current);
    try {
      return await saveExpense(form);
    } catch (error) {
      // Lets the redirect to the saved expense through.
      unstable_rethrow(error);
      // The answer never arrived. Keeping the form open keeps its id.
      return { ok: false, message: EXPENSE_UNCLEAR };
    }
  };
  return (
    <RecordForm name={expense ? "Edit expense" : "Add expense"} action={expense ? saveExpense : add} id={expense?.id} version={expense?.version} submit={expense ? "Save changes" : "Add expense"} cancelHref={expense ? `/admin/finance/expenses/${expense.id}` : "/admin/finance/expenses"}>
      {(errors) => (
        <>
          <TextInput name="description" label="What it was for" required max={LIMITS.description} value={expense?.description} error={errors.description} className={wide} />
          <Select name="category" label="Category" required options={EXPENSE_CATEGORIES} none="Choose a category" value={expense?.category} error={errors.category} />
          <TextInput name="payee" label="Vendor or payee" max={LIMITS.short} value={expense?.payee} error={errors.payee} />
          <TextInput name="amount" label="Amount" required hint="The full amount, including any tax." inputMode="decimal" max={15} value={expense?.amount} error={errors.amount} />
          <Select name="currency" label="Currency" required options={CURRENCIES} value={expense?.currency ?? "INR"} error={errors.currency} />
          <DateInput name="spentOn" label="Expense date" required value={expense?.spentOn ?? firstDay} error={errors.spentOn} />
          <DateInput name="dueDate" label="Payment due" value={expense?.dueDate} error={errors.dueDate} />
          <DateInput name="paidOn" label="Paid on" hint="Leave it empty until it's paid. Once saved with a date, the expense can't be edited." value={expense?.paidOn} error={errors.paidOn} />
          <Select name="method" label="Payment method" hint="Only once it's paid." options={PAYMENT_METHODS} none="Not paid yet" value={expense?.method} error={errors.method} />
          <TextInput name="reference" label="Reference" hint="Never enter card or bank account numbers." max={LIMITS.reference} value={expense?.reference} error={errors.reference} />
          <TextInput name="receipt" label="Where the receipt is" hint="For example, a file name. Uploads come later." max={LIMITS.receipt} value={expense?.receipt} error={errors.receipt} />
          <RecordPicker name="projectId" label="Project" many="projects" none="No project" selected={expense ? expense.projectRef : project} options={projects} find={findProjectOptions} optional error={errors.projectId} className={wide} />
          <TextArea name="notes" label="Internal notes" max={LIMITS.notes} value={expense?.notes} error={errors.notes} className={wide} />
        </>
      )}
    </RecordForm>
  );
}

/** `version` is that of the newest budget change, and 0 if there has never been one. */
export function BudgetForm({ projectId, budget, version }: { projectId: string; budget: { currency: Currency; amount: string } | null; version: number }) {
  return (
    <details className="mt-3 border-b border-line pb-3">
      <summary className="flex min-h-11 cursor-pointer items-center font-medium">{budget ? "Change the budget" : "Set a budget"}</summary>
      <RecordForm name="Project budget" action={saveBudget} id={projectId} version={version} submit="Save budget" stays>
        {(errors) => (
          <>
            <TextInput name="amount" label="Amount" hint={budget ? "Leave it empty to remove the budget. Earlier amounts are kept." : undefined} required={!budget} inputMode="decimal" max={15} value={budget?.amount} error={errors.amount} />
            <Select name="currency" label="Currency" required options={CURRENCIES} value={budget?.currency ?? "INR"} error={errors.currency} />
          </>
        )}
      </RecordForm>
    </details>
  );
}
