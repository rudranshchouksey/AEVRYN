import "server-only";
import type { AuditOutcome } from "../../../../generated/prisma/client";
import { type Db, getDb } from "./db";
import { keyedHash } from "./request";

/**
 * The activity log. This file is the only place that touches it, and it can
 * only add entries: there is deliberately no update or delete.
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
  | "client_note.deleted";

/** The only client and contact field names an entry can list. Their values are never logged. */
const AUDIT_FIELDS = ["name", "kind", "relationship", "stage", "website", "country", "summary", "ownerId", "primaryContactId", "jobTitle", "email", "phone"] as const;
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
  /** Which client or contact fields changed: names only, never values. */
  fields?: readonly AuditField[];
};

export type AuditEntry = {
  action: AuditAction;
  outcome: AuditOutcome;
  /** Who did it; null when nobody is signed in. */
  actorId: string | null;
  target?: { type: "user" | "invitation" | "role" | "client" | "contact" | "client_note"; id: string };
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
