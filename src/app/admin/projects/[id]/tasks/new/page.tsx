import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { TaskForm } from "@/components/admin/task-form";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { getProject, takesTasks } from "@/lib/server/studio/projects";
import { listPossibleAssignees } from "@/lib/server/studio/tasks";

export const metadata: Metadata = { title: "Add task" };

export default async function NewTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("tasks.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const project = await getProject(access, id.data);
  if (!project) notFound();
  if (!takesTasks(project)) redirect(`/admin/projects/${project.id}`);
  const people = await listPossibleAssignees([project.owner.id, ...project.members.map((member) => member.id)]);
  return (
    <AdminShell access={access} current="/admin/tasks">
      <Crumbs
        items={[
          { name: "Projects", href: "/admin/projects" },
          { name: project.name, href: `/admin/projects/${project.id}` },
        ]}
      />
      <h1 className="mt-4 text-display-md">Add task</h1>
      <p className="mt-2 break-words text-fg-muted">In {project.name}. A task stays in the project it was added to.</p>
      <TaskForm projectId={project.id} people={people} />
    </AdminShell>
  );
}
