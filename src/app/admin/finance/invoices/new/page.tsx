import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { InternalBillingNote } from "@/components/admin/finance-parts";
import { InvoiceForm } from "@/components/admin/invoice-form";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { findClientOptions, findProjectOptions, getProject } from "@/lib/server/studio/projects";
import { today } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "New invoice" };

export default async function NewInvoicePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("invoices.manage");
  const asked = idSchema.safeParse((await searchParams).project);
  const [clients, projects, found] = await Promise.all([access.permissions.has("clients.view") ? findClientOptions("") : [], findProjectOptions(access, "", false), asked.success ? getProject(access, asked.data) : null]);
  // Internal work has nobody to bill, so that project isn't filled in.
  const project = found?.client && !found.client.archivedAt ? found : null;
  return (
    <AdminShell access={access} current="/admin/finance/invoices">
      <Crumbs items={[{ name: "Invoices", href: "/admin/finance/invoices" }]} />
      <h1 className="mt-4 text-display-md">New invoice</h1>
      <p className="mt-2 text-fg-muted">It starts as a draft. It gets its number when you issue it.</p>
      <InternalBillingNote />
      <InvoiceForm clients={clients} projects={projects} client={project?.client ? { id: project.client.id, name: project.client.name } : null} project={project && { id: project.id, name: project.name }} firstDay={today()} />
    </AdminShell>
  );
}
