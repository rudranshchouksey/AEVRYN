"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "aevryn-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/* ── External store: localStorage preference + system media query ──── */

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function readStored(): ThemePreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

// Fallback for when storage is unavailable: the choice lasts this page view.
let memoryPreference: ThemePreference | null = null;
const getPreference = (): ThemePreference => memoryPreference ?? readStored();
const getSystemDark = () => window.matchMedia(DARK_QUERY).matches;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const mq = window.matchMedia(DARK_QUERY);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      memoryPreference = null;
      applyAttribute(readStored());
      emit();
    }
  };
  mq.addEventListener("change", emit);
  window.addEventListener("storage", onStorage); // sync across tabs
  return () => {
    listeners.delete(listener);
    mq.removeEventListener("change", emit);
    window.removeEventListener("storage", onStorage);
  };
}

function applyAttribute(p: ThemePreference) {
  const root = document.documentElement;
  if (p === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", p);
}

/**
 * Inline, render-blocking script that applies a stored preference before first
 * paint, preventing a light→dark flash. With no stored choice, no attribute is
 * set and the CSS prefers-color-scheme rule decides.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

/* ── Context ─────────────────────────────────────────────────────── */

type ThemeContextValue = {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  /** False during SSR and hydration — render theme-dependent labels only when true. */
  ready: boolean;
  setPreference: (p: ThemePreference) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const noopSubscribe = () => () => {};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const preference = useSyncExternalStore(subscribe, getPreference, () => "system" as const);
  const systemDark = useSyncExternalStore(subscribe, getSystemDark, () => false);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const resolved: ResolvedTheme = preference === "system" ? (systemDark ? "dark" : "light") : preference;

  const setPreference = useCallback((p: ThemePreference) => {
    try {
      if (p === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, p);
      memoryPreference = null;
    } catch {
      memoryPreference = p;
    }
    applyAttribute(p);
    emit();
  }, []);

  const toggle = useCallback(() => {
    setPreference(resolved === "dark" ? "light" : "dark");
  }, [resolved, setPreference]);

  const value = useMemo(
    () => ({ preference, resolved, ready, setPreference, toggle }),
    [preference, resolved, ready, setPreference, toggle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
