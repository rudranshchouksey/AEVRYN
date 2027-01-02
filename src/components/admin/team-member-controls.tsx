"use client";

import { startTransition, useActionState, useId, useRef, useState } from "react";
import { type AccountChangeInput, changeAccount, createResetLink, type ResetLinkResult } from "@/app/admin/users/actions";
import { NewLink } from "@/components/admin/new-link";
import { Button } from "@/components/ui/button";

type RoleOption = { key: string; name: string };

/** Controls for one person. Shown only to people who may use them, and checked again on the server. */
export function TeamMemberControls({ id, name, active, role, roleOptions }: { id: string; name: string; active: boolean; role: string; roleOptions: RoleOption[] }) {
  const [result, dispatch, changing] = useActionState(changeAccount, null);
  // Kept apart because `changeAccount` sends its last result back to the server, and a link must not be.
  const [reset, requestReset, resetting] = useActionState<ResetLinkResult | null, string | null>((_previous, userId) => (userId ? createResetLink(userId) : null), null);
  const pending = changing || resetting;
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const send = (input: AccountChangeInput) =>
    startTransition(() => {
      dispatch(input);
      // The change may have cancelled the link, so stop showing it.
      requestReset(null);
    });

  return (
    <div role="group" aria-label={`Change ${name}'s account`} className="mt-5">
      <div className="flex flex-wrap items-end gap-3">
        {/* The key starts it afresh when the saved role changes. */}
        <RolePicker key={role} role={role} options={roleOptions} pending={pending} onSave={(next) => send({ change: "role", userId: id, role: next })} />
        {active ? (
          <>
            <Button variant="secondary" disabled={pending} onClick={() => send({ change: "sign-out", userId: id })}>
              Log out everywhere
            </Button>
            <Button variant="secondary" disabled={pending} onClick={() => startTransition(() => requestReset(id))}>
              Create reset link
            </Button>
            <Button variant="secondary" disabled={pending} onClick={() => dialog.current?.showModal()}>
              Deactivate
            </Button>
          </>
        ) : (
          <Button variant="secondary" disabled={pending} onClick={() => send({ change: "reactivate", userId: id })}>
            Reactivate
          </Button>
        )}
      </div>

      {/* Always present, so screen readers announce what happened. */}
      <p role="status" className="mt-3 min-h-6 text-small font-medium">
        {pending ? "Saving…" : reset ? reset.message : result && (result.ok ? result.message : `Not changed: ${result.message}`)}
      </p>
      <div role="status">
        {reset?.link && !pending && (
          <NewLink key={reset.link} label="Password reset link" link={reset.link}>
            Send it only to {name}: anyone who has it can set their password. It works once and lasts 30 minutes.
          </NewLink>
        )}
      </div>

      <dialog ref={dialog} aria-labelledby={dialogTitle} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-md border border-line-strong bg-canvas p-6 text-fg backdrop:bg-ink/60">
        <h3 id={dialogTitle} className="text-display-sm break-words">
          Deactivate {name}?
        </h3>
        <p className="mt-3 text-fg-muted">They&rsquo;ll be logged out everywhere and can&rsquo;t log in until someone reactivates the account. Nothing is deleted.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              dialog.current?.close();
              send({ change: "deactivate", userId: id });
            }}
          >
            Deactivate
          </Button>
        </div>
      </dialog>
    </div>
  );
}

function RolePicker({ role, options, pending, onSave }: { role: string; options: RoleOption[]; pending: boolean; onSave: (role: string) => void }) {
  const id = useId();
  const current = options.some(({ key }) => key === role) ? role : "";
  const [chosen, setChosen] = useState(current);
  return (
    <>
      <div>
        <label htmlFor={id} className="block text-small font-medium">
          Role
        </label>
        <select id={id} value={chosen} disabled={pending} onChange={(event) => setChosen(event.target.value)} className="mt-1 min-h-12 rounded-md border border-fg-muted bg-canvas px-3 text-body text-fg">
          {!current && <option value="">Choose a role</option>}
          {options.map(({ key, name }) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <Button variant="secondary" disabled={pending || !chosen || chosen === current} onClick={() => onSave(chosen)}>
        Change role
      </Button>
    </>
  );
}
