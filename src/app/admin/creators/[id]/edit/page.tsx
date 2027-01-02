import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { CreatorForm } from "@/components/admin/people-forms";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { getCreator } from "@/lib/server/studio/creators";

export const metadata: Metadata = { title: "Edit creator" };

export default async function EditCreatorPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("creators.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const creator = await getCreator(access, id.data);
  if (!creator) notFound();
  if (creator.archivedAt) redirect(`/admin/creators/${creator.id}`);
  const { version, name, specialty, status, availability, email, phone, country, links, skills, notes } = creator;
  return (
    <AdminShell access={access} current="/admin/creators">
      <Crumbs items={[{ name: "Creators", href: "/admin/creators" }, { name, href: `/admin/creators/${creator.id}` }]} />
      <h1 className="mt-4 text-display-md break-words">Edit {name}</h1>
      <CreatorForm creator={{ id: creator.id, version, name, specialty, status, availability, email, phone, country, links, skills, notes }} />
    </AdminShell>
  );
}
