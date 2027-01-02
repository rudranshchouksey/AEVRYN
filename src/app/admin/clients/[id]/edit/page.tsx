import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ClientForm } from "@/components/admin/client-form";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { getClientForEdit, listPossibleOwners } from "@/lib/server/studio/clients";

export const metadata: Metadata = { title: "Edit client" };

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("clients.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [found, owners] = await Promise.all([getClientForEdit(id.data), listPossibleOwners()]);
  if (!found) notFound();
  const { archivedAt, owner, ...client } = found;
  if (archivedAt) redirect(`/admin/clients/${client.id}`);

  // Keeps an owner who can no longer be chosen, such as someone deactivated, unless the editor changes it.
  const options = owner && !owners.some((person) => person.id === owner.id) ? [{ id: owner.id, name: `${owner.name} (no longer available)` }, ...owners] : owners;
  return (
    <AdminShell access={access} current="/admin/clients">
      <h1 className="text-display-md break-words">Edit {client.name}</h1>
      <ClientForm client={client} owners={options} />
    </AdminShell>
  );
}
