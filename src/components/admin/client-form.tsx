"use client";

import { startTransition, useActionState, useState } from "react";
import { type ChangeResult, createClient, updateClient } from "@/app/admin/clients/actions";
import { ContactFields } from "@/components/admin/contact-fields";
import { Field, Options, Problem } from "@/components/admin/form-field";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Person } from "@/lib/server/studio/clients";
import { type Kind, KINDS, LIMITS, type Relationship, RELATIONSHIPS, type Stage, STAGES } from "@/lib/studio/clients";

type Client = { id: string; version: number; name: string; kind: Kind; relationship: Relationship; stage: Stage; website: string | null; country: string | null; summary: string | null; ownerId: string | null };

/** Adds a client, or edits the one given. Both actions check everything again and open the client's page when done. */
export function ClientForm({ client, owners, defaultOwner = "" }: { client?: Client; owners: Person[]; defaultOwner?: string }) {
  const [result, save, saving] = useActionState<ChangeResult | null, FormData>((_previous, form) => (client ? updateClient(form) : createClient(form)), null);
  // Fixed when the form opens. A newer number here would let old text overwrite someone else's change.
  const [version] = useState(client?.version);
  const errors = result?.errors ?? {};

  return (
    <form
      method="post"
      // Not `action`: React would reset the form afterwards, and lose what was typed.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => save(form));
      }}
      noValidate
      className="mt-8 max-w-3xl"
    >
      {client && (
        <>
          <input type="hidden" name="id" value={client.id} />
          <input type="hidden" name="version" value={version} />
        </>
      )}
      <Problem id="client-problem" message={saving ? undefined : result?.message} reload={result?.stale} />

      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <Field name="name" label="Name" required error={errors.name} className="sm:col-span-2">
          {(props) => <input {...props} autoComplete="off" maxLength={LIMITS.name} defaultValue={client?.name} />}
        </Field>
        <Field name="kind" label="Type" required error={errors.kind}>
          {(props) => (
            <select {...props} defaultValue={client?.kind ?? "COMPANY"}>
              <Options labels={KINDS} />
            </select>
          )}
        </Field>
        <Field name="relationship" label="Relationship" required error={errors.relationship}>
          {(props) => (
            <select {...props} defaultValue={client?.relationship ?? "CLIENT"}>
              <Options labels={RELATIONSHIPS} />
            </select>
          )}
        </Field>
        <Field name="stage" label="Stage" required error={errors.stage}>
          {(props) => (
            <select {...props} defaultValue={client?.stage ?? "LEAD"}>
              <Options labels={STAGES} />
            </select>
          )}
        </Field>
        <Field name="ownerId" label="Owner" optional error={errors.ownerId}>
          {(props) => (
            <select {...props} defaultValue={client ? (client.ownerId ?? "") : defaultOwner}>
              <option value="">No owner</option>
              {owners.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field name="website" label="Website" optional error={errors.website}>
          {(props) => <input {...props} inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={LIMITS.website} defaultValue={client?.website ?? ""} />}
        </Field>
        <Field name="country" label="Country" optional error={errors.country}>
          {(props) => <input {...props} autoComplete="off" maxLength={LIMITS.country} defaultValue={client?.country ?? ""} />}
        </Field>
        <Field name="summary" label="Summary" optional hint="For the team only. Everyone who can see clients can read it." error={errors.summary} className="sm:col-span-2">
          {(props) => <textarea {...props} className={cn(props.className, "py-3")} rows={5} maxLength={LIMITS.summary} defaultValue={client?.summary ?? ""} />}
        </Field>
      </div>

      {!client && (
        <fieldset className="mt-12">
          <legend className="text-display-sm">Main contact</legend>
          <p className="mt-2 text-fg-muted">Optional. If you fill in any of it, a name is needed. You can add more people later.</p>
          <ContactFields prefix="contact." errors={errors} nameOptional />
        </fieldset>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : client ? "Save changes" : "Add client"}
        </Button>
        <ButtonLink href={client ? `/admin/clients/${client.id}` : "/admin/clients"} variant="secondary" icon={null}>
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
