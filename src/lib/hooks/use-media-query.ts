"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Subscribe to a CSS media query. Returns `serverValue` during SSR/hydration. */
export function useMediaQuery(query: string, serverValue = false) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => serverValue);
}

const noop = () => () => {};
/** True only after hydration on the client. */
export function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}
