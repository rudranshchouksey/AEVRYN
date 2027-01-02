import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { ClientList } from "@/components/admin/client-list";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { readCriteria } from "@/lib/server/studio/client-input";
import { listClients, listOwners } from "@/lib/server/studio/clients";
import { clientListPath } from "@/lib/studio/clients";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("clients.view");
  // A search never belongs in the address, so one found there is ignored.
  const criteria = { ...readCriteria(await searchParams), search: "" };
  const [list, owners] = await Promise.all([listClients(criteria), listOwners()]);
  const canManage = access.permissions.has("clients.manage");

  return (
    <AdminShell access={access} current="/admin/clients">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-display-md">Clients</h1>
          <p className="mt-2 text-fg-muted">The people and companies AEVRYN works with, including partners.</p>
        </div>
        {canManage && (
          <ButtonLink href="/admin/clients/new" icon={null}>
            Add client
          </ButtonLink>
        )}
      </div>
      {/* The key starts it afresh, filters included, when the address changes. */}
      <ClientList key={clientListPath(criteria)} list={list} owners={owners} canManage={canManage} />
    </AdminShell>
  );
}
