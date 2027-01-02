import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProjectForm } from "@/components/admin/project-form";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { findClientOptions, listEligiblePeople } from "@/lib/server/studio/projects";

export const metadata: Metadata = { title: "Add project" };

export default async function NewProjectPage() {
  const access = await requirePermission("projects.manage");
  const [people, clients] = await Promise.all([listEligiblePeople(), access.permissions.has("clients.view") ? findClientOptions("") : null]);
  return (
    <AdminShell access={access} current="/admin/projects">
      <Crumbs items={[{ name: "Projects", href: "/admin/projects" }]} />
      <h1 className="mt-4 text-display-md">Add project</h1>
      <ProjectForm people={people} clients={clients} defaultOwner={people.some(({ id }) => id === access.userId) ? access.userId : ""} />
    </AdminShell>
  );
}
