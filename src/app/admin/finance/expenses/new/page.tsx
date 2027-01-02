import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { ExpenseForm } from "@/components/admin/expense-form";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { findProjectOptions, projectOption } from "@/lib/server/studio/projects";
import { today } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Add expense" };

export default async function NewExpensePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("expenses.manage");
  const asked = idSchema.safeParse((await searchParams).project);
  const [projects, project] = await Promise.all([findProjectOptions(access, "", false), asked.success ? projectOption(access, asked.data) : null]);
  return (
    <AdminShell access={access} current="/admin/finance/expenses">
      <Crumbs items={[{ name: "Expenses", href: "/admin/finance/expenses" }]} />
      <h1 className="mt-4 text-display-md">Add expense</h1>
      <ExpenseForm projects={projects} project={project} firstDay={today()} />
    </AdminShell>
  );
}
