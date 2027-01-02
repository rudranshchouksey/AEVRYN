"use client";

import { startTransition, useActionState, useState } from "react";
import { type AccountChangeResult, cancelInvitation, inviteMember, type InviteResult } from "@/app/admin/users/actions";
import { LocalTime } from "@/components/admin/local-time";
import { control } from "@/components/admin/password-field";
import { ErrorText } from "@/components/contact/fields";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type Invitation = { id: string; email: string; roleName: string; invitedBy: string; expiresAt: string; canCancel: boolean };

/** Inviting people, and the invitations still waiting. Every action is checked again on the server. */
export function TeamInvitations({ roleOptions, invitations }: { roleOptions: { key: string; name: string }[]; invitations: Invitation[] }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  // The last result holds the link, so it is not passed back to the server.
  const [result, invite, inviting] = useActionState<InviteResult, FormData>(async (_previous, form) => {
    const next = await inviteMember(form);
    if (next.created) {
      setEmail("");
      setRole("");
    }
    return next;
  }, {});
  const [cancelled, cancel, cancelling] = useActionState<AccountChangeResult, string>((_previous, id) => cancelInvitation(id), null);
  const { created, message, errors } = result;

  return (
    <section aria-labelledby="invitations" className="mt-16">
      <h2 id="invitations" className="text-display-sm">
        Invitations
      </h2>
      <p className="mt-2 max-w-prose text-fg-muted">Create a link and send it to the person yourself. It works once and lasts 72 hours.</p>

      <form
        method="post"
        // Not `action`: React would reset the form afterwards, and the chosen role with it.
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          startTransition(() => invite(form));
        }}
        noValidate
        className="mt-6 max-w-3xl"
      >
        <div role="alert">
          <ErrorText id="invite-message">{message}</ErrorText>
        </div>
        <div className="mt-2 grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_13rem_auto]">
          <div>
            <label htmlFor="invite-email" className="block text-small font-medium">
              Email
            </label>
            <ErrorText id="invite-email-error">{errors?.email}</ErrorText>
            <input
              id="invite-email"
              name="email"
              type="email"
              autoComplete="off"
              maxLength={320}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-required
              aria-invalid={errors?.email ? true : undefined}
              aria-describedby={errors?.email ? "invite-email-error" : undefined}
              className={cn(control, "mt-1", errors?.email ? "border-2 border-fg" : "border border-fg-muted")}
            />
          </div>
          <div>
            <label htmlFor="invite-role" className="block text-small font-medium">
              Role
            </label>
            <ErrorText id="invite-role-error">{errors?.role}</ErrorText>
            <select
              id="invite-role"
              name="role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              aria-required
              aria-invalid={errors?.role ? true : undefined}
              aria-describedby={errors?.role ? "invite-role-error" : undefined}
              className={cn(control, "mt-1", errors?.role ? "border-2 border-fg" : "border border-fg-muted")}
            >
              <option value="">Choose a role</option>
              {roleOptions.map(({ key, name }) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" disabled={inviting}>
            {inviting ? "Creating…" : "Create link"}
          </Button>
        </div>
      </form>

      {/* Goes away once that invitation is used, cancelled or replaced. */}
      <div role="status">{created && invitations.some(({ id }) => id === created.id) && <NewLink key={created.id} email={created.email} link={created.link} />}</div>

      {invitations.length > 0 && (
        <ul className="mt-8 border-t border-line">
          {invitations.map((invitation) => (
            <li key={invitation.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
              <div className="min-w-0 text-small">
                <p className="text-body font-medium break-all">{invitation.email}</p>
                <p className="text-fg-muted">
                  {invitation.roleName}, invited by {invitation.invitedBy}. Expires <LocalTime iso={invitation.expiresAt} />.
                </p>
              </div>
              {invitation.canCancel && (
                <Button variant="secondary" disabled={cancelling} onClick={() => startTransition(() => cancel(invitation.id))} aria-label={`Cancel the invitation for ${invitation.email}`}>
                  Cancel invitation
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="mt-3 min-h-6 text-small font-medium">
        {cancelling ? "Saving…" : cancelled && (cancelled.ok ? cancelled.message : `Not changed: ${cancelled.message}`)}
      </p>
    </section>
  );
}

function NewLink({ email, link }: { email: string; link: string }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  return (
    <div className="mt-6 max-w-3xl rounded-md border border-line-strong p-5">
      <p>
        <strong className="font-medium">Copy this link now.</strong> It won&rsquo;t be shown again. Send it only to <span className="break-all">{email}</span>: anyone who has it can join in their place.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <input aria-label="Invitation link" readOnly value={link} onFocus={(event) => event.target.select()} className={cn(control, "min-w-0 flex-1 basis-64 border border-fg-muted")} />
        <Button onClick={() => navigator.clipboard.writeText(link).then(() => setCopied("yes"), () => setCopied("failed"))}>{copied === "yes" ? "Copied" : "Copy link"}</Button>
      </div>
      {copied === "failed" && <p className="mt-2 text-small">Your browser didn&rsquo;t allow copying. Select the link and copy it yourself.</p>}
    </div>
  );
}
