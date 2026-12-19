import { formsCoveredByPrivacy, isApproved, type FormKind } from "@/content/approvals";

/**
 * Form delivery configuration — SERVER ONLY (reads the environment; never
 * import it from a client component).
 *
 * Every form is in preview mode until ALL of these hold:
 *   1. its own switch is "true"               e.g. ENQUIRY_ENABLED
 *   2. its destination is a valid https URL   e.g. ENQUIRY_WEBHOOK_URL
 *   3. the privacy notice is approved and covers this form (src/content/approvals.ts)
 *      and, for Careers and Partners, the page itself is approved
 *   4. requests can be signed                 FORMS_SIGNING_SECRET
 *   5. rate limiting has shared storage       UPSTASH_REDIS_REST_URL + _TOKEN
 *   6. failures alert a person                FORMS_ALERT_WEBHOOK_URL
 *
 * A webhook on localhost (plain http allowed) needs only 1 and 2, so the live
 * path can be tested on a developer's machine. It is refused on Vercel.
 */
const prefixes: Record<FormKind, string> = { contact: "ENQUIRY", careers: "CAREERS", partners: "PARTNERS" };

export type LiveConfig = { live: true; webhookUrl: string; secret?: string; alertUrl?: string; store?: { url: string; token: string } };
export type FormConfig = LiveConfig | { live: false };

const parse = (raw: string | undefined) => {
  try {
    return raw ? new URL(raw) : null;
  } catch {
    return null;
  }
};
const isLocal = (u: URL) => !process.env.VERCEL && (u.hostname === "localhost" || u.hostname === "127.0.0.1");
const secure = (raw: string | undefined) => {
  const u = parse(raw);
  return u?.protocol === "https:" ? u.toString() : undefined;
};

/** Names (never values) of whatever still blocks an enabled form. */
function inspect(kind: FormKind): { enabled: boolean; problems: string[]; config: FormConfig } {
  const prefix = prefixes[kind];
  if (process.env[`${prefix}_ENABLED`] !== "true") return { enabled: false, problems: [], config: { live: false } };

  const target = parse(process.env[`${prefix}_WEBHOOK_URL`]);
  if (target && isLocal(target) && /^https?:$/.test(target.protocol)) {
    return { enabled: true, problems: [], config: { live: true, webhookUrl: target.toString(), secret: process.env.FORMS_SIGNING_SECRET } };
  }

  const secret = process.env.FORMS_SIGNING_SECRET;
  const alertUrl = secure(process.env.FORMS_ALERT_WEBHOOK_URL);
  const storeUrl = secure(process.env.UPSTASH_REDIS_REST_URL);
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const problems = [
    target?.protocol !== "https:" && `${prefix}_WEBHOOK_URL must be an https URL`,
    !(isApproved("privacy") && formsCoveredByPrivacy.includes(kind)) && "the privacy notice is not approved for this form",
    kind !== "contact" && !isApproved(kind) && "the page itself is not approved",
    !(secret && secret.length >= 32) && "FORMS_SIGNING_SECRET must be at least 32 characters",
    !(storeUrl && token) && "UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are needed for rate limiting",
    !alertUrl && "FORMS_ALERT_WEBHOOK_URL must be an https URL",
  ].filter((p): p is string => Boolean(p));
  if (problems.length || !target || !storeUrl || !token) return { enabled: true, problems, config: { live: false } };
  return { enabled: true, problems, config: { live: true, webhookUrl: target.toString(), secret, alertUrl, store: { url: storeUrl, token } } };
}

export const formConfig = (kind: FormKind): FormConfig => inspect(kind).config;

/** For the startup check: forms that are switched on but can't go live, and why. */
export const formProblems = () =>
  (Object.keys(prefixes) as FormKind[]).flatMap((kind) => {
    const { problems } = inspect(kind);
    return problems.length ? [{ kind, problems }] : [];
  });
