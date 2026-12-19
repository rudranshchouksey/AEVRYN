"use client";

import { AnimatePresence } from "framer-motion";
import * as motion from "framer-motion/m";
import { useRef, useState, type KeyboardEvent } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { brand, taglineParts } from "@/content/brand";
import { hero } from "@/content/home";
import { colourRoles, voiceExamples } from "@/content/services-pages/branding";
import { brandColors } from "@/lib/brand-colors";
import { cn } from "@/lib/cn";
import { duration, ease } from "@/lib/motion";

/*
 * "A brand system, opened up" — Branding's signature. AEVRYN's own system as
 * the honest worked example, in four tabs (WAI-ARIA tabs, horizontal; arrow
 * keys, Home/End). The wordmark shown is the agreed text placeholder.
 */

type Tab = { title: string; body: string };

const swatch: Record<string, string> = {
  ink: "bg-ink text-ivory",
  ivory: "bg-ivory text-ink border border-line",
  lilac: "bg-lilac text-ink",
  persimmon: "bg-persimmon text-ink",
  graphite: "bg-graphite text-ivory",
  violet: "bg-violet text-ivory",
};

function Colour() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {colourRoles.map((c) => (
        <li key={c.token} className={cn("flex aspect-[4/3] flex-col justify-end rounded-md p-4", swatch[c.token])}>
          <span className="font-display text-[1.375rem] leading-tight">{c.name}</span>
          <span className="mt-1 text-small">{brandColors[c.token as keyof typeof brandColors]}</span>
          <span className="eyebrow mt-2">{c.role}</span>
        </li>
      ))}
    </ul>
  );
}

function Type() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-md bg-surface p-7">
        <p className="eyebrow text-fg-muted">Display · Fraunces</p>
        <p className="mt-6 font-display text-[7rem] leading-none">
          Aa<span className="emphasis">g</span>
        </p>
        <p className="mt-6 text-small text-fg-muted">Headlines, statements and editorial moments — with an italic for emphasis.</p>
      </div>
      <div className="rounded-md bg-surface p-7">
        <p className="eyebrow text-fg-muted">Interface · DM Sans</p>
        <p className="mt-6 font-sans text-[7rem] leading-none font-medium tracking-tight">Aa</p>
        <p className="mt-6 text-small text-fg-muted">Body copy, navigation, buttons and forms — clear at every size.</p>
      </div>
    </div>
  );
}

function Voice() {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {voiceExamples.map((v) => (
        <li key={v.principle} className="flex flex-col rounded-md bg-surface p-6">
          <p className="font-display text-display-sm">{v.principle}</p>
          <p className="mt-6 eyebrow text-fg-muted">We say</p>
          <p className="mt-1">“{v.say}”</p>
          <p className="mt-4 eyebrow text-fg-muted">We avoid</p>
          <p className="mt-1 text-fg-muted line-through decoration-creative decoration-2">“{v.avoid}”</p>
        </li>
      ))}
    </ul>
  );
}

function Application() {
  const [made, seen] = taglineParts;
  return (
    <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
      <div className="surface-lilac flex aspect-[16/10] flex-col justify-between rounded-md bg-canvas p-7 text-fg">
        <Wordmark size="sm" />
        <p className="font-display text-display-md">
          {made} <span className="emphasis">{seen}</span>
        </p>
      </div>
      <div className="surface-ink flex aspect-[16/10] flex-col justify-between rounded-md bg-canvas p-7 text-fg md:aspect-auto">
        <p className="eyebrow text-fg-muted">{brand.name} · Ink</p>
        <p className="font-display text-display-sm">
          {hero.headline.lead} {hero.headline.tail} <span className="emphasis">{hero.headline.emphasis}</span>
        </p>
        <span aria-hidden="true" className="h-px w-12 bg-creative" />
      </div>
      <p className="text-small text-fg-muted md:col-span-2">The wordmark shown is a temporary placeholder until the approved logo artwork is applied.</p>
    </div>
  );
}

const panels = [Colour, Type, Voice, Application];

export function BrandSystemTabs({ tabs }: { tabs: readonly Tab[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const Panel = panels[active] ?? Colour;

  const onKeyDown = (e: KeyboardEvent) => {
    const last = tabs.length - 1;
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + tabs.length) % tabs.length;
    setActive(i);
    refs.current[i]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Parts of a brand system" className="flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
        {tabs.map((t, i) => (
          <button
            key={t.title}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`bs-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls="bs-panel"
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={onKeyDown}
            className={cn(
              "relative min-h-12 shrink-0 px-4 font-display text-[1.375rem] transition-colors sm:px-6 sm:text-[1.625rem]",
              active === i ? "text-fg" : "text-fg-muted hover:text-fg",
            )}
          >
            {t.title}
            <span aria-hidden="true" className={cn("absolute inset-x-3 -bottom-px h-[2px] bg-creative transition-transform duration-[var(--animate-duration-base)] origin-left", active === i ? "scale-x-100" : "scale-x-0")} />
          </button>
        ))}
      </div>
      <div id="bs-panel" role="tabpanel" aria-labelledby={`bs-tab-${active}`} className="pt-8">
        <p className="mb-6 max-w-[56ch] text-fg-muted">{tabs[active]?.body}</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.cinematic } }}
            exit={{ opacity: 0, transition: { duration: duration.fast } }}
          >
            <Panel />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
