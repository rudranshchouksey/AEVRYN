"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { control, PasswordField } from "@/components/admin/password-field";
import { SubmitButton } from "@/components/admin/submit-button";
import { ErrorText } from "@/components/contact/fields";
import { cn } from "@/lib/cn";

export function LoginForm() {
  const [state, action] = useActionState<LoginState, FormData>(login, {});
  // Kept after a failed attempt. The password is cleared by React's form reset.
  const [email, setEmail] = useState("");
  const [passwordShown, setPasswordShown] = useState(false);
  const { message, errors } = state;

  return (
    // Hidden again on submit, so browsers don't remember it as ordinary text.
    <form action={action} onSubmit={() => setPasswordShown(false)} noValidate className="mt-8 space-y-6">
      {/* Always present, so screen readers announce a message when it appears. */}
      <div role="alert">
        <ErrorText id="login-message">{message ?? (errors && "Check the details below.")}</ErrorText>
      </div>
      <div>
        <label htmlFor="email" className="block font-medium">
          Email
        </label>
        <ErrorText id="email-error">{errors?.email}</ErrorText>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          maxLength={320}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-required
          aria-invalid={errors?.email ? true : undefined}
          aria-describedby={errors?.email ? "email-error" : undefined}
          className={cn(control, "mt-2", errors?.email ? "border-2 border-fg" : "border border-fg-muted")}
        />
      </div>
      <PasswordField autoComplete="current-password" error={errors?.password} shown={passwordShown} onShownChange={setPasswordShown} />
      <SubmitButton pendingLabel="Logging in…" className="w-full">
        Log in
      </SubmitButton>
    </form>
  );
}
