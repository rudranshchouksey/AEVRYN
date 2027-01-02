"use server";

import { redirect } from "next/navigation";
import { idSchema, readId, readVersion, versionSchema } from "@/lib/server/studio/client-input";
import * as tasks from "@/lib/server/studio/tasks";
import { readTaskCriteriaForm, readTaskForm, taskStatusSchema } from "@/lib/server/studio/work-input";
import { checkDetails, invalid, read, refreshWork, refusal, save, type WorkResult } from "@/lib/server/studio/work-results";

/** The same rules as the project actions: input is checked here, and access in src/lib/server/studio/tasks.ts. */
export const findTasks = async (form: FormData) => read("tasks.view", (access) => tasks.listTasks(access, readTaskCriteriaForm(form)));

/** The project comes from the page the form is on, and can't be changed later. */
export async function createTask(form: FormData): Promise<WorkResult> {
  const projectId = readId(form, "projectId");
  if (!projectId) return invalid;
  const input = readTaskForm(form);
  if (!input.ok) return checkDetails(input.errors);
  let id: string;
  try {
    id = await tasks.createTask(projectId, input.data);
  } catch (error) {
    return refusal(error);
  }
  refreshWork();
  redirect(`/admin/tasks/${id}`);
}

export async function updateTask(form: FormData): Promise<WorkResult> {
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  const input = readTaskForm(form);
  if (!input.ok) return checkDetails(input.errors);
  const result = await save(() => tasks.updateTask(id, version, input.data), "Saved.");
  if (result.ok) redirect(`/admin/tasks/${id}`);
  return result;
}

export async function setTaskStatus(id: string, version: number, status: string): Promise<WorkResult> {
  const task = idSchema.safeParse(id);
  const seen = versionSchema.safeParse(version);
  const next = taskStatusSchema.safeParse(status);
  if (!task.success || !seen.success || !next.success) return invalid;
  return save(() => tasks.setTaskStatus(task.data, seen.data, next.data), "Status changed.");
}

export async function setTaskArchived(id: string, version: number, archived: boolean): Promise<WorkResult> {
  const task = idSchema.safeParse(id);
  const seen = versionSchema.safeParse(version);
  if (!task.success || !seen.success || typeof archived !== "boolean") return invalid;
  return archived ? save(() => tasks.archiveTask(task.data, seen.data), "Task archived.") : save(() => tasks.restoreTask(task.data, seen.data), "Task restored.");
}
