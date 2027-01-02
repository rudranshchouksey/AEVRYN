"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { ForbiddenError } from "@/lib/server/studio/access";
import { emailSchema } from "@/lib/server/studio/credentials";
import * as invitations from "@/lib/server/studio/invitations";
import * as resets from "@/lib/server/studio/password-resets";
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
  "cannot-cancel-invitation": "Only a Super Admin can replace or cancel this invitation.",
};

/** What to tell the person when a change didn't happen. Lets the redirect to the login page through when they're signed out. */
function refusal(error: unknown, change: string): string {
  unstable_rethrow(error);
  if (error instanceof ForbiddenError) return refusals[error.reason] ?? "You don't have access to do this.";
  if (error instanceof NothingChanged) {
    revalidatePath("/admin/users");
    return error.message;
  }
  // The kind of error only: its message could contain connection details.
  console.error(JSON.stringify({ event: "studio.account_change_error", change, kind: error instanceof Error ? error.name : "unknown" }));
  return "The change may not have been saved. Reload the page to check, then try again.";
}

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
    return { ok: false, message: refusal(error, request.change) };
  }
  revalidatePath("/admin/users");
  return { ok: true, message };
}

export type InviteResult = { created?: { id: string; email: string; link: string }; message?: string; errors?: { email?: string; role?: string } };

/** Takes FormData, which Next.js leaves out of the development log. */
export async function inviteMember(formData: FormData): Promise<InviteResult> {
  const field = (key: string) => (formData instanceof FormData ? formData.get(key) : null);
  const email = emailSchema.safeParse(field("email"));
  const role = z.string().min(1).max(50).safeParse(field("role"));
  if (!email.success || !role.success) {
    return { errors: { email: email.success ? undefined : "Enter an email address, like name@example.com.", role: role.success ? undefined : "Choose a role." } };
  }
  try {
    const invitation = await invitations.createInvitation(email.data, role.data);
    revalidatePath("/admin/users");
    return { created: { ...invitation, email: email.data } };
  } catch (error) {
    return { message: refusal(error, "invite") };
  }
}

export async function cancelInvitation(id: string): Promise<AccountChangeResult> {
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return { ok: false, message: "That change isn't valid. Reload the page and try again." };
  try {
    await invitations.cancelInvitation(parsed.data);
  } catch (error) {
    return { ok: false, message: refusal(error, "cancel-invitation") };
  }
  revalidatePath("/admin/users");
  return { ok: true, message: "Invitation cancelled. Its link no longer works." };
}

export type ResetLinkResult = { link?: string; message?: string };

export async function createResetLink(userId: string): Promise<ResetLinkResult> {
  const parsed = z.uuid().safeParse(userId);
  if (!parsed.success) return { message: "That change isn't valid. Reload the page and try again." };
  try {
    return { link: await resets.createResetLink(parsed.data) };
  } catch (error) {
    return { message: `No link created: ${refusal(error, "reset-link")}` };
  }
}
