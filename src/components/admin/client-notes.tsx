"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { addNote, type ChangeResult, deleteNote } from "@/app/admin/clients/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Field, Problem } from "@/components/admin/form-field";
import { LocalTime } from "@/components/admin/local-time";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { LIMITS } from "@/lib/studio/clients";

type Note = { id: string; body: string; author: string; createdAt: string; canDelete: boolean };

/** Notes in date order, oldest first, with the form for the next one below. They can't be edited. */
export function ClientNotes({ clientId, notes, olderHref, canAdd }: { clientId: string; notes: Note[]; olderHref: string | null; canAdd: boolean }) {
  const [body, setBody] = useState("");
  const [added, add, adding] = useActionState<ChangeResult | null, FormData>(async (_previous, form) => {
    const next = await addNote(form);
    if (next.ok) setBody("");
    return next;
  }, null);
  const [deleted, remove, deleting] = useActionState<ChangeResult | null, string>((_previous, id) => deleteNote(clientId, id), null);

  return (
    <section aria-labelledby="notes" className="mt-16">
      <h2 id="notes" className="text-display-sm">
        Notes
      </h2>
      <p role="status" className="mt-3 min-h-6 text-small font-medium">
        {deleting ? "Deleting…" : deleted?.ok && deleted.message}
      </p>
      <Problem id="notes-problem" message={!deleting && deleted && !deleted.ok ? deleted.message : undefined} reload={deleted?.stale} />

      {olderHref && (
        <Link href={olderHref} scroll={false} className="inline-flex min-h-11 items-center text-small text-link underline underline-offset-4">
          Show older notes
        </Link>
      )}
      {notes.length > 0 ? (
        <ol className="mt-3 border-t border-line">
          {notes.map((note) => (
            <li key={note.id} className="border-b border-line py-6">
              <p className="text-small text-fg-muted">
                <span className="font-medium text-fg">{note.author}</span>, <LocalTime iso={note.createdAt} />
              </p>
              <p className="mt-2 max-w-prose whitespace-pre-wrap break-words">{note.body}</p>
              {note.canDelete && (
                <div className="mt-4">
                  <ConfirmButton label="Delete" description={`Delete the note by ${note.author}`} title="Delete this note?" confirmLabel="Delete permanently" disabled={deleting} onConfirm={() => startTransition(() => remove(note.id))}>
                    <p>It can&rsquo;t be brought back.</p>
                  </ConfirmButton>
                </div>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 border-y border-line py-8 text-fg-muted">No notes yet.</p>
      )}

      {canAdd && (
        <form
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            startTransition(() => add(form));
          }}
          noValidate
          className="mt-8 max-w-3xl"
        >
          <input type="hidden" name="clientId" value={clientId} />
          <Problem id="note-problem" message={!adding && added && !added.ok && !added.errors ? added.message : undefined} reload={added?.stale} />
          <Field name="body" label="New note" required hint="Everyone who can see clients can read it, and it can't be edited later. Leave out passwords and confidential terms." error={added?.errors?.body}>
            {(props) => <textarea {...props} className={cn(props.className, "py-3")} rows={4} maxLength={LIMITS.note} value={body} onChange={(event) => setBody(event.target.value)} />}
          </Field>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Button type="submit" disabled={adding}>
              {adding ? "Adding…" : "Add note"}
            </Button>
            <p role="status" className="text-small font-medium">
              {!adding && added?.ok && added.message}
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
