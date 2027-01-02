import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { TaskProjectChooser } from "@/components/admin/task-project-chooser";
import { Crumbs } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { findProjectOptions } from "@/lib/server/studio/projects";

export const metadata: Metadata = { title: "Add task" };

export default async function ChooseTaskProjectPage() {
  const access = await requirePermission("tasks.manage");
  const projects = await findProjectOptions(access, "", true);
  return (
    <AdminShell access={access} current="/admin/tasks">
      <Crumbs items={[{ name: "Tasks", href: "/admin/tasks" }]} />
      <h1 className="mt-4 text-display-md">Add task</h1>
      <p className="mt-2 text-fg-muted">First choose its project. Completed, cancelled and archived projects can&rsquo;t take new tasks.</p>
      <TaskProjectChooser projects={projects} />
    </AdminShell>
  );
}
