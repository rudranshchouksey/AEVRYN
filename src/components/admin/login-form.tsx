"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/submit-button";
import { ErrorText } from "@/components/contact/fields";
import { cn } from "@/lib/cn";

const control = "block min-h-12 w-full rounded-md bg-canvas px-4 text-body text-fg";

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
      <div>
        <label htmlFor="password" className="block font-medium">
          Password
        </label>
        <ErrorText id="password-error">{errors?.password}</ErrorText>
        <div className="relative mt-2">
          <input
            id="password"
            name="password"
            type={passwordShown ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            aria-required
            aria-invalid={errors?.password ? true : undefined}
            aria-describedby={errors?.password ? "password-error" : undefined}
            // Edge adds its own reveal icon; hidden so there is only one control.
            className={cn(control, "pr-20 [&::-ms-reveal]:hidden", errors?.password ? "border-2 border-fg" : "border border-fg-muted")}
          />
          <button
            type="button"
            onClick={() => setPasswordShown((shown) => !shown)}
            aria-label={passwordShown ? "Hide password" : "Show password"}
            aria-controls="password"
            className="absolute inset-y-0.5 right-0.5 min-w-16 rounded-md px-3 text-small font-medium text-fg-muted hover:text-link focus-visible:text-link focus-visible:-outline-offset-4"
          >
            {passwordShown ? "Hide" : "Show"}
          </button>
        </div>
      </div>
      <SubmitButton pendingLabel="Logging in…" className="w-full">
        Log in
      </SubmitButton>
    </form>
  );
}
