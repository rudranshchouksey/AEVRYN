import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { ExpenseList } from "@/components/admin/finance-lists";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { listExpenses } from "@/lib/server/studio/expenses";
import { readExpenseCriteria } from "@/lib/server/studio/finance-input";
import { findProjectOptions, projectOption } from "@/lib/server/studio/projects";
import { expenseListPath } from "@/lib/studio/finance";

export const metadata: Metadata = { title: "Expenses" };

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("expenses.view");
  // A search never belongs in the address, so one found there is ignored.
  const criteria = { ...readExpenseCriteria(await searchParams), search: "" };
  const seesProjects = access.permissions.has("projects.view");
  const [list, projects, project] = await Promise.all([listExpenses(criteria), seesProjects ? findProjectOptions(access, "", false) : [], seesProjects && criteria.project ? projectOption(access, criteria.project) : null]);
  return (
    <AdminShell access={access} current="/admin/finance/expenses">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-display-md">Expenses</h1>
          <p className="mt-2 text-fg-muted">What AEVRYN has spent, or has to pay.</p>
        </div>
        {access.permissions.has("expenses.manage") && (
          <ButtonLink href="/admin/finance/expenses/new" icon={null}>
            Add expense
          </ButtonLink>
        )}
      </div>
      {/* The key starts it afresh, filters included, when the address changes. */}
      <ExpenseList key={expenseListPath(criteria)} list={list} projects={seesProjects ? { options: projects, selected: project } : null} />
    </AdminShell>
  );
}
