"use client";

import { startTransition, useActionState, useState } from "react";
import { type ChangeResult, deleteContact, saveContact, setPrimaryContact } from "@/app/admin/clients/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ContactFields, type ContactValues } from "@/components/admin/contact-fields";
import { Problem } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";

type Contact = ContactValues & { id: string; version: number };

/** The people at a client. An archived client's contacts can be deleted, but not added or edited. */
export function ClientContacts({ clientId, clientVersion, primaryContactId, contacts, canManage, archived }: { clientId: string; clientVersion: number; primaryContactId: string | null; contacts: Contact[]; canManage: boolean; archived: boolean }) {
  /** The form that is open: a contact's id, or "new". */
  const [open, setOpen] = useState<string | null>(null);
  const [result, run, pending] = useActionState<ChangeResult | null, () => Promise<ChangeResult>>((_previous, change) => change(), null);
  const send = (change: () => Promise<ChangeResult>) => startTransition(() => run(change));
  const editable = canManage && !archived;
  const finish = (saved: ChangeResult) => {
    setOpen(null);
    send(async () => saved);
  };

  return (
    <section aria-labelledby="contacts" className="mt-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="contacts" className="text-display-sm">
          Contacts
        </h2>
        {editable && open !== "new" && (
          <Button variant="secondary" onClick={() => setOpen("new")}>
            Add contact
          </Button>
        )}
      </div>

      <p role="status" className="mt-3 min-h-6 text-small font-medium">
        {pending ? "Saving…" : result?.ok && result.message}
      </p>
      <Problem id="contacts-problem" message={!pending && result && !result.ok ? result.message : undefined} reload={result?.stale} />

      {open === "new" && editable && <ContactForm clientId={clientId} onSaved={finish} onCancel={() => setOpen(null)} />}

      {contacts.length > 0 ? (
        <ul className="mt-3 border-t border-line">
          {contacts.map((contact) => {
            const isPrimary = contact.id === primaryContactId;
            if (open === contact.id && editable) {
              return (
                <li key={contact.id} className="border-b border-line py-6">
                  <ContactForm clientId={clientId} contact={contact} onSaved={finish} onCancel={() => setOpen(null)} />
                </li>
              );
            }
            return (
              <li key={contact.id} className="border-b border-line py-6">
                <h3 className="font-sans text-body font-medium break-words">
                  {contact.name}
                  {isPrimary && <span className="ml-3 inline-block rounded-pill border border-line-strong px-3 py-0.5 text-small font-normal">Main contact</span>}
                </h3>
                {contact.jobTitle && <p className="text-small break-words text-fg-muted">{contact.jobTitle}</p>}
                <ul className="mt-1 flex flex-wrap gap-x-6 text-small">
                  {contact.email && (
                    <li>
                      <a href={`mailto:${encodeURIComponent(contact.email).replace("%40", "@")}`} className="inline-flex min-h-11 items-center break-all text-link underline underline-offset-4">
                        {contact.email}
                      </a>
                    </li>
                  )}
                  {contact.phone && (
                    <li>
                      <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                        {contact.phone}
                      </a>
                    </li>
                  )}
                  {!contact.email && !contact.phone && <li className="text-fg-muted">No email or phone number</li>}
                </ul>
                {canManage && (
                  <div role="group" aria-label={`Change ${contact.name}`} className="mt-4 flex flex-wrap gap-3">
                    {editable && (
                      <>
                        <Button variant="secondary" disabled={pending} onClick={() => setOpen(contact.id)}>
                          Edit
                        </Button>
                        <Button variant="secondary" disabled={pending} onClick={() => send(() => setPrimaryContact(clientId, clientVersion, isPrimary ? null : contact.id))}>
                          {isPrimary ? "Remove as main contact" : "Make main contact"}
                        </Button>
                      </>
                    )}
                    <ConfirmButton
                      label="Delete"
                      title={`Delete ${contact.name}?`}
                      confirmLabel="Delete permanently"
                      disabled={pending}
                      onConfirm={() => send(() => deleteContact(clientId, contact.id, contact.version, isPrimary))}
                    >
                      <p>Their details are permanently deleted and can&rsquo;t be brought back.{isPrimary && " They are the main contact, so this client won't have one until you choose someone else."}</p>
                    </ConfirmButton>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        open !== "new" && <p className="mt-3 border-y border-line py-8 text-fg-muted">No contacts yet.</p>
      )}
    </section>
  );
}

function ContactForm({ clientId, contact, onSaved, onCancel }: { clientId: string; contact?: Contact; onSaved: (result: ChangeResult) => void; onCancel: () => void }) {
  const [result, save, saving] = useActionState<ChangeResult | null, FormData>(async (_previous, form) => {
    const next = await saveContact(form);
    if (next.ok) onSaved(next);
    return next;
  }, null);
  // Fixed when the form opens, as in ClientForm: the page can refresh behind it.
  const [version] = useState(contact?.version);
  return (
    <form
      method="post"
      aria-label={contact ? `Edit ${contact.name}` : "Add contact"}
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => save(form));
      }}
      noValidate
      className="max-w-3xl"
    >
      <input type="hidden" name="clientId" value={clientId} />
      {contact && (
        <>
          <input type="hidden" name="contactId" value={contact.id} />
          <input type="hidden" name="version" value={version} />
        </>
      )}
      <Problem id="contact-problem" message={saving || result?.ok ? undefined : result?.message} reload={result?.stale} />
      <ContactFields errors={result?.errors ?? {}} contact={contact} />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : contact ? "Save contact" : "Add contact"}
        </Button>
        <Button variant="secondary" disabled={saving} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
