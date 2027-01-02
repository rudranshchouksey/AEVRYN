"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { findOpenProjectOptions } from "@/app/admin/projects/actions";
import { RecordPicker } from "@/components/admin/record-picker";
import { Button, ButtonLink } from "@/components/ui/button";
import type { Option } from "@/lib/server/studio/projects";

/** The first step of adding a task from the Tasks page. The next page's people and rules depend on the project. */
export function TaskProjectChooser({ projects }: { projects: Option[] }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [opening, startOpening] = useTransition();
  return (
    <form
      method="post"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const id = String(new FormData(event.currentTarget).get("projectId") ?? "");
        setError(id ? undefined : "Choose a project.");
        if (id) startOpening(() => router.push(`/admin/projects/${id}/tasks/new`));
      }}
      className="mt-8 max-w-xl"
    >
      <RecordPicker name="projectId" label="Project" many="projects" none="Choose a project" options={projects} find={findOpenProjectOptions} required error={error} />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" disabled={opening}>
          {opening ? "Opening…" : "Continue"}
        </Button>
        <ButtonLink href="/admin/tasks" variant="secondary" icon={null}>
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
