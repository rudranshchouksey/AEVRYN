"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const onHashChange = (changed: () => void) => {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
};

/** The token after the link's `#`, which only the browser can see. Null until the page is ready. */
export const useLinkToken = () => useSyncExternalStore(onHashChange, () => window.location.hash.slice(1), () => null);

/** Asks the server whether the link works. Null while waiting. `check` must be a server action. */
export function useLinkCheck<Found extends { ok: true }>(token: string, check: (form: FormData) => Promise<Found | { ok: false; message: string }>) {
  const [result, setResult] = useState<Found | { ok: false; message: string } | null>(null);
  useEffect(() => {
    let current = true;
    const form = new FormData();
    form.set("token", token);
    check(form).then(
      (found) => current && setResult(found),
      () => current && setResult({ ok: false, message: "Studio OS can't be reached. Check your connection, then reload the page." }),
    );
    return () => {
      current = false;
    };
  }, [token, check]);
  return result;
}
