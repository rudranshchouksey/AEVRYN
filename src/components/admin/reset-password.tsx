"use client";

import { useActionState, useState } from "react";
import { checkReset, type ResetState, saveNewPassword } from "@/app/admin/reset/actions";
import { PasswordField } from "@/components/admin/password-field";
import { SubmitButton } from "@/components/admin/submit-button";
import { useLinkCheck, useLinkToken } from "@/components/admin/use-link";
import { ErrorText } from "@/components/contact/fields";
import { ButtonLink } from "@/components/ui/button";

export function ResetPassword() {
  const token = useLinkToken();
  return (
    <>
      <h1 className="text-display-md">Reset your password</h1>
      {/* The key starts again if another link is opened in the same tab. */}
      {token !== null && <Reset key={token} token={token} />}
    </>
  );
}

function Reset({ token }: { token: string }) {
  const check = useLinkCheck(token, checkReset);
  const [state, action] = useActionState<ResetState, FormData>((_previous, form) => {
    form.set("token", token);
    return saveNewPassword(form);
  }, {});
  const [passwordShown, setPasswordShown] = useState(false);

  if (check?.ok && state.done) {
    return (
      <>
        {/* Takes the focus, because the button that had it is gone. */}
        <p ref={(element) => element?.focus()} tabIndex={-1} className="mt-3 mb-8 outline-none">
          Your password is changed, and you&rsquo;ve been logged out everywhere. Log in with <strong className="font-medium break-all">{check.email}</strong> and your new password.
        </p>
        <ButtonLink href="/admin/login" replace icon={null} className="w-full">
          Go to login
        </ButtonLink>
      </>
    );
  }

  return (
    <>
      {/* Always present, so screen readers announce the answer. */}
      <p role="status" className="mt-3 break-words text-fg-muted">
        {!check ? "Checking your link…" : check.ok ? `Choose a new password for ${check.email}.` : check.message}
      </p>
      {check?.ok && (
        <form action={action} onSubmit={() => setPasswordShown(false)} noValidate className="mt-8 space-y-6">
          <div role="alert">
            <ErrorText id="reset-message">{state.message ?? (state.error && "Check the details below.")}</ErrorText>
          </div>
          {/* Hidden from people; tells password managers which account the password is for. */}
          <input type="email" autoComplete="username" value={check.email} readOnly hidden />
          <PasswordField autoComplete="new-password" hint="At least 12 characters." error={state.error} shown={passwordShown} onShownChange={setPasswordShown} />
          <SubmitButton pendingLabel="Saving…" className="w-full">
            Save new password
          </SubmitButton>
        </form>
      )}
    </>
  );
}
