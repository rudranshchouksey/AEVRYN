"use server";

import { idSchema, readId, text } from "@/lib/server/studio/client-input";
import { addCollaboration, changeCollaboration } from "@/lib/server/studio/collaborations";
import { collaborationStep, collaboratorKind, readCollaborationForm } from "@/lib/server/studio/people-input";
import { checkDetails, invalid, save, type WorkResult } from "@/lib/server/studio/work-results";

/** Partners and creators on a project. Access is checked in src/lib/server/studio/collaborations.ts. */
export async function addCollaborator(form: FormData): Promise<WorkResult> {
  const projectId = readId(form, "projectId");
  const kind = collaboratorKind.safeParse(text(form, "kind"));
  if (!projectId || !kind.success) return invalid;
  const input = readCollaborationForm(form);
  if (!input.ok) return checkDetails(input.errors);
  return save(() => addCollaboration(projectId, kind.data, input.data.collaboratorId, input.data.capacity), "Added to the project.");
}

const done = { end: "Marked as ended.", resume: "Resumed.", remove: "Removed from the project." };

export async function changeCollaborator(id: string, step: string): Promise<WorkResult> {
  const collaboration = idSchema.safeParse(id);
  const next = collaborationStep.safeParse(step);
  if (!collaboration.success || !next.success) return invalid;
  return save(() => changeCollaboration(collaboration.data, next.data), done[next.data]);
}
