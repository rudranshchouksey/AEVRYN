import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * Enquiry form primitives. Accessibility rules applied throughout:
 *  - Every control has a visible label; hints and errors are tied to it with
 *    aria-describedby; invalid controls carry aria-invalid.
 *  - Errors are never colour-only: an "Error:" prefix (for screen readers),
 *    a mark and a heavier border — text stays in the readable foreground.
 *  - Control borders use the muted-text role (≥ 3:1 against the surface,
 *    WCAG 1.4.11), not the decorative hairline.
 */

export function ErrorText({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-small font-medium text-fg">
      <span aria-hidden="true" className="mt-[0.3em] inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-creative text-[0.625rem] font-bold leading-none text-ink">
        !
      </span>
      <span>
        <span className="sr-only">Error: </span>
        {children}
      </span>
    </p>
  );
}

const control =
  "mt-2 block w-full rounded-md border bg-canvas px-4 text-body text-fg placeholder:text-fg-muted transition-[border-color,box-shadow] duration-[var(--animate-duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2";

export function TextField({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  type = "text",
  autoComplete,
  required = false,
  maxLength,
  inputMode,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "email" | "url";
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  inputMode?: "text" | "email" | "url";
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {label}
        {!required && <span className="font-normal text-fg-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-small text-fg-muted">
          {hint}
        </p>
      )}
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(control, "min-h-12", error ? "border-2 border-fg" : "border-fg-muted")}
      />
    </div>
  );
}

export function TextArea({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  max,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  max: number;
}) {
  const describedBy = [hint && `${id}-hint`, `${id}-count`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-small text-fg-muted">
          {hint}
        </p>
      )}
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
      <textarea
        id={id}
        name={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={7}
        maxLength={max}
        aria-required
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(control, "resize-y py-3 leading-relaxed", error ? "border-2 border-fg" : "border-fg-muted")}
      />
      <p id={`${id}-count`} className="mt-2 text-right text-small tabular-nums text-fg-muted">
        {value.length.toLocaleString("en-GB")} / {max.toLocaleString("en-GB")} characters
      </p>
    </div>
  );
}

/** A selectable card wrapping a visually hidden native radio/checkbox (keyboard + AT behaviour stay native). */
export function ChoiceCard({
  id,
  type,
  name,
  checked,
  onChange,
  invalid,
  describedBy,
  children,
}: {
  id: string;
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  invalid?: boolean;
  describedBy?: string;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-14 cursor-pointer items-center gap-4 rounded-md border px-4 py-3 transition-colors duration-[var(--animate-duration-base)]",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
        checked ? "border-fg bg-fg text-canvas" : invalid ? "border-2 border-fg hover:bg-canvas" : "border-fg-muted hover:border-fg",
      )}
    >
      <input
        id={id}
        type={type}
        name={name}
        className="sr-only"
        checked={checked}
        onChange={onChange}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
      />
      <span
        aria-hidden="true"
        className={cn(
          "flex size-5 shrink-0 items-center justify-center border-2",
          type === "radio" ? "rounded-full" : "rounded-sm",
          checked ? "border-canvas bg-canvas" : "border-fg-muted",
        )}
      >
        {checked &&
          (type === "radio" ? (
            <span className="size-2 rounded-full bg-fg" />
          ) : (
            <svg viewBox="0 0 12 12" className="size-3 text-fg" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 6.5 5 9l5-6" />
            </svg>
          ))}
      </span>
      <span className="font-medium">{children}</span>
    </label>
  );
}
