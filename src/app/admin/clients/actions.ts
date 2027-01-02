"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { ForbiddenError, getAccess } from "@/lib/server/studio/access";
import { NothingChanged } from "@/lib/server/studio/accounts";
import { auditRefusal } from "@/lib/server/studio/audit";
import * as contacts from "@/lib/server/studio/client-contacts";
import { type FieldErrors, hasContact, idSchema, readClientForm, readContactForm, readCriteriaForm, readId, readNoteForm, readVersion, versionSchema } from "@/lib/server/studio/client-input";
import * as notes from "@/lib/server/studio/client-notes";
import * as clients from "@/lib/server/studio/clients";
import { reportError } from "@/lib/server/studio/links";
import { clientIp } from "@/lib/server/studio/request";

/**
 * Everything here can be called by anyone, with any input. Input is checked
 * first, then each function in src/lib/server/studio/ checks access for itself.
 * Names, details and note text travel in FormData, which Next.js leaves out of
 * the development log. Plain arguments hold only ids and version numbers.
 */
export type ChangeResult = {
  ok: boolean;
  message?: string;
  errors?: FieldErrors;
  /** Someone else changed it first, so the page must be reloaded. */
  stale?: boolean;
};

const invalid: ChangeResult = { ok: false, message: "That change isn't valid. Reload the page and try again." };
const checkDetails = (errors: FieldErrors): ChangeResult => ({ ok: false, message: "Nothing was saved. Check the details below.", errors });

/** What to tell the person when nothing was saved. Lets the redirect to the login page through when they're signed out. */
function refusal(error: unknown): ChangeResult {
  unstable_rethrow(error);
  if (error instanceof clients.StaleRecord) {
    return { ok: false, stale: true, message: "Someone changed this after you opened it, so nothing was saved. Reload the page to see the latest version, then make your change again." };
  }
  if (error instanceof clients.RecordMissing) return { ok: false, stale: true, message: "This no longer exists. Reload the page to see what's there now." };
  if (error instanceof NothingChanged) return { ok: false, message: error.message };
  if (error instanceof ForbiddenError) return { ok: false, message: error.reason === "not-note-author" ? "You can only delete your own notes." : "You don't have access to do this." };
  reportError("studio.client_change_error", error);
  return { ok: false, message: "The change may not have been saved. Reload the page to check, then try again." };
}

async function save(change: () => Promise<unknown>, message: string): Promise<ChangeResult> {
  try {
    await change();
  } catch (error) {
    return refusal(error);
  }
  // Clients also appear on partner, project and invoice pages.
  revalidatePath("/admin", "layout");
  return { ok: true, message };
}

export type FindResult = { list?: clients.ClientList; message?: string };

/** Searches and filters the list. It changes nothing. */
export async function findClients(form: FormData): Promise<FindResult> {
  try {
    const access = await getAccess();
    if (!access) redirect("/admin/login");
    if (!access.permissions.has("clients.view")) {
      await auditRefusal({ action: "access.page", actorId: access.userId, details: { permission: "clients.view" }, ip: await clientIp() });
      return { message: "You don't have access to clients any more." };
    }
    return { list: await clients.listClients(readCriteriaForm(form)) };
  } catch (error) {
    unstable_rethrow(error);
    reportError("studio.client_list_error", error);
    return { message: "The list couldn't be loaded. Try again in a moment." };
  }
}

export async function createClient(form: FormData): Promise<ChangeResult> {
  const input = readClientForm(form);
  const contact = hasContact(form, "contact.") ? readContactForm(form, "contact.") : null;
  if (!input.ok || contact?.ok === false) return checkDetails({ ...(input.ok ? {} : input.errors), ...(contact?.ok === false ? contact.errors : {}) });

  let id: string;
  try {
    id = await clients.createClient(input.data, contact?.data ?? null);
  } catch (error) {
    return refusal(error);
  }
  // Clients also appear on partner, project and invoice pages.
  revalidatePath("/admin", "layout");
  redirect(`/admin/clients/${id}`);
}

export async function updateClient(form: FormData): Promise<ChangeResult> {
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  const input = readClientForm(form);
  if (!input.ok) return checkDetails(input.errors);
  const result = await save(() => clients.updateClient(id, version, input.data), "Saved.");
  if (result.ok) redirect(`/admin/clients/${id}`);
  return result;
}

export async function setArchived(id: string, version: number, archived: boolean): Promise<ChangeResult> {
  const client = idSchema.safeParse(id);
  const seen = versionSchema.safeParse(version);
  if (!client.success || !seen.success || typeof archived !== "boolean") return invalid;
  return archived
    ? save(() => clients.archiveClient(client.data, seen.data), "Client archived.")
    : save(() => clients.restoreClient(client.data, seen.data), "Client restored.");
}

/** Adds a contact, or saves changes to one when the form has a `contactId`. */
export async function saveContact(form: FormData): Promise<ChangeResult> {
  const clientId = readId(form, "clientId");
  if (!clientId) return invalid;
  const input = readContactForm(form);
  if (!form.has("contactId")) {
    return input.ok ? save(() => contacts.createContact(clientId, input.data), "Contact added.") : checkDetails(input.errors);
  }
  const id = readId(form, "contactId");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  return input.ok ? save(() => contacts.updateContact(clientId, id, version, input.data), "Contact saved.") : checkDetails(input.errors);
}

export async function deleteContact(clientId: string, id: string, version: number, wasPrimary: boolean): Promise<ChangeResult> {
  const client = idSchema.safeParse(clientId);
  const contact = idSchema.safeParse(id);
  const seen = versionSchema.safeParse(version);
  if (!client.success || !contact.success || !seen.success || typeof wasPrimary !== "boolean") return invalid;
  return save(() => contacts.deleteContact(client.data, contact.data, seen.data, wasPrimary), "Contact permanently deleted.");
}

/** Pass null to have no main contact. `version` is the client's. */
export async function setPrimaryContact(clientId: string, version: number, contactId: string | null): Promise<ChangeResult> {
  const client = idSchema.safeParse(clientId);
  const contact = idSchema.nullable().safeParse(contactId);
  const seen = versionSchema.safeParse(version);
  if (!client.success || !contact.success || !seen.success) return invalid;
  return save(() => contacts.setPrimaryContact(client.data, seen.data, contact.data), contact.data ? "Main contact changed." : "Main contact removed.");
}

export async function addNote(form: FormData): Promise<ChangeResult> {
  const clientId = readId(form, "clientId");
  if (!clientId) return invalid;
  const input = readNoteForm(form);
  if (!input.ok) return checkDetails(input.errors);
  return save(() => notes.createNote(clientId, input.data.body), "Note added.");
}

export async function deleteNote(clientId: string, id: string): Promise<ChangeResult> {
  const client = idSchema.safeParse(clientId);
  const note = idSchema.safeParse(id);
  if (!client.success || !note.success) return invalid;
  return save(() => notes.deleteNote(client.data, note.data), "Note deleted.");
}
