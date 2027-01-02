import type { Access } from "./access";

/**
 * Client management: labels, limits and list options shared by the pages and
 * the server. Pure definitions, with no database access. The keys match the
 * enums in prisma/schema.prisma.
 */

export const KINDS = { COMPANY: "Company", INDIVIDUAL: "Individual" } as const;
export const RELATIONSHIPS = { CLIENT: "Client", PARTNER: "Partner" } as const;
export const STAGES = { LEAD: "Lead", ACTIVE: "Active", PAST: "Past" } as const;

export type Kind = keyof typeof KINDS;
export type Relationship = keyof typeof RELATIONSHIPS;
export type Stage = keyof typeof STAGES;

export const SORTS = {
  name: "Name, A to Z",
  "name-desc": "Name, Z to A",
  updated: "Recently updated",
  newest: "Newest first",
  oldest: "Oldest first",
} as const;
export type Sort = keyof typeof SORTS;

export const LIMITS = { name: 160, website: 300, country: 120, summary: 2000, contactName: 120, jobTitle: 120, email: 254, phone: 40, note: 4000, search: 100 } as const;

export const CLIENTS_PER_PAGE = 25;
export const NOTES_PER_STEP = 50;

/** What the client list shows. An empty string means "any". */
export type ClientCriteria = {
  search: string;
  relationship: Relationship | "";
  stage: Stage | "";
  /** A team member's id, or "none" for clients without an owner. */
  owner: string;
  archived: boolean;
  sort: Sort;
  page: number;
};

export const emptyCriteria: ClientCriteria = { search: "", relationship: "", stage: "", owner: "", archived: false, sort: "name", page: 1 };

/** The address for a list. The search text is left out on purpose: addresses end up in logs and browser history. */
export function clientListPath({ relationship, stage, owner, archived, sort, page }: ClientCriteria): string {
  const query = new URLSearchParams();
  if (relationship) query.set("relationship", relationship);
  if (stage) query.set("stage", stage);
  if (owner) query.set("owner", owner);
  if (archived) query.set("archived", "yes");
  if (sort !== "name") query.set("sort", sort);
  if (page > 1) query.set("page", String(page));
  const text = query.toString();
  return `/admin/clients${text ? `?${text}` : ""}`;
}

const DELETES_ANY_NOTE = ["super_admin", "founder"];

/** People delete their own notes. Founders and Super Admins delete any. */
export const canDeleteNote = (actor: Access, authorId: string) =>
  actor.permissions.has("clients.manage") && (actor.userId === authorId || DELETES_ANY_NOTE.some((role) => actor.roles.has(role)));
