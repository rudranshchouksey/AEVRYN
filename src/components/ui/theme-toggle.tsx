"use client";

import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/cn";

/**
 * Light/dark switch. The glyph is a half-filled disc that turns 180° —
 * a quiet editorial mark rather than a sun/moon cliché.
 * Until hydration the theme is unknown, so the label stays neutral.
 */
export function ThemeToggle({ showLabel = false, className }: { showLabel?: boolean; className?: string }) {
  const { resolved, ready, toggle } = useTheme();
  const isDark = ready && resolved === "dark";
  const action = !ready ? "Toggle colour theme" : isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={showLabel ? undefined : action}
      title={action}
      className={cn(
        "group/theme inline-flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-pill text-small font-medium",
        "transition-colors duration-[var(--animate-duration-base)] hover:text-link",
        showLabel && "px-1",
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 shrink-0">
        <circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M10 1.75a8.25 8.25 0 0 1 0 16.5z"
          fill="currentColor"
          className={cn(
            "origin-center transition-transform duration-[var(--animate-duration-slow)] ease-[var(--ease-editorial)]",
            isDark && "rotate-180",
          )}
        />
      </svg>
      {/* Visible label states the action, so it is unambiguous (not "is this the current theme?"). */}
      {showLabel && <span>{action}</span>}
    </button>
  );
}
