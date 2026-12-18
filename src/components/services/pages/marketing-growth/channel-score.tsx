"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/*
 * "The channel score" — Marketing's signature. Channels × journey stages as
 * a real data table (screen readers read it as a grid). Choosing a channel
 * (toggle buttons, aria-pressed) lights its stages in Persimmon and explains
 * its role; the others recede. No numbers — roles, not results.
 */

const stages = ["Awareness", "Consideration", "Conversion", "Loyalty"] as const;
type Channel = { title: string; body: string; meta?: string };

export function ChannelScore({ channels }: { channels: readonly Channel[] }) {
  const [active, setActive] = useState<number | null>(null);
  const has = (c: Channel, s: string) => (c.meta ?? "").split(",").includes(s.toLowerCase());
  const current = active === null ? null : channels[active];

  return (
    // On phones the table scrolls inside its own focusable region. The
    // enclosing Chapter clips horizontal overflow (see chapter.tsx) so the
    // table's 34rem minimum can't widen the mobile layout viewport.
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-6">
      <div role="region" aria-label="Channel score — scroll horizontally" tabIndex={0} className="min-w-0 overflow-x-auto lg:col-span-8">
        <table className="w-full min-w-[44rem] border-collapse text-left">
          <caption className="sr-only">Where each marketing channel usually plays a part in the customer journey</caption>
          <thead>
            <tr>
              <th scope="col" className="eyebrow w-[34%] pb-4 font-normal text-fg-muted">
                Channel
              </th>
              {stages.map((s) => (
                <th key={s} scope="col" className="eyebrow px-2 pb-4 text-center font-normal tracking-[0.14em] text-fg-muted">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {channels.map((c, i) => {
              const on = active === i;
              const dim = active !== null && !on;
              return (
                <tr key={c.title} className={cn("border-t border-line transition-opacity duration-[var(--animate-duration-base)]", dim && "opacity-45")}>
                  <th scope="row" className="py-1 font-normal">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActive(on ? null : i)}
                      className={cn("flex min-h-14 w-full items-center gap-3 text-left font-display text-[1.375rem] transition-colors", on ? "text-fg" : "text-fg hover:text-link")}
                    >
                      <span aria-hidden="true" className={cn("size-2.5 rounded-full border transition-colors", on ? "border-creative bg-creative" : "border-line-strong")} />
                      {c.title}
                    </button>
                  </th>
                  {stages.map((s) => {
                    const yes = has(c, s);
                    return (
                      <td key={s} className="text-center">
                        <span className="sr-only">{yes ? "Plays a part" : "Minor role"}</span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mx-auto block h-2 rounded-pill transition-[width,background-color] duration-[var(--animate-duration-slow)] ease-[var(--ease-cinematic)]",
                            yes ? (on ? "w-[70%] bg-creative" : "w-[44%] bg-fg") : "w-2 bg-line-strong",
                          )}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Touch screens only see the first stage at once — say so. (Screen
          readers already hear "scroll horizontally" from the region label.) */}
      <p aria-hidden="true" className="-mt-6 flex items-center gap-2 text-small text-fg-muted lg:hidden">
        Swipe sideways to see every stage <span className="text-creative">→</span>
      </p>
      <div className="lg:col-span-3 lg:col-start-10" aria-live="polite">
        <p className="eyebrow text-fg-muted">{current ? current.title : "Choose a channel"}</p>
        <p className="mt-4 font-display text-display-sm">{current ? current.body : "Each channel has a job. Together they cover the whole journey — and analytics listens to all of it."}</p>
      </div>
    </div>
  );
}
