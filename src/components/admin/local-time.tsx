"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** A date and time in the reader's own time zone. Until the page is ready it shows UTC, and says so. */
export function LocalTime({ iso }: { iso: string }) {
  const local = useSyncExternalStore(never, () => true, () => false);
  const text = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: local ? undefined : "UTC" }).format(new Date(iso));
  return <time dateTime={iso}>{local ? text : `${text} UTC`}</time>;
}
