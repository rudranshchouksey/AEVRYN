"use server";

import { openRoles } from "@/content/careers/roles";
import { intakeForms, type IntakeKind } from "@/content/intake-forms";
import { formConfig } from "@/lib/enquiry-config";
import { sanitiseIntake, validateIntake, type IntakeErrors } from "@/lib/intake";
import { deliver } from "@/lib/server/deliver";

export type IntakeResult = { status: "preview" | "sent" | "failed" | "limited" } | { status: "invalid"; errors: IntakeErrors };

/** Careers and Partners submissions. Refuses everything while the form is in preview mode. */
export async function submitIntake(kind: IntakeKind, raw: unknown, extra: { website?: unknown; role?: unknown }, submissionId: unknown): Promise<IntakeResult> {
  if (kind !== "careers" && kind !== "partners") return { status: "failed" };
  const cfg = formConfig(kind);
  if (!cfg.live) return { status: "preview" };

  // Honeypot: must be present and empty. A failure is reported as a failure.
  if (extra?.website !== "") return { status: "failed" };

  const form = intakeForms[kind];
  const values = sanitiseIntake(form, raw);
  const errors = validateIntake(form, values);
  if (Object.keys(errors).length) return { status: "invalid", errors };

  const role = kind === "careers" ? openRoles.find((r) => r.slug === extra.role) : undefined;
  if (extra.role && !role) return { status: "failed" }; // the role has closed since the page was opened
  return { status: await deliver(cfg, kind, role ? { ...values, role: role.title } : values, submissionId) };
}
