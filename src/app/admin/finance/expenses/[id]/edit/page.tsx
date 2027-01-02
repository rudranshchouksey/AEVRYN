import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ExpenseForm } from "@/components/admin/expense-form";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { getExpense } from "@/lib/server/studio/expenses";
import { findProjectOptions } from "@/lib/server/studio/projects";
import { today } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Edit expense" };

export default async function EditExpensePage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("expenses.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [expense, projects] = await Promise.all([getExpense(id.data), findProjectOptions(access, "", false)]);
  if (!expense) notFound();
  if (expense.archivedAt || expense.paidOn) redirect(`/admin/finance/expenses/${expense.id}`);
  return (
    <AdminShell access={access} current="/admin/finance/expenses">
      <Crumbs items={[{ name: "Expenses", href: "/admin/finance/expenses" }, { name: expense.description, href: `/admin/finance/expenses/${expense.id}` }]} />
      <h1 className="mt-4 text-display-md">Edit expense</h1>
      <ExpenseForm expense={expense} projects={projects} firstDay={today()} />
    </AdminShell>
  );
}
