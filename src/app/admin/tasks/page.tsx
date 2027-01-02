import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { TaskList } from "@/components/admin/task-list";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { findProjectOptions, projectOption } from "@/lib/server/studio/projects";
import { listAssignees, listTasks } from "@/lib/server/studio/tasks";
import { readTaskCriteria } from "@/lib/server/studio/work-input";
import { taskListPath } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("tasks.view");
  // A search never belongs in the address, so one found there is ignored.
  const criteria = { ...readTaskCriteria(await searchParams), search: "" };
  const [list, assignees, projects, project] = await Promise.all([listTasks(access, criteria), listAssignees(access), findProjectOptions(access, "", false), criteria.project ? projectOption(access, criteria.project) : null]);
  const canManage = access.permissions.has("tasks.manage");

  return (
    <AdminShell access={access} current="/admin/tasks">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-display-md">Tasks</h1>
          <p className="mt-2 text-fg-muted">{access.permissions.has("projects.view_all") ? "Work in every project." : "Work in the projects you're part of."}</p>
        </div>
        {canManage && (
          <ButtonLink href="/admin/tasks/new" icon={null}>
            Add task
          </ButtonLink>
        )}
      </div>
      {/* The key starts it afresh, filters included, when the address changes. */}
      <TaskList key={taskListPath(criteria)} list={list} assignees={assignees} projects={projects} project={project} canManage={canManage} />
    </AdminShell>
  );
}
