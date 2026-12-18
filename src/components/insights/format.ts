/** Formats an ISO date (YYYY-MM-DD) as "19 December 2026", in UTC so server and client agree. */
export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}
