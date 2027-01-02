import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { PartnerForm } from "@/components/admin/people-forms";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { listPossibleOwners } from "@/lib/server/studio/clients";
import { getPartnerForEdit } from "@/lib/server/studio/partners";

export const metadata: Metadata = { title: "Edit partner" };

export default async function EditPartnerPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("partners.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [found, owners] = await Promise.all([getPartnerForEdit(id.data), listPossibleOwners()]);
  if (!found) notFound();
  const { archivedAt, owner, ...partner } = found;
  if (archivedAt) redirect(`/admin/partners/${partner.id}`);

  // Keeps an owner who can no longer be chosen, such as someone deactivated, unless the editor changes it.
  const options = owner && !owners.some((person) => person.id === owner.id) ? [{ id: owner.id, name: `${owner.name} (no longer available)` }, ...owners] : owners;
  return (
    <AdminShell access={access} current="/admin/partners">
      <Crumbs items={[{ name: "Partners", href: "/admin/partners" }, { name: partner.name, href: `/admin/partners/${partner.id}` }]} />
      <h1 className="mt-4 text-display-md break-words">Edit {partner.name}</h1>
      <PartnerForm partner={partner} owners={options} />
    </AdminShell>
  );
}
