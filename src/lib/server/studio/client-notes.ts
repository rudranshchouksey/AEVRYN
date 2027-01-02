import "server-only";
import { canDeleteNote } from "@/lib/studio/clients";
import { ForbiddenError } from "./access";
import { assertNotArchived, changeClients, lockClient, RecordMissing } from "./clients";

/** Dated notes about a client. They can be added and deleted, never edited. Their text is never logged. */

export const createNote = (clientId: string, body: string) =>
  changeClients("client_note.created", async ({ tx, actor, audit }) => {
    assertNotArchived(await lockClient(tx, clientId));
    const { id } = await tx.clientNote.create({ data: { clientId, body, authorId: actor.userId }, select: { id: true } });
    await audit({ action: "client_note.created", target: { type: "client_note", id } });
  });

export const deleteNote = (clientId: string, id: string) =>
  changeClients("client_note.deleted", async ({ tx, actor, audit }) => {
    await lockClient(tx, clientId);
    const note = await tx.clientNote.findFirst({ where: { id, clientId }, select: { authorId: true } });
    if (!note) throw new RecordMissing();
    if (!canDeleteNote(actor, note.authorId)) throw new ForbiddenError("not-note-author", { type: "client_note", id });
    await tx.clientNote.delete({ where: { id }, select: { id: true } });
    await audit({ action: "client_note.deleted", target: { type: "client_note", id } });
  });
