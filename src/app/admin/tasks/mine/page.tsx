import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { TaskRows } from "@/components/admin/task-rows";
import { Empty } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { listMyTasks, MY_TASKS_LIMIT } from "@/lib/server/studio/tasks";
import { addDays, today } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "My tasks" };

export default async function MyTasksPage() {
  const access = await requirePermission("tasks.view");
  const { open, more, completed } = await listMyTasks(access);
  const week = addDays(today(), 7);
  const soon = open.filter((task) => !task.overdue && task.dueDate !== null && task.dueDate <= week);
  const groups = [
    { id: "overdue", title: "Overdue", tasks: open.filter((task) => task.overdue) },
    { id: "soon", title: "Due in the next 7 days", tasks: soon },
    { id: "later", title: "Later, or no date", tasks: open.filter((task) => !task.overdue && !soon.includes(task)) },
  ].filter(({ tasks }) => tasks.length);

  return (
    <AdminShell access={access} current="/admin/tasks/mine">
      <h1 className="text-display-md">My tasks</h1>
      <p className="mt-2 text-fg-muted">Everything assigned to you. Update a task&rsquo;s status as you work on it.</p>

      {groups.length === 0 && <Empty title="Nothing to do.">Tasks appear here when someone assigns them to you.</Empty>}
      {groups.map(({ id, title, tasks }) => (
        <section key={id} aria-labelledby={id} className="mt-10">
          <h2 id={id} className="text-display-sm">
            {title}
          </h2>
          <TaskRows tasks={tasks} show={{ assignee: false, status: true }} />
        </section>
      ))}
      {more && <p className="mt-4 text-small text-fg-muted">Only the first {MY_TASKS_LIMIT} are shown. The Tasks page lists the rest.</p>}

      {completed.length > 0 && (
        <section aria-labelledby="completed" className="mt-10">
          <h2 id="completed" className="text-display-sm">
            Recently completed
          </h2>
          <p className="mt-2 text-fg-muted">Up to 10, from the last 14 days.</p>
          <TaskRows tasks={completed} show={{ assignee: false }} />
        </section>
      )}
    </AdminShell>
  );
}
