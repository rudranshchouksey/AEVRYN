import "server-only";
import { createHash, createHmac } from "node:crypto";
import { headers } from "next/headers";
import type { FormKind } from "@/content/approvals";
import type { LiveConfig } from "@/lib/enquiry-config";

/**
 * Delivers one validated submission to its webhook.
 *
 *  - Rate limit: 5 per visitor per 10 minutes across all forms, in shared
 *    storage. The address is stored only as a keyed hash, and expires.
 *  - Duplicates: the same submission is delivered once, even if retried.
 *  - Signature: the receiver can prove a request came from this site
 *    (docs/live-forms.md).
 *  - Fails closed: if storage is unreachable nothing is sent, and the visitor
 *    is told so.
 *  - Logs and alerts carry a reason and a reference, never personal data.
 */
const LIMIT = 5;
const WINDOW_SECONDS = 600;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Delivery = "sent" | "failed" | "limited";

async function redis(store: { url: string; token: string }, commands: (string | number)[][]): Promise<unknown[]> {
  const res = await fetch(new URL("pipeline", store.url.endsWith("/") ? store.url : `${store.url}/`), {
    method: "POST",
    headers: { authorization: `Bearer ${store.token}`, "content-type": "application/json" },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(3_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("store");
  const rows = (await res.json()) as { result?: unknown; error?: string }[];
  if (rows.length !== commands.length || rows.some((r) => r.error)) throw new Error("store");
  return rows.map((r) => r.result);
}

async function report(cfg: LiveConfig, form: FormKind, reason: string, reference: string) {
  const event = { event: "form.delivery_failed", form, reason, reference, at: new Date().toISOString() };
  console.error(JSON.stringify(event));
  if (!cfg.alertUrl) return;
  try {
    const text = `AEVRYN website: a ${form} form submission was not delivered (${reason}, ref ${reference}).`;
    const res = await fetch(cfg.alertUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text, ...event }),
      signal: AbortSignal.timeout(4_000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error("alert");
  } catch {
    console.error(JSON.stringify({ event: "form.alert_failed", form, reference }));
  }
}

export async function deliver(cfg: LiveConfig, form: FormKind, payload: Record<string, unknown>, submissionId: unknown): Promise<Delivery> {
  if (typeof submissionId !== "string" || !UUID.test(submissionId)) return "failed";
  // Same id + same content = the same submission. Editing after a failure makes a new one.
  const key = createHash("sha256").update(`${form}.${submissionId}.${JSON.stringify(payload)}`).digest("hex");
  const reference = key.slice(0, 10);
  const { store, secret } = cfg;
  const dedupe = `aevryn:sent:${key}`;

  if (store && secret) {
    try {
      const h = await headers();
      // Vercel sets these itself, so a visitor can't forge them there.
      const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
      const visitor = createHmac("sha256", secret).update(`ip.${ip}`).digest("hex").slice(0, 32);
      const bucket = `aevryn:rate:${visitor}`;
      const [previous] = await redis(store, [["GET", dedupe]]);
      if (previous === "sent") return "sent";
      const [count] = await redis(store, [
        ["INCR", bucket],
        ["EXPIRE", bucket, WINDOW_SECONDS, "NX"],
      ]);
      if (Number(count) > LIMIT) return "limited";
      const [claimed] = await redis(store, [["SET", dedupe, "pending", "NX", "EX", 30]]);
      if (claimed !== "OK") return "failed"; // the same submission is in flight right now
    } catch {
      await report(cfg, form, "rate-limit-store-unavailable", reference);
      return "failed";
    }
  }

  let reason = "";
  try {
    const body = JSON.stringify({ source: `aevryn.${form}`, receivedAt: new Date().toISOString(), ...payload });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const res = await fetch(cfg.webhookUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "idempotency-key": key,
        ...(secret ? { "x-aevryn-timestamp": timestamp, "x-aevryn-signature": `sha256=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}` } : {}),
      },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!res.ok) reason = `webhook-status-${res.status}`;
  } catch (e) {
    reason = e instanceof Error && e.name === "TimeoutError" ? "webhook-timeout" : "webhook-unreachable";
  }

  if (store) {
    try {
      await redis(store, [reason ? ["DEL", dedupe] : ["SET", dedupe, "sent", "EX", 86_400]]);
    } catch {
      // Delivery itself is already decided; the receiver still has the idempotency key.
      console.error(JSON.stringify({ event: "form.dedupe_store_failed", form, reference }));
    }
  }
  if (!reason) return "sent";
  await report(cfg, form, reason, reference);
  return "failed";
}
