"use client";

import { startTransition, useActionState } from "react";
import { type ChangeResult, setArchived } from "@/app/admin/clients/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Problem } from "@/components/admin/form-field";
import { Button, ButtonLink } from "@/components/ui/button";

/** Edit, archive and restore. Shown only to people who may use them, and checked again on the server. */
export function ClientActions({ id, name, version, archived }: { id: string; name: string; version: number; archived: boolean }) {
  const [result, change, pending] = useActionState<ChangeResult | null, boolean>((_previous, archive) => setArchived(id, version, archive), null);
  const send = (archive: boolean) => startTransition(() => change(archive));
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-3">
        {archived ? (
          <Button disabled={pending} onClick={() => send(false)}>
            Restore
          </Button>
        ) : (
          <>
            <ButtonLink href={`/admin/clients/${id}/edit`} icon={null}>
              Edit
            </ButtonLink>
            <ConfirmButton label="Archive" title={`Archive ${name}?`} confirmLabel="Archive" disabled={pending} onConfirm={() => send(true)}>
              <p>They&rsquo;ll leave the main list and can&rsquo;t be edited until someone restores them. Nothing is deleted.</p>
            </ConfirmButton>
          </>
        )}
      </div>
      <p role="status" className="mt-3 min-h-6 text-small font-medium">
        {pending ? "Saving…" : result?.ok && result.message}
      </p>
      <Problem id="archive-problem" message={!pending && result && !result.ok ? result.message : undefined} reload={result?.stale} />
    </div>
  );
}
