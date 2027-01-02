"use server";

import { readId, readVersion } from "@/lib/server/studio/client-input";
import * as partners from "@/lib/server/studio/partners";
import { readPartnerCriteriaForm, readPartnerForm } from "@/lib/server/studio/people-input";
import { readSearch } from "@/lib/server/studio/work-input";
import { checkDetails, invalid, read, saveAndOpen, type WorkResult } from "@/lib/server/studio/work-results";

/** Input is checked here, and access in src/lib/server/studio/partners.ts. Archiving, contacts and notes use the client actions. */
export const findPartners = async (form: FormData) => read("partners.view", () => partners.listPartners(readPartnerCriteriaForm(form)));
export const findPartnerOptions = async (form: FormData) => read("partners.view", () => partners.findPartnerOptions(readSearch(form)));

/** Adds a partner, or saves changes to one when the form has an id. */
export async function savePartner(form: FormData): Promise<WorkResult> {
  const input = readPartnerForm(form);
  const path = (id: string) => `/admin/partners/${id}`;
  if (!form.has("id")) return input.ok ? saveAndOpen(() => partners.createPartner(input.data), path) : checkDetails(input.errors);
  const id = readId(form, "id");
  const version = readVersion(form);
  if (!id || !version) return invalid;
  if (!input.ok) return checkDetails(input.errors);
  return saveAndOpen(() => partners.updatePartner(id, version, input.data).then(() => id), path);
}
