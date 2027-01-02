import type { Metadata } from "next";
import { forbidden, notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { TeamProfileForm } from "@/components/admin/people-forms";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { getMember } from "@/lib/server/studio/team";
import { canManageAccount } from "@/lib/studio/access";

export const metadata: Metadata = { title: "Edit work details" };

export default async function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("users.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const member = await getMember(access, id.data);
  if (!member) notFound();
  // Only a Super Admin can change a Founder or another Super Admin, as for accounts.
  if (member.id !== access.userId && !canManageAccount(access, { userId: member.id, roles: new Set(member.roles) })) forbidden();
  return (
    <AdminShell access={access} current="/admin/users">
      <Crumbs items={[{ name: "Team", href: "/admin/users" }, { name: member.name, href: `/admin/users/${member.id}` }]} />
      <h1 className="mt-4 text-display-md break-words">Edit {member.name}</h1>
      <p className="mt-2 text-fg-muted">Their name and email belong to their account. Role and status are changed on the Team page.</p>
      <TeamProfileForm id={member.id} profile={member.profile} />
    </AdminShell>
  );
}
