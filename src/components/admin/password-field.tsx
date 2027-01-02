import { ErrorText } from "@/components/contact/fields";
import { cn } from "@/lib/cn";

export const control = "block min-h-12 w-full rounded-md bg-canvas px-4 text-body text-fg";

/** A password box with a Show/Hide button. Set `shown` to false on submit, so browsers don't remember it as ordinary text. */
export function PasswordField({ autoComplete, error, hint, shown, onShownChange }: { autoComplete: "current-password" | "new-password"; error?: string; hint?: string; shown: boolean; onShownChange: (shown: boolean) => void }) {
  const describedBy = [hint && "password-hint", error && "password-error"].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor="password" className="block font-medium">
        Password
      </label>
      {hint && (
        <p id="password-hint" className="text-small text-fg-muted">
          {hint}
        </p>
      )}
      <ErrorText id="password-error">{error}</ErrorText>
      <div className="relative mt-2">
        <input
          id="password"
          name="password"
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          aria-required
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          // Edge adds its own reveal icon; hidden so there is only one control.
          className={cn(control, "pr-20 [&::-ms-reveal]:hidden", error ? "border-2 border-fg" : "border border-fg-muted")}
        />
        <button
          type="button"
          onClick={() => onShownChange(!shown)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-controls="password"
          className="absolute inset-y-0.5 right-0.5 min-w-16 rounded-md px-3 text-small font-medium text-fg-muted hover:text-link focus-visible:text-link focus-visible:-outline-offset-4"
        >
          {shown ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
