import { LocalTime } from "@/components/admin/local-time";
import type { HistoryEntry } from "@/lib/server/studio/audit";

const actions: Record<string, string> = {
  "project.created": "created the project",
  "project.updated": "changed the project",
  "project.status_changed": "changed the project's status",
  "project.owner_changed": "changed the project's owner",
  "project.member_added": "added members",
  "project.member_removed": "removed members",
  "project.archived": "archived the project",
  "project.restored": "restored the project",
  "task.created": "added a task",
  "task.updated": "changed a task",
  "task.status_changed": "changed a task's status",
  "task.priority_changed": "changed a task's priority",
  "task.assigned": "changed who a task is assigned to",
  "task.archived": "archived a task",
  "task.restored": "restored a task",
};
const fields: Record<string, string> = { name: "name", title: "title", description: "description", clientId: "client", priority: "priority", startDate: "start date", targetDate: "target date", dueDate: "due date" };

/** Who changed what, from the activity log. It never holds the old or new values. */
export function ProjectHistory({ entries }: { entries: HistoryEntry[] }) {
  return (
    <ol className="mt-4 border-t border-line">
      {entries.map((entry) => {
        const changed = entry.action.endsWith(".updated") ? entry.fields.map((field) => fields[field]).filter(Boolean) : [];
        return (
          <li key={entry.id} className="grid gap-1 border-b border-line py-3 text-small sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6">
            <p className="min-w-0 break-words">
              <span className="font-medium">{entry.actor ?? "Someone"}</span> {actions[entry.action] ?? entry.action}
              {entry.task && `: ${entry.task}`}
              {changed.length > 0 && <span className="text-fg-muted"> ({changed.join(", ")})</span>}
            </p>
            <p className="text-fg-muted">
              <LocalTime iso={entry.at} />
            </p>
          </li>
        );
      })}
    </ol>
  );
}
