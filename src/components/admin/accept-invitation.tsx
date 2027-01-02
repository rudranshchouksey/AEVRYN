"use client";

import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import { checkInvitation, type InvitationCheck, join, type JoinState } from "@/app/admin/invite/actions";
import { control, PasswordField } from "@/components/admin/password-field";
import { SubmitButton } from "@/components/admin/submit-button";
import { ErrorText } from "@/components/contact/fields";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const onHashChange = (changed: () => void) => {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
};

/** Reads the token after the link's `#`, which only the browser can see. */
export function AcceptInvitation() {
  const token = useSyncExternalStore(onHashChange, () => window.location.hash.slice(1), () => null);
  return (
    <>
      <h1 className="text-display-md">Join Studio OS</h1>
      {/* The key starts again if another link is opened in the same tab. */}
      {token !== null && <Invitation key={token} token={token} />}
    </>
  );
}

function Invitation({ token }: { token: string }) {
  const [check, setCheck] = useState<InvitationCheck | null>(null);
  useEffect(() => {
    let current = true;
    const form = new FormData();
    form.set("token", token);
    checkInvitation(form).then(
      (result) => current && setCheck(result),
      () => current && setCheck({ ok: false, message: "Studio OS can't be reached. Check your connection, then reload the page." }),
    );
    return () => {
      current = false;
    };
  }, [token]);

  return (
    <>
      {/* Always present, so screen readers announce the answer. */}
      <p role="status" className="mt-3 text-fg-muted">
        {!check ? "Checking your invitation…" : check.ok ? `You’re invited to join as ${check.roleName}.` : check.message}
      </p>
      {check?.ok && <JoinForm token={token} email={check.email} />}
    </>
  );
}

function JoinForm({ token, email }: { token: string; email: string }) {
  const [state, action] = useActionState<JoinState, FormData>((_previous, form) => {
    form.set("token", token);
    return join(form);
  }, {});
  // Kept after a failed attempt. The password is cleared by React's form reset.
  const [name, setName] = useState("");
  const [passwordShown, setPasswordShown] = useState(false);
  const { joined, message, errors } = state;

  if (joined) {
    return (
      <>
        {/* Takes the focus, because the button that had it is gone. */}
        <p ref={(element) => element?.focus()} tabIndex={-1} className="mt-3 mb-8 outline-none">
          Your account is ready. Log in with <strong className="font-medium break-all">{email}</strong> and the password you just chose.
        </p>
        <ButtonLink href="/admin/login" replace icon={null} className="w-full">
          Go to login
        </ButtonLink>
      </>
    );
  }

  return (
    <>
      <p className="text-fg-muted">
        You&rsquo;ll log in with <span className="break-all text-fg">{email}</span>.
      </p>
      <form action={action} onSubmit={() => setPasswordShown(false)} noValidate className="mt-8 space-y-6">
        <div role="alert">
          <ErrorText id="join-message">{message ?? (errors && "Check the details below.")}</ErrorText>
        </div>
        {/* Hidden from people; tells password managers which account the password is for. */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        <div>
          <label htmlFor="name" className="block font-medium">
            Your name
          </label>
          <ErrorText id="name-error">{errors?.name}</ErrorText>
          <input
            id="name"
            name="name"
            autoComplete="name"
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-required
            aria-invalid={errors?.name ? true : undefined}
            aria-describedby={errors?.name ? "name-error" : undefined}
            className={cn(control, "mt-2", errors?.name ? "border-2 border-fg" : "border border-fg-muted")}
          />
        </div>
        <PasswordField autoComplete="new-password" hint="At least 12 characters." error={errors?.password} shown={passwordShown} onShownChange={setPasswordShown} />
        <SubmitButton pendingLabel="Creating your account…" className="w-full">
          Create account
        </SubmitButton>
      </form>
    </>
  );
}
