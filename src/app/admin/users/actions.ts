"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { ForbiddenError } from "@/lib/server/studio/access";
import { changeRole, deactivate, NothingChanged, reactivate, signOutEverywhere } from "@/lib/server/studio/accounts";

const changeSchema = z.discriminatedUnion("change", [
  z.object({ change: z.literal("role"), userId: z.uuid(), role: z.string().min(1).max(50) }),
  z.object({ change: z.literal("deactivate"), userId: z.uuid() }),
  z.object({ change: z.literal("reactivate"), userId: z.uuid() }),
  z.object({ change: z.literal("sign-out"), userId: z.uuid() }),
]);

export type AccountChangeInput = z.input<typeof changeSchema>;
export type AccountChangeResult = { ok: boolean; message: string } | null;

const refusals: Record<string, string> = {
  "cannot-manage-account": "You can't change this account.",
  "cannot-grant-role": "You can't give out this role.",
  "last-super-admin": "There must always be one active Super Admin.",
};

/**
 * Changes one team account. Nothing from the browser is trusted beyond which
 * account and which change: each function below checks permission for itself.
 */
export async function changeAccount(_previous: AccountChangeResult, input: AccountChangeInput): Promise<AccountChangeResult> {
  const parsed = changeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That change isn't valid. Reload the page and try again." };
  const request = parsed.data;

  let message: string;
  try {
    switch (request.change) {
      case "role":
        await changeRole(request.userId, request.role);
        message = "Role changed.";
        break;
      case "deactivate":
        await deactivate(request.userId);
        message = "Account deactivated and logged out everywhere.";
        break;
      case "reactivate":
        await reactivate(request.userId);
        message = "Account reactivated. They need to log in again.";
        break;
      case "sign-out":
        await signOutEverywhere(request.userId);
        message = "Logged out everywhere.";
        break;
    }
  } catch (error) {
    // Lets the redirect to the login page through when the person is signed out.
    unstable_rethrow(error);
    if (error instanceof ForbiddenError) return { ok: false, message: refusals[error.reason] ?? "You don't have access to do this." };
    if (!(error instanceof NothingChanged)) {
      // The kind of error only: its message could contain connection details.
      console.error(JSON.stringify({ event: "studio.account_change_error", change: request.change, kind: error instanceof Error ? error.name : "unknown" }));
      return { ok: false, message: "The change may not have been saved. Reload the page to check, then try again." };
    }
    revalidatePath("/admin/users");
    return { ok: false, message: error.message };
  }
  revalidatePath("/admin/users");
  return { ok: true, message };
}
