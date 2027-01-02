import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProjectForm } from "@/components/admin/project-form";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { findClientOptions, getProject, listEligiblePeople } from "@/lib/server/studio/projects";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("projects.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [project, eligible, clients] = await Promise.all([getProject(access, id.data), listEligiblePeople(), access.permissions.has("clients.view") ? findClientOptions("") : null]);
  if (!project) notFound();
  if (project.archivedAt) redirect(`/admin/projects/${project.id}`);

  // Keeps people who can no longer be chosen, such as someone deactivated, unless the editor removes them.
  const current = [project.owner, ...project.members].filter((person) => !eligible.some(({ id }) => id === person.id));
  const people = [...current.map(({ id, name }) => ({ id, name: `${name} (no longer available)` })), ...eligible];
  const { version, name, description, client, owner, members, status, priority, startDate, targetDate } = project;
  return (
    <AdminShell access={access} current="/admin/projects">
      <Crumbs
        items={[
          { name: "Projects", href: "/admin/projects" },
          { name, href: `/admin/projects/${project.id}` },
        ]}
      />
      <h1 className="mt-4 text-display-md break-words">Edit {name}</h1>
      <ProjectForm project={{ id: project.id, version, name, description, client: client && { id: client.id, name: client.name }, ownerId: owner.id, memberIds: members.map(({ id }) => id), status, priority, startDate, targetDate }} people={people} clients={clients} />
    </AdminShell>
  );
}
