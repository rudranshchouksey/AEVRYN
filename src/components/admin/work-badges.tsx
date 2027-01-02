import { cn } from "@/lib/cn";
import { percentDone, PRIORITIES, type Priority, PROJECT_STATUSES, type ProjectStatus, TASK_STATUSES, type TaskStatus } from "@/lib/studio/projects";

const badge = "inline-flex items-center gap-2 rounded-pill border border-line-strong px-3 py-0.5 text-small whitespace-nowrap";

const empty = "border border-fg";
const going = "bg-accent";
const stopped = "bg-fg";
const done = "bg-fg-muted";
const projectMarks: Record<ProjectStatus, string> = { PLANNING: empty, NOT_STARTED: empty, IN_PROGRESS: going, ON_HOLD: stopped, COMPLETED: done, CANCELLED: done };
const taskMarks: Record<TaskStatus, string> = { TODO: empty, IN_PROGRESS: going, IN_REVIEW: going, BLOCKED: stopped, COMPLETED: done };

/** The mark is decoration: the word always says the same. */
const Mark = ({ className }: { className: string }) => <span aria-hidden="true" className={cn("size-2 rounded-full", className)} />;

export const ProjectStatusBadge = ({ status }: { status: ProjectStatus }) => (
  <span className={badge}>
    <Mark className={projectMarks[status]} />
    {PROJECT_STATUSES[status]}
  </span>
);

/** Blocked work needs someone's attention, so its badge stands out. */
export const TaskStatusBadge = ({ status }: { status: TaskStatus }) => (
  <span className={cn(badge, status === "BLOCKED" && "border-2 border-fg font-medium")}>
    <Mark className={taskMarks[status]} />
    {TASK_STATUSES[status]}
  </span>
);

const levels: Record<Priority, number> = { LOW: 1, MEDIUM: 2, HIGH: 3, URGENT: 4 };

export const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <span className={cn(badge, priority === "URGENT" && "font-medium")}>
    <svg aria-hidden="true" viewBox="0 0 16 12" className="h-3 w-4 fill-current">
      {[1, 2, 3, 4].map((level) => (
        <rect key={level} x={(level - 1) * 4} y={12 - level * 3} width="3" height={level * 3} opacity={level <= levels[priority] ? 1 : 0.25} />
      ))}
    </svg>
    {PRIORITIES[priority]}
    <span className="sr-only"> priority</span>
  </span>
);

export const OverdueBadge = () => <span className={cn(badge, "border-fg bg-fg font-medium text-canvas")}>Overdue</span>;

/** How much of a project is done. The bar is decoration: the words say the same. */
export function Progress({ completed, total }: { completed: number; total: number }) {
  const percent = percentDone(completed, total);
  if (percent === null) return <span className="text-fg-muted">No tasks yet</span>;
  return (
    <span className="block">
      {percent}% done <span className="text-fg-muted">({completed} of {total})</span>
      <svg aria-hidden="true" viewBox="0 0 100 4" preserveAspectRatio="none" className="mt-1 block h-1.5 w-full max-w-60 border border-fg-muted">
        <rect width={percent} height="4" className="fill-accent" />
      </svg>
    </span>
  );
}
