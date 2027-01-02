"use client";

import { startTransition, useActionState, useState } from "react";
import { createProject, findClientOptions, updateProject } from "@/app/admin/projects/actions";
import { Field, Options, Problem } from "@/components/admin/form-field";
import { RecordPicker } from "@/components/admin/record-picker";
import { Button, ButtonLink } from "@/components/ui/button";
import { ErrorText } from "@/components/contact/fields";
import { cn } from "@/lib/cn";
import type { Option } from "@/lib/server/studio/projects";
import type { Person } from "@/lib/server/studio/work-access";
import type { WorkResult } from "@/lib/server/studio/work-results";
import { FIRST_PROJECT_STATUSES, LIMITS, pick, PRIORITIES, type Priority, PROJECT_STATUSES, PROJECT_STEPS, type ProjectStatus } from "@/lib/studio/projects";

type Project = { id: string; version: number; name: string; description: string | null; client: Option | null; ownerId: string; memberIds: string[]; status: ProjectStatus; priority: Priority; startDate: string | null; targetDate: string | null };

/** Adds a project, or edits the one given. `clients` is null for people who can't see clients. */
export function ProjectForm({ project, people, clients, defaultOwner = "" }: { project?: Project; people: Person[]; clients: Option[] | null; defaultOwner?: string }) {
  const [result, save, saving] = useActionState<WorkResult | null, FormData>((_previous, form) => (project ? updateProject(form) : createProject(form)), null);
  // Fixed when the form opens. A newer number here would let old text overwrite someone else's change.
  const [version] = useState(project?.version);
  const [ownerId, setOwnerId] = useState(project?.ownerId ?? defaultOwner);
  const errors = result?.errors ?? {};
  const statuses = pick(PROJECT_STATUSES, project ? [project.status, ...PROJECT_STEPS[project.status]] : FIRST_PROJECT_STATUSES);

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
      {project && (
        <>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="version" value={version} />
        </>
      )}
      <Problem id="project-problem" message={saving ? undefined : result?.message} reload={result?.stale} />

      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <Field name="name" label="Name" required error={errors.name} className="sm:col-span-2">
          {(props) => <input {...props} autoComplete="off" maxLength={LIMITS.name} defaultValue={project?.name} />}
        </Field>
        <Field name="description" label="Description" optional hint="Everyone on the project can read it." error={errors.description} className="sm:col-span-2">
          {(props) => <textarea {...props} className={cn(props.className, "py-3")} rows={5} maxLength={LIMITS.description} defaultValue={project?.description ?? ""} />}
        </Field>
        {clients && <RecordPicker name="clientId" label="Client" many="clients" none="No client (internal work)" selected={project?.client} options={clients} find={findClientOptions} optional error={errors.clientId} className="sm:col-span-2" />}
        <Field name="status" label="Status" required error={errors.status}>
          {(props) => (
            <select {...props} defaultValue={project?.status ?? "PLANNING"}>
              <Options labels={statuses} />
            </select>
          )}
        </Field>
        <Field name="priority" label="Priority" required error={errors.priority}>
          {(props) => (
            <select {...props} defaultValue={project?.priority ?? "MEDIUM"}>
              <Options labels={PRIORITIES} />
            </select>
          )}
        </Field>
        <Field name="startDate" label="Start date" optional error={errors.startDate}>
          {(props) => <input {...props} type="date" min="2000-01-01" max="2099-12-31" defaultValue={project?.startDate ?? ""} />}
        </Field>
        <Field name="targetDate" label="Target date" optional error={errors.targetDate}>
          {(props) => <input {...props} type="date" min="2000-01-01" max="2099-12-31" defaultValue={project?.targetDate ?? ""} />}
        </Field>
        <Field name="ownerId" label="Owner" required error={errors.ownerId} className="sm:col-span-2">
          {(props) => (
            <select {...props} value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
              <option value="">Choose someone</option>
              {people.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <fieldset className="mt-8" aria-describedby={errors.members ? "members-error" : undefined}>
        <legend className="text-small font-medium">
          Members <span className="font-normal text-fg-muted">(optional)</span>
        </legend>
        <p className="text-small text-fg-muted">They can see the project and be given its tasks. So can the owner.</p>
        <ErrorText id="members-error">{errors.members}</ErrorText>
        <ul className="mt-2 grid max-h-80 gap-x-6 overflow-y-auto sm:grid-cols-2">
          {people.map(({ id, name }) => (
            // Hidden rather than removed, so the tick is still there if the owner changes back.
            <li key={id} hidden={id === ownerId}>
              <label className="flex min-h-11 items-center gap-3">
                <input type="checkbox" name="members" value={id} defaultChecked={project?.memberIds.includes(id)} className="size-5 shrink-0 accent-accent" />
                <span className="min-w-0 break-words">{name}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : project ? "Save changes" : "Add project"}
        </Button>
        <ButtonLink href={project ? `/admin/projects/${project.id}` : "/admin/projects"} variant="secondary" icon={null}>
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
