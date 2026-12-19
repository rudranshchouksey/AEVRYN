import { formProblems } from "@/lib/enquiry-config";

/** Startup check: says why an enabled form is still in preview. Setting names only, never values. */
export function register() {
  for (const { kind, problems } of formProblems()) {
    console.error(JSON.stringify({ event: "form.misconfigured", form: kind, mode: "preview", problems }));
  }
}
