"use server";

import { idSchema, readId, readVersion, versionSchema } from "@/lib/server/studio/client-input";
import * as creators from "@/lib/server/studio/creators";
import { readCreatorCriteriaForm, readCreatorForm } from "@/lib/server/studio/people-input";
import { readSearch } from "@/lib/server/studio/work-input";
import { checkDetails, invalid, read, save, saveAndOpen, type WorkResult } from "@/lib/server/studio/work-results";

/** Input is checked here, and access in src/lib/server/studio/creators.ts. */
export const findCreators = async (form: FormData) => read("creators.view", () => creators.listCreators(readCreatorCriteriaForm(form)));
export const findCreatorOptions = async (form: FormData) => read("creators.view", () => creators.findCreatorOptions(readSearch(form)));

/** Adds a creator, or saves changes to one when the form has an id. */
export async function saveCreator(form: FormData): Promise<WorkResult> {
  const input = readCreatorForm(form);
  const path = (id: string) => `/admin/creators/${id}`;
  if (!form.has("id")) return input.ok ? saveAndOpen(() => creators.createCreator(input.data), path) : checkDetails(input.errors);
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  if (!input.ok) return checkDetails(input.errors);
  return saveAndOpen(() => creators.updateCreator(id, version, input.data).then(() => id), path);
}

export async function setCreatorArchived(id: string, version: number, archived: boolean): Promise<WorkResult> {
  const creator = idSchema.safeParse(id);
  const seen = versionSchema.safeParse(version);
  if (!creator.success || !seen.success || typeof archived !== "boolean") return invalid;
  return save(() => creators.setCreatorArchived(creator.data, seen.data, archived), archived ? "Creator archived." : "Creator restored.");
}
