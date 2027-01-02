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
  "collaboration.added": "added",
  "collaboration.ended": "ended the work of",
  "collaboration.resumed": "resumed the work of",
  "collaboration.removed": "removed, as added by mistake,",
  "client.created": "added them as a client",
  "client.updated": "changed the client record",
  "client.archived": "archived them",
  "client.restored": "restored them",
  "client.primary_contact_changed": "changed the main contact",
  "partner.created": "added the partner",
  "partner.updated": "changed the partner",
  "creator.created": "added the creator",
  "creator.updated": "changed the creator",
  "creator.archived": "archived the creator",
  "creator.restored": "restored the creator",
  "invoice.created": "wrote the draft",
  "invoice.updated": "changed the draft",
  "invoice.issued": "issued the invoice",
  "invoice.cancelled": "cancelled the invoice",
  "invoice.archived": "archived the invoice",
  "invoice.restored": "restored the invoice",
  "payment.recorded": "recorded a payment",
  "payment.voided": "voided a payment",
  "expense.created": "added the expense",
  "expense.updated": "changed the expense",
  "expense.archived": "archived the expense",
  "expense.restored": "restored the expense",
};
const fields: Record<string, string> = { name: "name", title: "title", description: "description", clientId: "client", priority: "priority", startDate: "start date", targetDate: "target date", dueDate: "due date",
  kind: "type", relationship: "relationship", stage: "status", status: "status", website: "website", country: "country", summary: "summary", ownerId: "owner", primaryContactId: "main contact",
  category: "category", location: "location", services: "services", startedOn: "start date", specialty: "specialty", availability: "availability", email: "email", phone: "phone", links: "links", skills: "skills", notes: "notes",
  projectId: "project", currency: "currency", issueDate: "invoice date", lines: "lines", discount: "discount", taxName: "tax name", taxRate: "tax rate",
  payee: "payee", amount: "amount", spentOn: "date", paidOn: "payment date", method: "payment method", reference: "reference", receipt: "receipt" };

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
              {entry.about && ` ${entry.about}`}
              {entry.endedAt && (
                <span className="text-fg-muted">
                  . It had ended <LocalTime iso={entry.endedAt} />
                </span>
              )}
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
