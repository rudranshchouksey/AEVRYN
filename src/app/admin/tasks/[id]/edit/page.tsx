import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { TaskForm } from "@/components/admin/task-form";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { takesTasks } from "@/lib/server/studio/projects";
import { getTask, listPossibleAssignees } from "@/lib/server/studio/tasks";

export const metadata: Metadata = { title: "Edit task" };

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("tasks.manage");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const task = await getTask(access, id.data);
  if (!task) notFound();
  if (task.archivedAt || !takesTasks(task.project)) redirect(`/admin/tasks/${task.id}`);

  const { assignee, project, version, title, description, status, priority, startDate, dueDate } = task;
  const eligible = await listPossibleAssignees(project.peopleIds);
  // Keeps an assignee who can no longer be chosen, such as someone deactivated, unless the editor changes it.
  const people = assignee && !eligible.some((person) => person.id === assignee.id) ? [{ id: assignee.id, name: `${assignee.name} (no longer available)` }, ...eligible] : eligible;
  return (
    <AdminShell access={access} current="/admin/tasks">
      <Crumbs
        items={[
          { name: "Tasks", href: "/admin/tasks" },
          { name: title, href: `/admin/tasks/${task.id}` },
        ]}
      />
      <h1 className="mt-4 text-display-md">Edit task</h1>
      <p className="mt-2 break-words text-fg-muted">In {project.name}. A task stays in the project it was added to.</p>
      <TaskForm projectId={project.id} task={{ id: task.id, version, title, description, status, priority, assigneeId: assignee?.id ?? null, startDate, dueDate }} people={people} />
    </AdminShell>
  );
}
