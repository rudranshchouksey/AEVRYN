import { Field } from "@/components/admin/form-field";
import { LIMITS } from "@/lib/studio/clients";

export type ContactValues = { name: string; jobTitle: string | null; email: string | null; phone: string | null };

/** The four contact details, shared by the contact form and the new-client form. */
export function ContactFields({ prefix = "", errors, contact, nameOptional }: { prefix?: string; errors: Record<string, string>; contact?: ContactValues; nameOptional?: boolean }) {
  const field = (name: keyof ContactValues) => ({ name: prefix + name, error: errors[prefix + name] });
  return (
    <div className="mt-4 grid gap-6 sm:grid-cols-2">
      <Field {...field("name")} label="Name" required={!nameOptional}>
        {(props) => <input {...props} autoComplete="off" maxLength={LIMITS.contactName} defaultValue={contact?.name} />}
      </Field>
      <Field {...field("jobTitle")} label="Job title" optional>
        {(props) => <input {...props} autoComplete="off" maxLength={LIMITS.jobTitle} defaultValue={contact?.jobTitle ?? ""} />}
      </Field>
      <Field {...field("email")} label="Email" optional>
        {(props) => <input {...props} type="email" autoComplete="off" maxLength={LIMITS.email} defaultValue={contact?.email ?? ""} />}
      </Field>
      <Field {...field("phone")} label="Phone" optional>
        {(props) => <input {...props} type="tel" autoComplete="off" maxLength={LIMITS.phone} defaultValue={contact?.phone ?? ""} />}
      </Field>
    </div>
  );
}
