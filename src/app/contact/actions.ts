"use server";

import { firstStepWithError, sanitise, validateEnquiry, type Errors } from "@/lib/enquiry";
import { formConfig } from "@/lib/enquiry-config";
import { deliver } from "@/lib/server/deliver";

/**
 * Server function for live enquiries. In preview mode the browser never calls
 * this (so nothing is sent); if it is called anyway, it refuses. Everything is
 * re-validated here — client validation is a convenience only.
 */
export type SubmitResult = { status: "preview" | "sent" | "failed" | "limited" } | { status: "invalid"; errors: Errors; step: number };

export async function submitEnquiry(raw: unknown, submissionId: unknown): Promise<SubmitResult> {
  const cfg = formConfig("contact");
  if (!cfg.live) return { status: "preview" };

  const { website, ...input } = sanitise(raw);
  // Honeypot filled → treat as automated. Reported as a failure, never as a
  // fake success: a human who somehow filled it still keeps their enquiry.
  if (website.trim()) return { status: "failed" };

  const errors = validateEnquiry({ ...input, website });
  if (Object.keys(errors).length) return { status: "invalid", errors, step: firstStepWithError(errors) };

  return { status: await deliver(cfg, "contact", input, submissionId) };
}
