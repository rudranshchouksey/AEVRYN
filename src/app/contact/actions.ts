"use server";

import { enquiryConfig } from "@/lib/enquiry-config";
import { firstStepWithError, sanitise, validateEnquiry, type Errors } from "@/lib/enquiry";

/**
 * Server function for FUTURE live enquiries. In preview mode the browser
 * never calls this (so nothing is sent); if it is called anyway, it refuses.
 * Everything is re-validated here — client validation is a convenience only.
 */
export type SubmitResult =
  | { status: "preview" }
  | { status: "sent" }
  | { status: "invalid"; errors: Errors; step: number }
  | { status: "failed" };

export async function submitEnquiry(raw: unknown): Promise<SubmitResult> {
  const cfg = enquiryConfig();
  if (!cfg.live) return { status: "preview" };

  const input = sanitise(raw);
  // Honeypot filled → treat as automated. Reported as a failure, never as a
  // fake success: a human who somehow filled it still keeps their enquiry.
  if (input.website.trim()) return { status: "failed" };

  const errors = validateEnquiry(input);
  if (Object.keys(errors).length) return { status: "invalid", errors, step: firstStepWithError(errors) };

  try {
    const { website: _hp, ...payload } = input;
    void _hp;
    const res = await fetch(cfg.webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ source: "aevryn.contact", receivedAt: new Date().toISOString(), ...payload }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    return res.ok ? { status: "sent" } : { status: "failed" };
  } catch {
    return { status: "failed" };
  }
}
