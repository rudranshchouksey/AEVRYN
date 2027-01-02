import "server-only";
import { NothingChanged } from "./accounts";
import type { ContactInput } from "./client-input";
import { assertNotArchived, changeClients, changedFields, lockClient, RecordMissing, saveClient, StaleRecord } from "./clients";
import type { Db } from "./db";

/**
 * The people at a client. A contact is always looked up by its own id and its
 * client's id together, so one client's page can never reach another's contacts.
 */
const contactFields = ["name", "jobTitle", "email", "phone"] as const;

async function findContact(tx: Db, clientId: string, id: string) {
  const contact = await tx.contact.findFirst({ where: { id, clientId }, select: { name: true, jobTitle: true, email: true, phone: true, version: true } });
  if (!contact) throw new RecordMissing();
  return contact;
}

export const createContact = (clientId: string, input: ContactInput) =>
  changeClients("contact.created", async ({ tx, audit }) => {
    assertNotArchived(await lockClient(tx, clientId));
    const { id } = await tx.contact.create({ data: { ...input, clientId }, select: { id: true } });
    await audit({ action: "contact.created", target: { type: "contact", id } });
  });

export const updateContact = (clientId: string, id: string, version: number, input: ContactInput) =>
  changeClients("contact.updated", async ({ tx, audit }) => {
    assertNotArchived(await lockClient(tx, clientId));
    const contact = await findContact(tx, clientId, id);
    if (contact.version !== version) throw new StaleRecord();
    const fields = changedFields<ContactInput>(contact, input, contactFields);
    if (!fields.length) throw new NothingChanged("There are no changes to save.");
    const { count } = await tx.contact.updateMany({ where: { id, clientId, version }, data: { ...input, version: { increment: 1 } } });
    if (!count) throw new StaleRecord();
    await audit({ action: "contact.updated", target: { type: "contact", id }, details: { fields } });
  });

/**
 * Permanent. Allowed for archived clients too, because these are other people's
 * personal details. `wasPrimary` is what the person saw when they confirmed: if
 * that or the contact has changed since, nothing is deleted.
 */
export const deleteContact = (clientId: string, id: string, version: number, wasPrimary: boolean) =>
  changeClients("contact.deleted", async ({ tx, audit }) => {
    const client = await lockClient(tx, clientId);
    await findContact(tx, clientId, id);
    const isPrimary = client.primaryContactId === id;
    if (isPrimary !== wasPrimary) throw new StaleRecord();
    if (isPrimary) {
      // The database would empty this by itself, but then the client's version wouldn't change.
      await saveClient(tx, clientId, client.version, { primaryContactId: null });
      await audit({ action: "client.primary_contact_changed", target: { type: "client", id: clientId }, details: { fields: ["primaryContactId"] } });
    }
    const { count } = await tx.contact.deleteMany({ where: { id, clientId, version } });
    if (!count) throw new StaleRecord();
    await audit({ action: "contact.deleted", target: { type: "contact", id } });
  });

/** Sets the main contact, or clears it with null. `version` is the client's. */
export const setPrimaryContact = (clientId: string, version: number, contactId: string | null) =>
  changeClients("client.primary_contact_changed", async ({ tx, audit }) => {
    const client = await lockClient(tx, clientId);
    if (client.version !== version) throw new StaleRecord();
    assertNotArchived(client);
    if (client.primaryContactId === contactId) throw new NothingChanged(contactId ? "They are already the main contact." : "There is no main contact.");
    // The database can't check that the contact belongs to this client. This does, in the same transaction.
    if (contactId) await findContact(tx, clientId, contactId);
    await saveClient(tx, clientId, version, { primaryContactId: contactId });
    await audit({ action: "client.primary_contact_changed", target: { type: "client", id: clientId }, details: { fields: ["primaryContactId"] } });
  });
