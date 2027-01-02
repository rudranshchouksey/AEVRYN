import type { ComponentProps } from "react";
import { Field, Options } from "@/components/admin/form-field";
import { cn } from "@/lib/cn";

/** Labelled inputs for the partner, creator, profile and finance forms. */
type Shared = { name: string; label: string; hint?: string; error?: string; required?: boolean; className?: string };
const field = ({ name, label, hint, error, required, className }: Shared) => ({ name, label, hint, error, required, optional: !required, className });

export function TextInput({ value, max, type = "text", inputMode, ...shared }: Shared & { value?: string | null; max: number; type?: "text" | "email" | "tel"; inputMode?: ComponentProps<"input">["inputMode"] }) {
  return <Field {...field(shared)}>{(props) => <input {...props} type={type} inputMode={inputMode} autoComplete="off" maxLength={max} defaultValue={value ?? ""} />}</Field>;
}

export function TextArea({ value, max, rows = 4, ...shared }: Shared & { value?: string | null; max: number; rows?: number }) {
  return <Field {...field(shared)}>{(props) => <textarea {...props} className={cn(props.className, "py-3")} rows={rows} maxLength={max} defaultValue={value ?? ""} />}</Field>;
}

export function DateInput({ value, ...shared }: Shared & { value?: string | null }) {
  return <Field {...field(shared)}>{(props) => <input {...props} type="date" min="2000-01-01" max="2099-12-31" defaultValue={value ?? ""} />}</Field>;
}

/** With `none`, it can be left empty. */
export function Select({ value, options, none, ...shared }: Shared & { value?: string | null; options: Record<string, string>; none?: string }) {
  return (
    <Field {...field(shared)}>
      {(props) => (
        <select {...props} defaultValue={value ?? ""}>
          {none !== undefined && <option value="">{none}</option>}
          <Options labels={options} />
        </select>
      )}
    </Field>
  );
}

/** A list of people or records as select options. */
export const named = (items: { id: string; name: string }[]) => Object.fromEntries(items.map(({ id, name }) => [id, name]));
