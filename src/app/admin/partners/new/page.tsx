import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { PartnerForm } from "@/components/admin/people-forms";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { listPossibleOwners } from "@/lib/server/studio/clients";

export const metadata: Metadata = { title: "Add partner" };

export default async function NewPartnerPage() {
  const access = await requirePermission("partners.manage");
  const owners = await listPossibleOwners();
  return (
    <AdminShell access={access} current="/admin/partners">
      <Crumbs items={[{ name: "Partners", href: "/admin/partners" }]} />
      <h1 className="mt-4 text-display-md">Add partner</h1>
      <p className="mt-2 text-fg-muted">If they&rsquo;re already a client, edit that client and change the relationship to Partner instead.</p>
      <PartnerForm owners={owners} defaultOwner={owners.some(({ id }) => id === access.userId) ? access.userId : ""} />
    </AdminShell>
  );
}
