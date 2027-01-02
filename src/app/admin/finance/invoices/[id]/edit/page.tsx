import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { InternalBillingNote } from "@/components/admin/finance-parts";
import { InvoiceForm } from "@/components/admin/invoice-form";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { getInvoice } from "@/lib/server/studio/invoices";
import { findClientOptions, findProjectOptions } from "@/lib/server/studio/projects";
import { today } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Edit draft invoice" };

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("invoices.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [invoice, clients, projects] = await Promise.all([getInvoice(access, id.data), access.permissions.has("clients.view") ? findClientOptions("") : [], findProjectOptions(access, "", false)]);
  if (!invoice) notFound();
  if (invoice.status !== "DRAFT" || invoice.archivedAt) redirect(`/admin/finance/invoices/${invoice.id}`);
  const { version, currentClient, projectRef, currency, issueDate, dueDate, discount, taxName, taxRate, notes, lines } = invoice;
  return (
    <AdminShell access={access} current="/admin/finance/invoices">
      <Crumbs items={[{ name: "Invoices", href: "/admin/finance/invoices" }, { name: "Draft", href: `/admin/finance/invoices/${invoice.id}` }]} />
      <h1 className="mt-4 text-display-md">Edit draft invoice</h1>
      <InternalBillingNote />
      <InvoiceForm draft={{ id: invoice.id, version, client: currentClient, project: projectRef, currency, issueDate, dueDate, discount, taxName, taxRate, notes, lines }} clients={clients} projects={projects} firstDay={today()} />
    </AdminShell>
  );
}
