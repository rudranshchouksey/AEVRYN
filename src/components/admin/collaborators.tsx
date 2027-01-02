"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { findCreatorOptions } from "@/app/admin/creators/actions";
import { findPartnerOptions } from "@/app/admin/partners/actions";
import { addCollaborator, changeCollaborator } from "@/app/admin/projects/collaboration-actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Problem } from "@/components/admin/form-field";
import { TextInput } from "@/components/admin/inputs";
import { RecordForm } from "@/components/admin/record-form";
import { RecordPicker } from "@/components/admin/record-picker";
import { Button } from "@/components/ui/button";
import type { CollaboratorKind, ProjectCollaborator } from "@/lib/server/studio/collaborations";
import type { Option } from "@/lib/server/studio/projects";
import type { WorkResult } from "@/lib/server/studio/work-results";
import { PEOPLE_LIMITS } from "@/lib/studio/people";

const kinds = {
  partner: { title: "Partner", many: "partners", find: findPartnerOptions },
  creator: { title: "Creator", many: "creators", find: findCreatorOptions },
};

/** Partners and creators on a project. `choices` holds the kinds this person may add, and is empty if they can't change the project. */
export function Collaborators({ projectId, collaborators, choices }: { projectId: string; collaborators: ProjectCollaborator[]; choices: Partial<Record<CollaboratorKind, Option[]>> }) {
  const [result, change, pending] = useActionState<WorkResult | null, [string, string]>((_previous, [id, step]) => changeCollaborator(id, step), null);
  const send = (id: string, step: string) => startTransition(() => change([id, step]));
  const canChange = Object.keys(choices).length > 0;

  return (
    <section aria-labelledby="collaborators" className="mt-12">
      <h2 id="collaborators" className="text-display-sm">
        Partners and creators
      </h2>
      {collaborators.length ? (
        <ul className="mt-4 border-t border-line">
          {collaborators.map(({ id, kind, href, name, capacity, ended }) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
              <div className="min-w-0 break-words">
                <Link href={href} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                  {name}
                </Link>
                <p className="text-small text-fg-muted">
                  {kinds[kind].title}, {capacity}
                  {ended && " (ended)"}
                </p>
              </div>
              {canChange && (
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" disabled={pending} aria-label={`${ended ? "Resume" : "End"}: ${name}`} onClick={() => send(id, ended ? "resume" : "end")}>
                    {ended ? "Resume" : "End"}
                  </Button>
                  <ConfirmButton label="Remove" description={`Remove ${name}`} title={`Remove ${name} from this project?`} confirmLabel="Remove" disabled={pending} onConfirm={() => send(id, "remove")}>
                    <p>Use this only for a mistake. If their part is over, choose End instead. The project&rsquo;s history keeps a record either way.</p>
                  </ConfirmButton>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-fg-muted">None on this project.</p>
      )}
      <p role="status" className="mt-3 min-h-6 text-small font-medium">
        {pending ? "Saving…" : result?.ok && result.message}
      </p>
      <Problem id="collaborators-problem" message={!pending && result && !result.ok ? result.message : undefined} reload={result?.stale} />

      {(Object.keys(choices) as CollaboratorKind[]).map((kind) => (
        <details key={kind} className="mt-3 border-b border-line pb-3">
          <summary className="flex min-h-11 cursor-pointer items-center font-medium">Add a {kind}</summary>
          <RecordForm name={`Add a ${kind}`} action={addCollaborator} submit="Add to project" stays>
            {(errors) => (
              <>
                <input type="hidden" name="projectId" value={projectId} />
                <input type="hidden" name="kind" value={kind} />
                <RecordPicker name="collaboratorId" label={kinds[kind].title} many={kinds[kind].many} none="Choose" options={choices[kind] ?? []} find={kinds[kind].find} required error={errors.collaboratorId} />
                <TextInput name="capacity" label="What they do on this project" required max={PEOPLE_LIMITS.capacity} error={errors.capacity} />
              </>
            )}
          </RecordForm>
        </details>
      ))}
    </section>
  );
}
