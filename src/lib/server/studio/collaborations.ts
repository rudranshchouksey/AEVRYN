import "server-only";
import type { PermissionKey } from "@/lib/studio/access";
import type { ProjectStatus } from "@/lib/studio/projects";
import { ForbiddenError, type StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import type { HistoryEntry } from "./audit";
import { RecordMissing } from "./clients";
import { type Db, getDb } from "./db";
import { assertNotArchived, changeWork, lockProject, visibleWhere } from "./work-access";

/**
 * Which partners and creators work on which projects. Changing these needs
 * `projects.manage`, and permission to see that kind of collaborator. Each kind
 * is shown only to people who can see it, and only for projects they can see.
 *
 * Nothing is deleted. Every change also adds an event, which is never changed
 * afterwards, so earlier end dates and mistaken additions stay readable.
 */
export type CollaboratorKind = "partner" | "creator";
const seeing: Record<CollaboratorKind, PermissionKey> = { partner: "partners.view", creator: "creators.view" };

const ofKind = (kind: CollaboratorKind) => (kind === "partner" ? { partnerId: { not: null } } : { creatorId: { not: null } });

export type ProjectCollaborator = { id: string; kind: CollaboratorKind; href: string; name: string; capacity: string; ended: boolean };

/** A project's collaborators, current ones first. Check that the person can see the project first. */
export async function listCollaborators(access: StudioAccess, projectId: string): Promise<ProjectCollaborator[]> {
  const kinds = (["partner", "creator"] as const).filter((kind) => access.permissions.has(seeing[kind]));
  if (!kinds.length) return [];
  const rows = await getDb().collaboration.findMany({
    where: { projectId, removedAt: null, OR: kinds.map(ofKind) },
    orderBy: [{ endedAt: { sort: "desc", nulls: "first" } }, { createdAt: "asc" }, { id: "asc" }],
    select: { id: true, capacity: true, endedAt: true, partner: { select: { id: true, name: true, relationship: true } }, creator: { select: { id: true, name: true } } },
  });
  return rows.flatMap(({ id, capacity, endedAt, partner, creator }) => {
    const found = partner ?? creator;
    if (!found) return [];
    // Someone who is no longer a partner has only a client page.
    const href = `/admin/${creator ? "creators" : partner?.relationship === "PARTNER" ? "partners" : "clients"}/${found.id}`;
    return [{ id, kind: partner ? "partner" : "creator", href, name: found.name, capacity, ended: endedAt !== null } as const];
  });
}

/** What happened to a project's collaborators, newest first. Check that the person can see the project first. */
export async function listCollaborationHistory(access: StudioAccess, projectId: string, limit: number): Promise<HistoryEntry[]> {
  const kinds = (["partner", "creator"] as const).filter((kind) => access.permissions.has(seeing[kind]));
  if (!kinds.length) return [];
  const rows = await getDb().collaborationEvent.findMany({
    where: { collaboration: { projectId, OR: kinds.map(ofKind) } },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: limit,
    select: { id: true, kind: true, capacity: true, endedAt: true, createdAt: true, actor: { select: { name: true } }, collaboration: { select: { partner: { select: { name: true } }, creator: { select: { name: true } } } } },
  });
  return rows.map(({ id, kind, capacity, endedAt, createdAt, actor, collaboration: { partner, creator } }) => ({
    id,
    action: `collaboration.${kind.toLowerCase()}`,
    fields: [],
    actor: actor.name,
    task: null,
    about: `${(partner ?? creator)?.name} (${partner ? "partner" : "creator"}, ${capacity})`,
    // For an ending, that is the time of the entry itself.
    endedAt: kind === "ENDED" ? undefined : endedAt?.toISOString(),
    at: createdAt.toISOString(),
  }));
}

export type CollaboratorProject = { id: string; number: number; name: string; status: ProjectStatus; capacity: string; ended: boolean };

/** The newest 50 projects one partner or creator has worked on, among those this person can see. */
export async function listCollaboratorProjects(access: StudioAccess, kind: CollaboratorKind, id: string): Promise<CollaboratorProject[]> {
  if (!access.permissions.has("projects.view")) return [];
  const rows = await getDb().collaboration.findMany({
    where: { ...(kind === "partner" ? { partnerId: id } : { creatorId: id }), removedAt: null, project: visibleWhere(access) },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: 50,
    select: { capacity: true, endedAt: true, project: { select: { id: true, number: true, name: true, status: true } } },
  });
  return rows.map(({ project, capacity, endedAt }) => ({ ...project, capacity, ended: endedAt !== null }));
}

function assertSees(actor: StudioAccess, kind: CollaboratorKind): void {
  if (!actor.permissions.has(seeing[kind])) throw new ForbiddenError("missing-permission");
}

export const addCollaboration = (projectId: string, kind: CollaboratorKind, collaboratorId: string, capacity: string) =>
  changeWork("projects.manage", "collaboration.added", async ({ tx, actor, audit }) => {
    assertSees(actor, kind);
    assertNotArchived(await lockProject(tx, actor, projectId));
    const found = kind === "partner" ? await tx.client.count({ where: { id: collaboratorId, relationship: "PARTNER", archivedAt: null } }) : await tx.creator.count({ where: { id: collaboratorId, archivedAt: null } });
    if (!found) throw new NothingChanged("They're archived or no longer exist. Choose someone else.");
    const link = kind === "partner" ? { projectId, partnerId: collaboratorId } : { projectId, creatorId: collaboratorId };
    const before = await tx.collaboration.findFirst({ where: link, select: { id: true, removedAt: true } });
    if (before && !before.removedAt) throw new NothingChanged("They're already on this project. If their part ended, resume it instead.");
    // Someone removed earlier gets the same row back. Its events keep what it said before.
    const { id } = before
      ? await tx.collaboration.update({ where: { id: before.id }, data: { capacity, endedAt: null, removedAt: null }, select: { id: true } })
      : await tx.collaboration.create({ data: { ...link, capacity }, select: { id: true } });
    await addEvent(tx, actor, id, "ADDED", capacity, null);
    await audit({ action: "collaboration.added", target: { type: "collaboration", id } });
  });

const addEvent = (tx: Db, actor: StudioAccess, collaborationId: string, kind: "ADDED" | "ENDED" | "RESUMED" | "REMOVED", capacity: string, endedAt: Date | null) =>
  tx.collaborationEvent.create({ data: { collaborationId, kind, capacity, endedAt, actorId: actor.userId }, select: { id: true } });

const steps = { end: "collaboration.ended", resume: "collaboration.resumed", remove: "collaboration.removed" } as const;

/** Ending is for when their part is over. Removing is for mistakes: it leaves the lists, and stays in the project's history. */
export const changeCollaboration = (id: string, step: keyof typeof steps) =>
  changeWork("projects.manage", steps[step], async ({ tx, actor, audit }) => {
    const found = await tx.collaboration.findUnique({ where: { id }, select: { projectId: true, partnerId: true } });
    if (!found) throw new RecordMissing();
    assertSees(actor, found.partnerId ? "partner" : "creator");
    assertNotArchived(await lockProject(tx, actor, found.projectId));
    // Read after the lock, so this is how it is now.
    const { capacity, endedAt, removedAt } = await tx.collaboration.findUniqueOrThrow({ where: { id }, select: { capacity: true, endedAt: true, removedAt: true } });
    if (removedAt || (step === "end" && endedAt) || (step === "resume" && !endedAt)) throw new NothingChanged("Someone else just changed this. Reload the page to see it now.");

    const now = new Date();
    if (step === "end") {
      await tx.collaboration.update({ where: { id }, data: { endedAt: now }, select: { id: true } });
      await addEvent(tx, actor, id, "ENDED", capacity, now);
    } else if (step === "resume") {
      await tx.collaboration.update({ where: { id }, data: { endedAt: null }, select: { id: true } });
      await addEvent(tx, actor, id, "RESUMED", capacity, endedAt);
    } else {
      await tx.collaboration.update({ where: { id }, data: { removedAt: now }, select: { id: true } });
      await addEvent(tx, actor, id, "REMOVED", capacity, endedAt);
    }
    await audit({ action: steps[step], target: { type: "collaboration", id } });
  });
