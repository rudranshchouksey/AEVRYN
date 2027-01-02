import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ArchiveControls } from "@/components/admin/archive-controls";
import { ArchivedBadge } from "@/components/admin/client-badges";
import { Money, Section } from "@/components/admin/finance-parts";
import { LocalTime } from "@/components/admin/local-time";
import { ExpenseBadge } from "@/components/admin/plain-badge";
import { ProjectHistory } from "@/components/admin/project-history";
import { Crumbs, Day, Row } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { readHistory } from "@/lib/server/studio/audit";
import { idSchema } from "@/lib/server/studio/client-input";
import { getExpense } from "@/lib/server/studio/expenses";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from "@/lib/studio/finance";

export const metadata: Metadata = { title: "Expense" };

export default async function ExpensePage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("expenses.view");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [expense, history] = await Promise.all([getExpense(id.data), readHistory([{ type: "expense", id: id.data }], 20)]);
  if (!expense) notFound();
  const archived = expense.archivedAt !== null;

  return (
    <AdminShell access={access} current="/admin/finance/expenses">
      <Crumbs items={[{ name: "Expenses", href: "/admin/finance/expenses" }]} />
      <h1 className="mt-4 text-display-md break-words">{expense.description}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <ExpenseBadge status={expense.status} />
        {archived && <ArchivedBadge />}
      </div>
      {/* This only decides what to show. The server checks every change again. */}
      {access.permissions.has("expenses.manage") && <ArchiveControls kind="expense" id={expense.id} name="this expense" version={expense.version} archived={archived} canEdit={!expense.paidOn} />}
      {expense.paidOn && <p className="mt-4 text-fg-muted">This is paid, so it can&rsquo;t be edited. If it&rsquo;s wrong, archive it and add a correct one.</p>}

      <Section id="overview" title="Overview">
        <dl className="mt-4 border-t border-line">
          <Row label="Amount">
            <Money amount={expense.amount} currency={expense.currency} />
          </Row>
          <Row label="Category">{EXPENSE_CATEGORIES[expense.category]}</Row>
          <Row label="Vendor or payee">{expense.payee ?? "Not added"}</Row>
          <Row label="Expense date">
            <Day day={expense.spentOn} />
          </Row>
          <Row label="Payment due">
            <Day day={expense.dueDate} />
          </Row>
          <Row label="Paid on">
            <Day day={expense.paidOn} none="Not paid yet" />
          </Row>
          {expense.method && <Row label="Payment method">{PAYMENT_METHODS[expense.method]}</Row>}
          <Row label="Reference">{expense.reference ?? "Not added"}</Row>
          <Row label="Receipt">{expense.receipt ?? "Not added"}</Row>
          <Row label="Project">
            {expense.projectRef ? (
              <Link href={`/admin/projects/${expense.projectRef.id}`} prefetch={false} className="text-link underline underline-offset-4">
                {expense.projectRef.name}
              </Link>
            ) : (
              "None"
            )}
          </Row>
          <Row label="Internal notes">
            <span className="whitespace-pre-wrap">{expense.notes ?? "None"}</span>
          </Row>
          <Row label="Added">
            <LocalTime iso={expense.createdAt} /> by {expense.createdBy}
          </Row>
          <Row label="Updated">
            <LocalTime iso={expense.updatedAt} />
          </Row>
        </dl>
      </Section>
      <Section id="history" title="History" note="The latest 20 changes to this expense.">
        <ProjectHistory entries={history} />
      </Section>
    </AdminShell>
  );
}
