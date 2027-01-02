"use client";

import { type ReactNode, startTransition, useActionState, useState } from "react";
import { Problem } from "@/components/admin/form-field";
import { Button, ButtonLink } from "@/components/ui/button";
import type { WorkResult } from "@/lib/server/studio/work-results";

type Errors = Record<string, string>;

/**
 * Sends one form to one action, and shows what came back. With an `id` it
 * edits that record, and the action refuses if its version has moved on.
 *
 * `stays` is for small forms on a record's own page: after saving they stay
 * open and empty themselves.
 */
export function RecordForm({ name, action, id, version, submit, cancelHref, stays = false, children }: { name: string; action: (form: FormData) => Promise<WorkResult>; id?: string; version?: number; submit: string; cancelHref?: string; stays?: boolean; children: (errors: Errors) => ReactNode }) {
  const [{ result, saves }, save, saving] = useActionState<{ result: WorkResult | null; saves: number }, FormData>(
    async (previous, form) => {
      const next = await action(form);
      return { result: next, saves: previous.saves + (next.ok ? 1 : 0) };
    },
    { result: null, saves: 0 },
  );
  // Fixed when the form opens. A newer number here would let old text overwrite someone else's change.
  const [opened] = useState(version);
  return (
    <form
      method="post"
      aria-label={name}
      // Not `action`: React would reset the form afterwards, and lose what was typed.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => save(form));
      }}
      noValidate
      className={stays ? "mt-4" : "mt-8 max-w-3xl"}
    >
      {id && <input type="hidden" name="id" value={id} />}
      {version !== undefined && <input type="hidden" name="version" value={stays ? version : opened} />}
      <Problem id={`${name.replace(/\W+/g, "-")}-problem`} message={!saving && result && !result.ok ? result.message : undefined} reload={result?.stale} />
      {/* A form that stays starts again once it's saved, or when someone else changes the record. */}
      <div key={stays ? `${version}-${saves}` : undefined} className="mt-4 grid gap-6 sm:grid-cols-2">
        {children(result?.errors ?? {})}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" variant={stays ? "secondary" : "primary"} disabled={saving}>
          {saving ? "Saving…" : submit}
        </Button>
        {cancelHref && (
          <ButtonLink href={cancelHref} variant="secondary" icon={null}>
            Cancel
          </ButtonLink>
        )}
        <p role="status" className="text-small font-medium">
          {!saving && result?.ok && result.message}
        </p>
      </div>
    </form>
  );
}
