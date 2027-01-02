import "server-only";
import type { AuditOutcome } from "../../../../generated/prisma/client";
import { type Db, getDb } from "./db";
import { keyedHash } from "./request";

/**
 * The activity log. This file is the only place that touches it, and it can
 * only add and read entries: there is deliberately no update or delete.
 */
export type AuditAction =
  | "auth.login"
  | "auth.logout"
  | "access.page"
  | "invitation.created"
  | "invitation.accepted"
  | "invitation.revoked"
  | "user.created"
  | "user.role_granted"
  | "user.role_removed"
  | "user.activated"
  | "user.deactivated"
  | "user.sessions_revoked"
  | "user.password_reset_issued"
  | "user.password_reset"
  | "client.created"
  | "client.updated"
  | "client.archived"
  | "client.restored"
  | "client.primary_contact_changed"
  | "contact.created"
  | "contact.updated"
  | "contact.deleted"
  | "client_note.created"
  | "client_note.deleted"
  | "project.created"
  | "project.updated"
  | "project.status_changed"
  | "project.owner_changed"
  | "project.member_added"
  | "project.member_removed"
  | "project.archived"
  | "project.restored"
  | "task.created"
  | "task.updated"
  | "task.status_changed"
  | "task.priority_changed"
  | "task.assigned"
  | "task.archived"
  | "task.restored"
  | "team_profile.updated"
  | "partner.created"
  | "partner.updated"
  | "creator.created"
  | "creator.updated"
  | "creator.archived"
  | "creator.restored"
  | "collaboration.added"
  | "collaboration.ended"
  | "collaboration.resumed"
  | "collaboration.removed"
  | "budget.saved"
  | "budget.removed"
  | "invoice.created"
  | "invoice.updated"
  | "invoice.issued"
  | "invoice.cancelled"
  | "invoice.archived"
  | "invoice.restored"
  | "payment.recorded"
  | "payment.voided"
  | "expense.created"
  | "expense.updated"
  | "expense.archived"
  | "expense.restored";

/** The only field names of business records an entry can list. Their values are never logged. */
const AUDIT_FIELDS = ["name", "kind", "relationship", "stage", "website", "country", "summary", "ownerId", "primaryContactId", "jobTitle", "email", "phone", "title", "description", "status", "priority", "clientId", "members", "assigneeId", "startDate", "targetDate", "dueDate", "department", "responsibilities", "joinedOn", "about", "notes", "category", "location", "services", "startedOn", "specialty", "availability", "links", "skills", "projectId", "currency", "issueDate", "lines", "discount", "taxName", "taxRate", "payee", "amount", "spentOn", "paidOn", "method", "reference", "receipt", "reason"] as const;
export type AuditField = (typeof AUDIT_FIELDS)[number];

/**
 * The only details an entry can hold. Anything else is dropped, so a password,
 * token or form can't be logged by passing a whole object by mistake.
 */
type AuditDetails = {
  /** A short code such as "wrong-password", never text a visitor typed. */
  reason?: string;
  permission?: string;
  role?: string;
  sessions?: number;
  /** From `keyedHash("email", …)`, for failed logins. Anything but a hash is dropped. */
  emailHash?: string;
  /** Which fields of a business record changed: names only, never values. */
  fields?: readonly AuditField[];
};

export type AuditEntry = {
  action: AuditAction;
  outcome: AuditOutcome;
  /** Who did it; null when nobody is signed in. */
  actorId: string | null;
  target?: { type: "user" | "invitation" | "role" | "client" | "contact" | "client_note" | "project" | "task" | "creator" | "collaboration" | "budget" | "invoice" | "payment" | "expense"; id: string };
  details?: AuditDetails;
  /** From `clientIp()`. Only a keyed hash of it is saved, never the address. */
  ip: string | null;
};

const text = (value: string | undefined) => (typeof value === "string" ? value.slice(0, 100) : undefined);
const hashOnly = (value: string | undefined) => (value && /^[0-9a-f]{64}$/.test(value) ? value : undefined);

/**
 * Adds one entry, and throws if it can't. Pass an open transaction to save the
 * entry together with the change it describes: both happen, or neither does.
 */
export async function writeAudit(db: Db, entry: AuditEntry): Promise<void> {
  const { reason, permission, role, sessions, emailHash, fields } = entry.details ?? {};
  await db.auditLog.create({
    data: {
      action: entry.action,
      outcome: entry.outcome,
      actorId: entry.actorId,
      targetType: entry.target?.type,
      targetId: entry.target?.id,
      metadata: entry.details && {
        reason: text(reason),
        permission: text(permission),
        role: text(role),
        sessions: typeof sessions === "number" ? sessions : undefined,
        emailHash: hashOnly(emailHash),
        fields: fields && AUDIT_FIELDS.filter((field) => fields.includes(field)),
      },
      // Its own purpose, so it can't be matched with the login limits' hashes.
      ipAddress: entry.ip ? keyedHash("audit-ip", entry.ip) : null,
    },
    select: { id: true },
  });
}

/**
 * For refusals only. The refusal stands whether or not it could be recorded, so
 * a failure here is reported to the server log instead of being thrown.
 */
export async function auditRefusal(entry: Omit<AuditEntry, "outcome">): Promise<void> {
  try {
    await writeAudit(getDb(), { ...entry, outcome: "DENIED" });
  } catch {
    console.error(JSON.stringify({ event: "studio.audit_failed", action: entry.action }));
  }
}

export type HistoryEntry = { id: string; action: string; fields: string[]; actor: string | null; /** The task's title as it is now. Null for the project itself. */ task: string | null; /** Any other record it is about. */ about?: string; /** The end date that was replaced, or that they already had. */ endedAt?: string; at: string };

/** The newest changes to one project and its tasks, without refusals. The caller checks that the person may see them. */
export async function readProjectHistory(projectId: string, limit: number): Promise<HistoryEntry[]> {
  // Two halves, so each can use an index. `targetId` is text: converting the task's id, and not
  // `targetId`, keeps the log's own index usable.
  const rows = await getDb().$queryRaw<{ id: string; action: string; fields: unknown; actor: string | null; task: string | null; createdAt: Date }[]>`
    SELECT h."id"::text AS "id", h."action", h."fields", u."name" AS "actor", h."task", h."createdAt"
    FROM (
      (SELECT a."id", a."action", a."metadata"->'fields' AS "fields", a."actorId", NULL::text AS "task", a."createdAt"
       FROM "audit_logs" a
       WHERE a."targetType" = 'project' AND a."targetId" = ${projectId} AND a."outcome" = 'SUCCESS'
       ORDER BY a."createdAt" DESC, a."id" LIMIT ${limit}::int)
      UNION ALL
      (SELECT a."id", a."action", a."metadata"->'fields', a."actorId", t."title", a."createdAt"
       FROM "tasks" t JOIN "audit_logs" a ON a."targetType" = 'task' AND a."targetId" = t."id"::text
       WHERE t."projectId" = ${projectId}::uuid AND a."outcome" = 'SUCCESS'
       ORDER BY a."createdAt" DESC, a."id" LIMIT ${limit}::int)
    ) h
    LEFT JOIN "users" u ON u."id" = h."actorId"
    ORDER BY h."createdAt" DESC, h."id" LIMIT ${limit}::int`;
  return rows.map(({ createdAt, fields, ...row }) => ({ ...row, fields: Array.isArray(fields) ? fields.filter((field) => typeof field === "string") : [], at: createdAt.toISOString() }));
}

/** The newest changes to one record and any that belong to it, such as an invoice's payments. The caller checks access. */
export async function readHistory(targets: NonNullable<AuditEntry["target"]>[], limit: number): Promise<HistoryEntry[]> {
  const rows = await getDb().auditLog.findMany({
    where: { outcome: "SUCCESS", OR: targets.map(({ type, id }) => ({ targetType: type, targetId: id })) },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: limit,
    select: { id: true, action: true, metadata: true, createdAt: true, actor: { select: { name: true } } },
  });
  return rows.map(({ metadata, actor, createdAt, ...row }) => {
    const fields = metadata && typeof metadata === "object" && !Array.isArray(metadata) ? metadata.fields : null;
    return { ...row, fields: Array.isArray(fields) ? fields.filter((field) => typeof field === "string") : [], actor: actor?.name ?? null, task: null, at: createdAt.toISOString() };
  });
}
