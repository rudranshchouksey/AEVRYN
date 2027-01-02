import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { CreatorForm } from "@/components/admin/people-forms";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";

export const metadata: Metadata = { title: "Add creator" };

export default async function NewCreatorPage() {
  const access = await requirePermission("creators.manage");
  return (
    <AdminShell access={access} current="/admin/creators">
      <Crumbs items={[{ name: "Creators", href: "/admin/creators" }]} />
      <h1 className="mt-4 text-display-md">Add creator</h1>
      <CreatorForm />
    </AdminShell>
  );
}
