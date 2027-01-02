"use server";

import { readId } from "@/lib/server/studio/client-input";
import { readTeamProfileForm } from "@/lib/server/studio/people-input";
import { saveTeamProfile } from "@/lib/server/studio/team";
import { readVersionOrZero } from "@/lib/server/studio/work-input";
import { checkDetails, invalid, saveAndOpen, type WorkResult } from "@/lib/server/studio/work-results";

/** Work details only. Roles and status are changed in actions.ts. Access is checked in src/lib/server/studio/team.ts. */
export async function saveProfile(form: FormData): Promise<WorkResult> {
  const id = readId(form, "id");
  const version = readVersionOrZero(form);
  if (!id || version === undefined) return invalid;
  const input = readTeamProfileForm(form);
  if (!input.ok) return checkDetails(input.errors);
  return saveAndOpen(
    () => saveTeamProfile(id, version, input.data).then(() => id),
    () => `/admin/users/${id}`,
  );
}
