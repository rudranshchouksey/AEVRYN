"use client";

import { startTransition, useActionState, useState } from "react";
import { createTask, updateTask } from "@/app/admin/tasks/actions";
import { Field, Options, Problem } from "@/components/admin/form-field";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Person } from "@/lib/server/studio/work-access";
import type { WorkResult } from "@/lib/server/studio/work-results";
import { FIRST_TASK_STATUSES, LIMITS, pick, PRIORITIES, type Priority, TASK_STATUSES, TASK_STEPS, type TaskStatus } from "@/lib/studio/projects";

type Task = { id: string; version: number; title: string; description: string | null; status: TaskStatus; priority: Priority; assigneeId: string | null; startDate: string | null; dueDate: string | null };

/** Adds a task to a project, or edits the one given. A task never moves to another project. */
export function TaskForm({ projectId, task, people }: { projectId: string; task?: Task; people: Person[] }) {
  const [result, save, saving] = useActionState<WorkResult | null, FormData>((_previous, form) => (task ? updateTask(form) : createTask(form)), null);
  // Fixed when the form opens. A newer number here would let old text overwrite someone else's change.
  const [version] = useState(task?.version);
  const errors = result?.errors ?? {};
  const statuses = pick(TASK_STATUSES, task ? [task.status, ...TASK_STEPS[task.status]] : FIRST_TASK_STATUSES);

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
      {task ? (
        <>
          <input type="hidden" name="id" value={task.id} />
          <input type="hidden" name="version" value={version} />
        </>
      ) : (
        <input type="hidden" name="projectId" value={projectId} />
      )}
      <Problem id="task-problem" message={saving ? undefined : result?.message} reload={result?.stale} />

      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <Field name="title" label="Title" required error={errors.title} className="sm:col-span-2">
          {(props) => <input {...props} autoComplete="off" maxLength={LIMITS.title} defaultValue={task?.title} />}
        </Field>
        <Field name="description" label="Description" optional error={errors.description} className="sm:col-span-2">
          {(props) => <textarea {...props} className={cn(props.className, "py-3")} rows={5} maxLength={LIMITS.description} defaultValue={task?.description ?? ""} />}
        </Field>
        <Field name="status" label="Status" required error={errors.status}>
          {(props) => (
            <select {...props} defaultValue={task?.status ?? "TODO"}>
              <Options labels={statuses} />
            </select>
          )}
        </Field>
        <Field name="priority" label="Priority" required error={errors.priority}>
          {(props) => (
            <select {...props} defaultValue={task?.priority ?? "MEDIUM"}>
              <Options labels={PRIORITIES} />
            </select>
          )}
        </Field>
        <Field name="startDate" label="Start date" optional error={errors.startDate}>
          {(props) => <input {...props} type="date" min="2000-01-01" max="2099-12-31" defaultValue={task?.startDate ?? ""} />}
        </Field>
        <Field name="dueDate" label="Due date" optional error={errors.dueDate}>
          {(props) => <input {...props} type="date" min="2000-01-01" max="2099-12-31" defaultValue={task?.dueDate ?? ""} />}
        </Field>
        <Field name="assigneeId" label="Assigned to" optional hint="The project's owner and members. To choose someone else, add them to the project first." error={errors.assigneeId} className="sm:col-span-2">
          {(props) => (
            <select {...props} defaultValue={task?.assigneeId ?? ""}>
              <option value="">Nobody</option>
              {people.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : task ? "Save changes" : "Add task"}
        </Button>
        <ButtonLink href={task ? `/admin/tasks/${task.id}` : `/admin/projects/${projectId}`} variant="secondary" icon={null}>
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
