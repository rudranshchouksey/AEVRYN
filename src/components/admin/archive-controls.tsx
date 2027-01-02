"use client";

import { startTransition, useActionState } from "react";
import { setArchived as setPartnerArchived } from "@/app/admin/clients/actions";
import { setCreatorArchived } from "@/app/admin/creators/actions";
import { setExpenseArchived } from "@/app/admin/finance/actions";
import { setProjectArchived } from "@/app/admin/projects/actions";
import { setTaskArchived } from "@/app/admin/tasks/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Problem } from "@/components/admin/form-field";
import { Button, ButtonLink } from "@/components/ui/button";
import type { WorkResult } from "@/lib/server/studio/work-results";

const kinds = {
  project: { path: "/admin/projects", send: setProjectArchived, effect: "It and its tasks will leave the normal lists, and can't be changed until someone restores it. Nothing is deleted." },
  task: { path: "/admin/tasks", send: setTaskArchived, effect: "It will leave the normal lists and the project's progress until someone restores it. Nothing is deleted." },
  partner: { path: "/admin/partners", send: setPartnerArchived, effect: "They'll leave the normal lists and can't be edited until someone restores them. Nothing is deleted." },
  creator: { path: "/admin/creators", send: setCreatorArchived, effect: "They'll leave the normal lists and can't be edited until someone restores them. Nothing is deleted." },
  expense: { path: "/admin/finance/expenses", send: setExpenseArchived, effect: "It will stop counting towards every total until someone restores it. Nothing is deleted." },
};

/** Edit, archive and restore for one record. Shown only to people who may use them, and checked again on the server. */
export function ArchiveControls({ kind, id, name, version, archived, canEdit = true, canRestore = true }: { kind: keyof typeof kinds; id: string; name: string; version: number; archived: boolean; canEdit?: boolean; canRestore?: boolean }) {
  const { path, send, effect } = kinds[kind];
  const [result, change, pending] = useActionState<WorkResult | null, boolean>((_previous, archive) => send(id, version, archive), null);
  const start = (archive: boolean) => startTransition(() => change(archive));
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-3">
        {archived ? (
          canRestore && (
            <Button disabled={pending} onClick={() => start(false)}>
              Restore
            </Button>
          )
        ) : (
          <>
            {canEdit && (
              <ButtonLink href={`${path}/${id}/edit`} icon={null}>
                Edit
              </ButtonLink>
            )}
            <ConfirmButton label="Archive" title={`Archive ${name}?`} confirmLabel="Archive" disabled={pending} onConfirm={() => start(true)}>
              <p>{effect}</p>
            </ConfirmButton>
          </>
        )}
      </div>
      <p role="status" className="mt-3 min-h-6 text-small font-medium">
        {pending ? "Saving…" : result?.ok && result.message}
      </p>
      <Problem id={`${kind}-archive-problem`} message={!pending && result && !result.ok ? result.message : undefined} reload={result?.stale} />
    </div>
  );
}
