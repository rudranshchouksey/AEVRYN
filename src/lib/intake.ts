import { intakeForms, type IntakeField, type IntakeKind } from "@/content/intake-forms";

/** Validation and formatting for the Careers and Partners forms. Pure; shared by browser and server. */
export type IntakeValues = Record<string, string>;
export type IntakeErrors = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isWebAddress = (v: string) => {
  try {
    const u = new URL(v);
    return /^https?:$/.test(u.protocol) && u.hostname.includes(".") && !u.username && !u.password;
  } catch {
    return false;
  }
};
const count = (n: number) => n.toLocaleString("en-GB");

export const emptyIntake = (kind: IntakeKind): IntakeValues => Object.fromEntries(intakeForms[kind].fields.map((f) => [f.key, ""]));

function validate(f: IntakeField, raw: string): string | undefined {
  const v = raw.trim();
  if (!v) return f.required ? f.empty : undefined;
  if (f.type === "choice") return f.options?.some((o) => o.value === v) ? undefined : f.empty;
  if (v.length > f.max) return `Keep this under ${count(f.max)} characters: ${f.label}`;
  if (f.min && v.length < f.min) return `Tell us a little more — at least ${f.min} characters`;
  if (f.type === "email" && !EMAIL.test(v)) return "Enter an email address in the correct format, like name@example.com";
  if (f.type === "url" && !isWebAddress(v)) return "Enter a full web address, like https://example.com";
  return undefined;
}

export function validateIntake(kind: IntakeKind, values: IntakeValues): IntakeErrors {
  const out: IntakeErrors = {};
  for (const f of intakeForms[kind].fields) {
    const msg = validate(f, values[f.key] ?? "");
    if (msg) out[f.key] = msg;
  }
  return out;
}

/** Untrusted input → known fields only, as trimmed strings. One character over the limit is kept so validation can reject it. */
export function sanitiseIntake(kind: IntakeKind, raw: unknown): IntakeValues {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return Object.fromEntries(
    intakeForms[kind].fields.map((f) => {
      const v = r[f.key];
      return [f.key, typeof v === "string" ? v.trim().slice(0, f.max + 1) : ""];
    }),
  );
}

export const displayValue = (f: IntakeField, v: string) => (f.type === "choice" ? (f.options?.find((o) => o.value === v)?.label ?? "") : v.trim());

export function formatIntake(kind: IntakeKind, values: IntakeValues, role?: string): string {
  const c = intakeForms[kind];
  return [`AEVRYN ${c.noun} (not sent)`, ...(role ? ["", `Role: ${role}`] : []), ...c.fields.flatMap((f) => ["", f.label, displayValue(f, values[f.key] ?? "") || "—"])].join("\n");
}
