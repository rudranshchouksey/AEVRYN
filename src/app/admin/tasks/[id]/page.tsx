import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ArchiveControls } from "@/components/admin/archive-controls";
import { ArchivedBadge } from "@/components/admin/client-badges";
import { LocalTime } from "@/components/admin/local-time";
import { TaskStatusControl } from "@/components/admin/task-status-control";
import { OverdueBadge, PriorityBadge, TaskStatusBadge } from "@/components/admin/work-badges";
import { Crumbs, Day, PersonName, Row } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { takesTasks } from "@/lib/server/studio/projects";
import { getTask } from "@/lib/server/studio/tasks";
import { reference } from "@/lib/studio/projects";

// The task's title stays out of the page title, and so out of browser history.
export const metadata: Metadata = { title: "Task" };

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("tasks.view");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const task = await getTask(access, id.data);
  if (!task) notFound();

  // These only decide what to show. The server checks every change again.
  const { project } = task;
  const canManage = access.permissions.has("tasks.manage");
  const open = takesTasks(project);
  const archived = task.archivedAt !== null;

  return (
    <AdminShell access={access} current="/admin/tasks">
      <Crumbs
        items={[
          { name: "Tasks", href: "/admin/tasks" },
          { name: project.name, href: `/admin/projects/${project.id}` },
        ]}
      />
      <h1 className="mt-4 text-display-md break-words">{task.title}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {task.overdue && <OverdueBadge />}
        <TaskStatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
        {archived && <ArchivedBadge />}
      </div>
      {task.archivedAt && (
        <p className="mt-4 text-fg-muted">
          Archived <LocalTime iso={task.archivedAt.toISOString()} />. It can&rsquo;t be changed until someone restores it.
        </p>
      )}
      {!open && <p className="mt-4 text-fg-muted">Its project is {project.archivedAt ? "archived" : "closed"}, so this task can&rsquo;t be changed.</p>}
      {open && !archived && (canManage || task.assignee?.id === access.userId) && <TaskStatusControl id={task.id} title={task.title} version={task.version} status={task.status} />}
      {canManage && !project.archivedAt && <ArchiveControls kind="task" id={task.id} name={task.title} version={task.version} archived={archived} canEdit={open} canRestore={open} />}

      <section aria-labelledby="overview" className="mt-10">
        <h2 id="overview" className="text-display-sm">
          Overview
        </h2>
        <dl className="mt-4 border-t border-line">
          <Row label="Description">
            <span className="whitespace-pre-wrap">{task.description ?? "Not added"}</span>
          </Row>
          <Row label="Project">
            {project.name} <span className="text-fg-muted">({reference(project.number)})</span>
          </Row>
          <Row label="Assigned to">
            <PersonName person={task.assignee} />
          </Row>
          <Row label="Start date">
            <Day day={task.startDate} />
          </Row>
          <Row label="Due date">
            <Day day={task.dueDate} />
          </Row>
          {task.completedAt && (
            <Row label="Completed">
              <LocalTime iso={task.completedAt.toISOString()} />
            </Row>
          )}
          <Row label="Added">
            <LocalTime iso={task.createdAt.toISOString()} /> by {task.createdBy.name}
          </Row>
          <Row label="Updated">
            <LocalTime iso={task.updatedAt.toISOString()} />
          </Row>
        </dl>
      </section>
    </AdminShell>
  );
}
