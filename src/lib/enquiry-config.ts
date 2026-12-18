/**
 * Enquiry delivery configuration — SERVER ONLY (read from environment at
 * request time; never imported by client components).
 *
 * Enquiries are live only when BOTH are set:
 *   ENQUIRY_ENABLED=true
 *   ENQUIRY_WEBHOOK_URL=https://…   (any service accepting a JSON POST)
 * Keep ENQUIRY_ENABLED unset until the privacy notice is finalised
 * (Stage 5 decision). Plain http is accepted only for localhost (testing).
 */
export function enquiryConfig(): { live: true; webhookUrl: string } | { live: false } {
  if (process.env.ENQUIRY_ENABLED !== "true") return { live: false };
  const raw = process.env.ENQUIRY_WEBHOOK_URL;
  if (!raw) return { live: false };
  try {
    const url = new URL(raw);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return { live: false };
    return { live: true, webhookUrl: url.toString() };
  } catch {
    return { live: false };
  }
}
