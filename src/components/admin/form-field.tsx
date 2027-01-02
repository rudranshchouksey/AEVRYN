import { type ReactNode, useId } from "react";
import { control } from "@/components/admin/password-field";
import { ErrorText } from "@/components/contact/fields";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type ControlProps = { id: string; name: string; className: string; "aria-required"?: true; "aria-invalid"?: true; "aria-describedby"?: string };

/** A label, hint and error around one input, select or textarea, which gets its props from here. */
export function Field({ name, label, hint, error, required, optional, className, children }: { name: string; label: string; hint?: string; error?: string; required?: boolean; optional?: boolean; className?: string; children: (props: ControlProps) => ReactNode }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-small font-medium">
        {label}
        {optional && <span className="font-normal text-fg-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-small text-fg-muted">
          {hint}
        </p>
      )}
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
      {children({
        id,
        name,
        className: cn(control, "mt-1", error ? "border-2 border-fg" : "border border-fg-muted"),
        "aria-required": required || undefined,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })}
    </div>
  );
}

export function Options({ labels }: { labels: Record<string, string> }) {
  return Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}

/** Why something wasn't saved. Always present, so screen readers announce a message when it appears. */
export function Problem({ id, message, reload }: { id: string; message?: string; reload?: boolean }) {
  return (
    <div role="alert">
      <ErrorText id={id}>{message}</ErrorText>
      {message && reload && (
        <Button variant="secondary" className="mt-3" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      )}
    </div>
  );
}
