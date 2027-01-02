import { RecordLink } from "@/components/admin/record-link";
import { TaskStatusControl } from "@/components/admin/task-status-control";
import { OverdueBadge, PriorityBadge, TaskStatusBadge } from "@/components/admin/work-badges";
import { Day, Fact } from "@/components/admin/work-parts";
import { LocalTime } from "@/components/admin/local-time";
import { cn } from "@/lib/cn";
import type { TaskListItem } from "@/lib/server/studio/tasks";

type Show = { /** Off on a project's own page. */ project?: boolean; /** Off on My tasks. */ assignee?: boolean; /** Adds a control to each row, for people's own tasks. */ status?: boolean };

/** Tasks in any list. */
export function TaskRows({ tasks, show = {}, busy = false }: { tasks: TaskListItem[]; show?: Show; busy?: boolean }) {
  const { project = true, assignee = true, status = false } = show;
  return (
    <ul aria-busy={busy} className={cn("mt-3 border-t border-line transition-opacity", busy && "opacity-50")}>
      {tasks.map((task) => (
        <li key={task.id} className="border-b border-line py-6">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h3 className="min-w-0 font-sans text-body font-medium break-words">
              <RecordLink href={`/admin/tasks/${task.id}`}>{task.title}</RecordLink>
            </h3>
            <div className="flex flex-wrap gap-2">
              {task.overdue && <OverdueBadge />}
              <PriorityBadge priority={task.priority} />
              <TaskStatusBadge status={task.status} />
            </div>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3 text-small sm:grid-cols-4">
            {project && <Fact label="Project">{task.projectName}</Fact>}
            {assignee && <Fact label="Assigned to">{task.assignee ?? "Nobody"}</Fact>}
            <Fact label="Due">
              <Day day={task.dueDate} none="No date" />
            </Fact>
            {task.completedAt ? (
              <Fact label="Completed">
                <LocalTime iso={task.completedAt} />
              </Fact>
            ) : (
              <Fact label="Updated">
                <LocalTime iso={task.updatedAt} />
              </Fact>
            )}
          </dl>
          {status && <TaskStatusControl id={task.id} title={task.title} version={task.version} status={task.status} />}
        </li>
      ))}
    </ul>
  );
}
