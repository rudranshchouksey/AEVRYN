"use client";

import { useId, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { pad } from "@/content/navigation";
import { services } from "@/content/services";
import { cn } from "@/lib/cn";

/*
 * Engagement builder — choose divisions; a live summary explains how the
 * engagement would be organised (one division alone, or several
 * coordinated). No prices, no durations. Carries the choice to /contact.
 */
type Copy = { none: string; single: string; multiple: string; cta: string };

export function EngagementBuilder({ copy }: { copy: Copy }) {
  const [picked, setPicked] = useState<string[]>([]);
  const legend = useId();
  const toggle = (slug: string) => setPicked((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : [...p, slug]));
  const chosen = services.filter((s) => picked.includes(s.slug));
  const message = chosen.length === 0 ? copy.none : chosen.length === 1 ? copy.single : copy.multiple;
  const href = chosen.length ? `/contact?service=${chosen.map((s) => s.slug).join(",")}` : "/contact";

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
      <fieldset className="lg:col-span-7" aria-describedby={`${legend}-hint`}>
        <legend id={legend} className="eyebrow text-fg-muted">
          Divisions
        </legend>
        <p id={`${legend}-hint`} className="sr-only">
          Choose any number. The summary updates as you choose.
        </p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {services.map((s) => {
            const on = picked.includes(s.slug);
            return (
              <li key={s.slug}>
                <label
                  className={cn(
                    "flex min-h-14 cursor-pointer items-center gap-4 rounded-md border px-4 py-3 transition-colors duration-[var(--animate-duration-base)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                    on ? "border-fg bg-fg text-canvas" : "border-line-strong hover:border-fg",
                  )}
                >
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(s.slug)} />
                  <span aria-hidden="true" className={cn("flex size-5 shrink-0 items-center justify-center rounded-sm border", on ? "border-canvas bg-canvas text-fg" : "border-line-strong")}>
                    {on && (
                      <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2 6.5 5 9l5-6" />
                      </svg>
                    )}
                  </span>
                  <span className="eyebrow tabular-nums opacity-70">{pad(s.index)}</span>
                  <span className="font-medium">{s.name}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <div className="lg:col-span-4 lg:col-start-9">
        <div className="sticky top-28 rounded-md border border-line bg-canvas p-7">
          <p className="eyebrow text-fg-muted">Your engagement</p>
          <div aria-live="polite">
            <p className="mt-4 font-display text-display-sm">
              {chosen.length === 0 ? "Nothing chosen yet" : chosen.length === 1 ? "One division" : `${chosen.length} divisions, one team`}
            </p>
            <p className="mt-3 text-fg-muted">{message}</p>
            {chosen.length > 0 && (
              <ul className="mt-5 space-y-1 text-small">
                {chosen.map((s) => (
                  <li key={s.slug}>— {s.name}</li>
                ))}
              </ul>
            )}
          </div>
          <ButtonLink href={href} className="mt-8 w-full">
            {copy.cta}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
