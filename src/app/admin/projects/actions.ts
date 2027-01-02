"use server";

import { redirect } from "next/navigation";
import { idSchema, readId, readVersion, versionSchema } from "@/lib/server/studio/client-input";
import * as projects from "@/lib/server/studio/projects";
import { readProjectCriteriaForm, readProjectForm, readSearch } from "@/lib/server/studio/work-input";
import { checkDetails, invalid, read, refreshWork, refusal, save, type WorkResult } from "@/lib/server/studio/work-results";

/**
 * Everything here can be called by anyone, with any input. Input is checked
 * first, then each function in src/lib/server/studio/ checks access for itself.
 * Names and text travel in FormData, which Next.js leaves out of the
 * development log. Plain arguments hold only ids and version numbers.
 */
export const findProjects = async (form: FormData) => read("projects.view", (access) => projects.listProjects(access, readProjectCriteriaForm(form)));

export const findClientOptions = async (form: FormData) => read("clients.view", () => projects.findClientOptions(readSearch(form)));
export const findProjectOptions = async (form: FormData) => read("projects.view", (access) => projects.findProjectOptions(access, readSearch(form), false));
/** Only projects that can take new tasks. */
export const findOpenProjectOptions = async (form: FormData) => read("projects.view", (access) => projects.findProjectOptions(access, readSearch(form), true));

export async function createProject(form: FormData): Promise<WorkResult> {
  const input = readProjectForm(form);
  if (!input.ok) return checkDetails(input.errors);
  let id: string;
  try {
    id = await projects.createProject(input.data);
  } catch (error) {
    return refusal(error);
  }
  refreshWork();
  redirect(`/admin/projects/${id}`);
}

export async function updateProject(form: FormData): Promise<WorkResult> {
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  const input = readProjectForm(form);
  if (!input.ok) return checkDetails(input.errors);
  const result = await save(() => projects.updateProject(id, version, input.data), "Saved.");
  if (result.ok) redirect(`/admin/projects/${id}`);
  return result;
}

export async function setProjectArchived(id: string, version: number, archived: boolean): Promise<WorkResult> {
  const project = idSchema.safeParse(id);
  const seen = versionSchema.safeParse(version);
  if (!project.success || !seen.success || typeof archived !== "boolean") return invalid;
  return archived
    ? save(() => projects.archiveProject(project.data, seen.data), "Project archived.")
    : save(() => projects.restoreProject(project.data, seen.data), "Project restored.");
}
