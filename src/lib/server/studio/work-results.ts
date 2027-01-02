import "server-only";
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import type { PermissionKey } from "@/lib/studio/access";
import { ForbiddenError, getAccess, type StudioAccess } from "./access";
import { NothingChanged } from "./accounts";
import { auditRefusal } from "./audit";
import type { FieldErrors } from "./client-input";
import { RecordMissing, StaleRecord } from "./clients";
import { reportError } from "./links";
import { clientIp } from "./request";

/** What every action outside clients and accounts answers, and the safe messages for everything that can go wrong. */
export type WorkResult = {
  ok: boolean;
  message?: string;
  errors?: FieldErrors;
  /** Someone else changed it first, so the page must be reloaded. */
  stale?: boolean;
};

export const invalid: WorkResult = { ok: false, message: "That change isn't valid. Reload the page and try again." };
export const checkDetails = (errors: FieldErrors): WorkResult => ({ ok: false, message: "Nothing was saved. Check the details below.", errors });

/** Lets the redirect to the login page through when the person is signed out. */
export function refusal(error: unknown, unclear = "The change may not have been saved. Reload the page to check, then try again."): WorkResult {
  unstable_rethrow(error);
  if (error instanceof StaleRecord) return { ok: false, stale: true, message: "Someone changed this after you opened it, so nothing was saved. Reload the page to see the latest version, then make your change again." };
  if (error instanceof RecordMissing) return { ok: false, stale: true, message: "This no longer exists, or you can't see it any more. Reload the page to check." };
  if (error instanceof NothingChanged) return { ok: false, message: error.message };
  if (error instanceof ForbiddenError) return { ok: false, message: error.reason === "not-task-assignee" ? "You can only update tasks assigned to you." : "You don't have access to do this." };
  reportError("studio.work_change_error", error);
  return { ok: false, message: unclear };
}

/** One change can show on many pages, such as an invoice on its project, so all of them are refreshed. */
export function refreshWork(): void {
  revalidatePath("/admin", "layout");
}

export async function save(change: () => Promise<unknown>, message: string): Promise<WorkResult> {
  try {
    await change();
  } catch (error) {
    return refusal(error);
  }
  refreshWork();
  return { ok: true, message };
}

/** Saves, then opens the page for the id that `change` returns. `unclear` replaces the message for when it may or may not have been saved. */
export async function saveAndOpen(change: () => Promise<string>, path: (id: string) => string, unclear?: string): Promise<WorkResult> {
  let id: string;
  try {
    id = await change();
  } catch (error) {
    return refusal(error, unclear);
  }
  refreshWork();
  redirect(path(id));
}

/** For actions that only read. Checks the permission, and turns any failure into a message. */
export async function read<T>(permission: PermissionKey, find: (access: StudioAccess) => Promise<T>): Promise<{ data?: T; message?: string }> {
  try {
    const access = await getAccess();
    if (!access) redirect("/admin/login");
    if (!access.permissions.has(permission)) {
      await auditRefusal({ action: "access.page", actorId: access.userId, details: { permission }, ip: await clientIp() });
      return { message: "You don't have access to this any more." };
    }
    return { data: await find(access) };
  } catch (error) {
    unstable_rethrow(error);
    reportError("studio.work_list_error", error);
    return { message: "This couldn't be loaded. Try again in a moment." };
  }
}
