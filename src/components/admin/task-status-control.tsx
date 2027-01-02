"use client";

import { startTransition, useActionState, useId } from "react";
import { setTaskStatus } from "@/app/admin/tasks/actions";
import { Field, Options, Problem } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import type { WorkResult } from "@/lib/server/studio/work-results";
import { pick, TASK_STATUSES, TASK_STEPS, type TaskStatus } from "@/lib/studio/projects";

/** Moves a task to its next status. Shown only to people who may, and checked again on the server. */
export function TaskStatusControl({ id, title, version, status }: { id: string; title: string; version: number; status: TaskStatus }) {
  const problemId = useId();
  const [result, change, pending] = useActionState<WorkResult | null, string>((_previous, next) => setTaskStatus(id, version, next), null);
  return (
    <form
      method="post"
      aria-label={`Status of ${title}`}
      onSubmit={(event) => {
        event.preventDefault();
        const next = String(new FormData(event.currentTarget).get("status") ?? "");
        startTransition(() => change(next));
      }}
      className="mt-4"
    >
      <div className="flex flex-wrap items-end gap-3">
        {/* The key picks the first choice again once the status has changed. */}
        <Field key={status} name="status" label="Move to" className="w-48">
          {(props) => (
            <select {...props}>
              <Options labels={pick(TASK_STATUSES, TASK_STEPS[status])} />
            </select>
          )}
        </Field>
        <Button type="submit" variant="secondary" disabled={pending}>
          Update
        </Button>
        <p role="status" className="min-h-6 pb-2 text-small font-medium">
          {pending ? "Saving…" : result?.ok && result.message}
        </p>
      </div>
      <Problem id={problemId} message={!pending && result && !result.ok ? result.message : undefined} reload={result?.stale} />
    </form>
  );
}
