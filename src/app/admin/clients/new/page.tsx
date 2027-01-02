import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { ClientForm } from "@/components/admin/client-form";
import { requirePermission } from "@/lib/server/studio/access";
import { listPossibleOwners } from "@/lib/server/studio/clients";

export const metadata: Metadata = { title: "Add client" };

export default async function NewClientPage() {
  const access = await requirePermission("clients.manage");
  const owners = await listPossibleOwners();
  return (
    <AdminShell access={access} current="/admin/clients">
      <h1 className="text-display-md">Add client</h1>
      <p className="mt-2 text-fg-muted">Partners are added here too: choose Partner as the relationship.</p>
      <ClientForm owners={owners} defaultOwner={owners.some(({ id }) => id === access.userId) ? access.userId : ""} />
    </AdminShell>
  );
}
