import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { InternalBillingNote } from "@/components/admin/finance-parts";
import { InvoiceList } from "@/components/admin/finance-lists";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { readInvoiceCriteria } from "@/lib/server/studio/finance-input";
import { listInvoices } from "@/lib/server/studio/invoices";
import { clientOption, findClientOptions, findProjectOptions, projectOption } from "@/lib/server/studio/projects";
import { invoiceListPath } from "@/lib/studio/finance";

export const metadata: Metadata = { title: "Invoices" };

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("invoices.view");
  // A search never belongs in the address, so one found there is ignored.
  const criteria = { ...readInvoiceCriteria(await searchParams), search: "" };
  const seesClients = access.permissions.has("clients.view");
  const seesProjects = access.permissions.has("projects.view");
  const [list, clients, client, projects, project] = await Promise.all([
    listInvoices(criteria),
    seesClients ? findClientOptions("") : [],
    criteria.client ? clientOption(access, criteria.client) : null,
    seesProjects ? findProjectOptions(access, "", false) : [],
    seesProjects && criteria.project ? projectOption(access, criteria.project) : null,
  ]);
  return (
    <AdminShell access={access} current="/admin/finance/invoices">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-display-md">Invoices</h1>
          <p className="mt-2 text-fg-muted">What AEVRYN has billed, and what is still owed.</p>
          <InternalBillingNote />
        </div>
        {access.permissions.has("invoices.manage") && (
          <ButtonLink href="/admin/finance/invoices/new" icon={null}>
            New invoice
          </ButtonLink>
        )}
      </div>
      {/* The key starts it afresh, filters included, when the address changes. */}
      <InvoiceList key={invoiceListPath(criteria)} list={list} clients={seesClients ? { options: clients, selected: client } : null} projects={seesProjects ? { options: projects, selected: project } : null} />
    </AdminShell>
  );
}
