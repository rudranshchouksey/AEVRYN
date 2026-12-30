"use client";

import { AnimatePresence, useIsPresent, useReducedMotion, type Variants } from "framer-motion";
import * as motion from "framer-motion/m";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRight, PlusMinus } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { TextLink } from "@/components/ui/text-link";
import { brand, taglineParts } from "@/content/brand";
import { divisions, pad, primaryNav, SERVICES_HREF } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { useFocusTrap } from "@/lib/hooks/use-focus-trap";
import { useIsClient, useMediaQuery } from "@/lib/hooks/use-media-query";
import { useScrollLock } from "@/lib/hooks/use-scroll-lock";
import { duration, ease, maskUp, stagger, transition } from "@/lib/motion";

/*
 * Full-screen navigation.
 *
 * Structure adapted from 21st.dev "Immersive Full Screen Navigation"
 * (hyperiux, #27229): clip-path curtain, staggered link reveal, character
 * roll hover, focus trap. Ported from GSAP to Framer Motion and rebuilt for
 * AEVRYN — see docs/21st-components.md for the full list of changes.
 *
 * Choreography: a Persimmon curtain leads, the Ink panel follows it up, then
 * the index rises line by line. Closing reverses, faster. Reduced motion
 * replaces every movement with a short cross-fade.
 */

const SITE_ROOT_ID = "site-root";

/* ── Variants ─────────────────────────────────────────────────────── */

const curtain: Variants = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  visible: (layer: number) => ({
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { ...transition.curtain, delay: layer * 0.12 },
  }),
  exit: (layer: number) => ({
    clipPath: "inset(0% 0% 100% 0%)",
    transition: { duration: 0.6, ease: ease.editorial, delay: (1 - layer) * 0.1 },
  }),
};

const curtainReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: duration.fast } },
  exit: { opacity: 0, transition: { duration: duration.fast } },
};

const content: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: stagger.lines, delayChildren: 0.42 } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: ease.exit } },
};

const softRise: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: transition.reveal },
};

const panelSwap: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.cinematic } },
  exit: { opacity: 0, y: -8, transition: { duration: duration.fast, ease: ease.exit } },
};

/* ── Character roll hover (CSS) ───────────────────────────────────── */

function RollLabel({ label, reduce }: { label: string; reduce: boolean }) {
  if (reduce) return <>{label}</>;
  return (
    <>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="relative inline-block overflow-hidden pb-[0.06em] align-bottom leading-[1.08]">
        {[...label].map((char, i) => (
          <span
            key={i}
            className="menu-roll-char relative inline-block whitespace-pre"
            style={{ transitionDelay: `${i * 0.014}s` }}
          >
            {char}
          </span>
        ))}
      </span>
    </>
  );
}

/* ── Panel ────────────────────────────────────────────────────────── */

function MenuPanel({ onClose, id }: { onClose: () => void; id: string }) {
  const pathname = usePathname();
  const reduce = useReducedMotion() ?? false;
  const isPresent = useIsPresent();
  const isDesktop = useMediaQuery("(min-width: 64rem)");
  const [servicesOpen, setServicesOpen] = useState(() => pathname.startsWith(SERVICES_HREF));
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const divisionsId = `${id}-divisions`;

  // Declared BEFORE the focus trap so its cleanup (removing inert) runs first
  // and focus can be restored to the Menu button.
  // Everything behind the dialog is inert: unreachable by Tab, hidden from assistive tech.
  useEffect(() => {
    const root = document.getElementById(SITE_ROOT_ID);
    if (!isPresent || !root) return;
    root.setAttribute("inert", "");
    return () => root.removeAttribute("inert");
  }, [isPresent]);

  // Trap focus while visible; release (and restore focus) the moment closing starts.
  useFocusTrap({ active: isPresent, containerRef: dialogRef, initialFocusRef: closeRef, onEscape: onClose });
  useScrollLock(true);

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const layerVariants = reduce ? curtainReduced : curtain;
  const [made, seen] = taglineParts;

  const divisionList = (variant: "panel" | "accordion") => (
    <ul id={divisionsId} className={cn(variant === "panel" ? "mt-8 border-t border-line" : "pb-4 pl-12")}>
      {divisions.map((d) => (
        <li key={d.slug} className={variant === "panel" ? "border-b border-line" : undefined}>
          <Link
            href={d.href}
            onClick={onClose}
            aria-current={pathname === d.href ? "page" : undefined}
            className={cn(
              "group/div flex min-h-11 items-baseline gap-4 transition-colors duration-[var(--animate-duration-base)] hover:text-link focus-visible:text-link",
              variant === "panel" ? "py-3.5 font-display text-[1.375rem] leading-tight xl:text-[1.5rem]" : "py-2 text-lede",
            )}
          >
            <span className="eyebrow w-7 shrink-0 tabular-nums text-fg-muted">{pad(d.index)}</span>
            <span className="flex-1">{d.name}</span>
            {variant === "panel" && (
              <ArrowRight className="-translate-x-2 self-center opacity-0 transition-[opacity,transform] duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)] group-hover/div:translate-x-0 group-hover/div:opacity-100 group-focus-visible/div:translate-x-0 group-focus-visible/div:opacity-100" />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <motion.div
      ref={dialogRef}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="fixed inset-0 z-[100] outline-none"
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <h2 id={titleId} className="sr-only">Site menu</h2>

      {/* Layer 0: Persimmon leading curtain (decorative). */}
      <motion.div aria-hidden="true" custom={0} variants={layerVariants} className="absolute inset-0 bg-persimmon" />

      {/* Layer 1: Ink panel carrying the content. Always Ink, in both themes. */}
      <motion.div
        custom={1}
        variants={layerVariants}
        className="surface-ink paper absolute inset-0 overflow-y-auto overscroll-contain bg-canvas text-fg"
      >
        <motion.div variants={content} className="flex min-h-full flex-col">
          {/* Top bar mirrors the site header so the wordmark and control don't jump. */}
          <div className="container-site flex h-18 shrink-0 items-center justify-between lg:h-22">
            <Link href="/" onClick={onClose} aria-label={`${brand.name} — home`} className="-m-2 p-2">
              {/* Always Ink: the symbol, matching the dark-theme header. */}
              <Logo variant="symbol" eager className="h-8 lg:h-9" />
            </Link>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="group/close -mr-2 inline-flex min-h-11 items-center gap-3 rounded-pill px-2 text-small font-medium"
            >
              <span aria-hidden="true">Close</span>
              <span aria-hidden="true" className="relative size-5">
                <span className="absolute left-0 top-1/2 h-px w-5 rotate-45 bg-current transition-transform duration-[var(--animate-duration-base)] group-hover/close:rotate-[135deg]" />
                <span className="absolute left-0 top-1/2 h-px w-5 -rotate-45 bg-current transition-transform duration-[var(--animate-duration-base)] group-hover/close:rotate-45" />
              </span>
            </button>
          </div>

          <div className="container-site grid flex-1 content-center gap-10 py-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:py-4">
            {/* Primary index */}
            <nav aria-label="Primary">
              <ol className="menu-list">
                {primaryNav.map((item, i) => {
                  const current = isCurrent(item.href);
                  const isServices = item.href === SERVICES_HREF;
                  return (
                    <li key={item.href} className="menu-item">
                      <div className="flex items-center gap-3 sm:gap-5">
                        <motion.span variants={softRise} aria-hidden="true" className="eyebrow flex w-9 shrink-0 items-center gap-2 tabular-nums text-fg-muted sm:w-10">
                          {pad(i + 1)}
                        </motion.span>
                        <span className="block overflow-hidden pb-[0.04em]">
                          <motion.span variants={maskUp} className="block">
                            <Link
                              href={item.href}
                              onClick={onClose}
                              aria-current={current ? "page" : undefined}
                              className={cn(
                                "menu-roll inline-flex items-center gap-4 font-display text-[clamp(2.25rem,1.4rem+3.6vw,4.75rem)] leading-[1.04] tracking-[-0.025em] transition-colors duration-[var(--animate-duration-base)] hover:text-link focus-visible:text-link",
                                current && "italic",
                              )}
                            >
                              <RollLabel label={item.label} reduce={reduce} />
                              {current && <span aria-hidden="true" className="size-2 shrink-0 self-center rounded-full bg-creative sm:size-2.5" />}
                            </Link>
                          </motion.span>
                        </span>
                        {isServices && (
                          <motion.button
                            variants={softRise}
                            type="button"
                            onClick={() => setServicesOpen((v) => !v)}
                            aria-expanded={servicesOpen}
                            aria-controls={servicesOpen ? divisionsId : undefined}
                            aria-label={servicesOpen ? "Hide the eight service divisions" : "Show the eight service divisions"}
                            className={cn(
                              "ml-1 inline-flex size-11 shrink-0 items-center justify-center rounded-full border text-[1.125rem] transition-colors duration-[var(--animate-duration-base)] sm:size-12",
                              servicesOpen ? "border-lilac bg-lilac text-ink" : "border-line-strong hover:border-fg",
                            )}
                          >
                            <PlusMinus open={servicesOpen} />
                          </motion.button>
                        )}
                      </div>

                      {/* Mobile / tablet: divisions expand inline beneath Services. */}
                      {isServices && !isDesktop && (
                        <AnimatePresence initial={false}>
                          {servicesOpen && (
                            <motion.div
                              key="accordion"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1, transition: { duration: duration.base, ease: ease.cinematic } }}
                              exit={{ height: 0, opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
                              className="overflow-hidden"
                            >
                              {divisionList("accordion")}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>

            {/* Desktop context panel: statement by default, divisions when Services is expanded. */}
            {isDesktop && (
              <motion.div variants={softRise} className="relative min-h-[28rem] self-stretch border-l border-line pl-12 xl:pl-16">
                <AnimatePresence mode="wait" initial={false}>
                  {servicesOpen ? (
                    <motion.div key="divisions" variants={panelSwap} initial="hidden" animate="visible" exit="exit" className="flex h-full flex-col justify-center">
                      <p className="eyebrow text-fg-muted">Services · Eight divisions</p>
                      {divisionList("panel")}
                      <TextLink href={SERVICES_HREF} onClick={onClose} className="mt-8 self-start text-small" icon>
                        All services
                      </TextLink>
                    </motion.div>
                  ) : (
                    <motion.div key="statement" variants={panelSwap} initial="hidden" animate="visible" exit="exit" className="flex h-full flex-col justify-center">
                      <p className="eyebrow text-fg-muted">{brand.name}</p>
                      <p className="mt-6 max-w-[22ch] font-display text-display-sm">
                        {made} <span className="emphasis">{seen}</span>
                      </p>
                      <p className="mt-6 max-w-[34ch] text-fg-muted">{brand.descriptor} Eight divisions, from technology and product to brand, media and growth.</p>
                      <span aria-hidden="true" className="mt-10 block h-px w-16 bg-creative" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </div>

          {/* Footer bar — on phones it sticks to the bottom so the primary action stays in the thumb zone. */}
          <motion.div
            variants={softRise}
            className="container-site sticky bottom-0 flex shrink-0 flex-col gap-4 border-t border-line bg-canvas pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:static sm:flex-row sm:items-center sm:justify-between sm:bg-transparent"
          >
            <div className="flex items-center justify-between gap-6 sm:justify-start">
              <p className="text-small text-fg-muted">India · International</p>
              <ThemeToggle showLabel className="text-fg-muted hover:text-fg" />
            </div>
            <ButtonLink href="/contact" onClick={onClose} className="w-full sm:w-auto">
              Start a project
            </ButtonLink>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ── Public component ─────────────────────────────────────────────── */

export function MenuOverlay({ open, onClose, id }: { open: boolean; onClose: () => void; id: string }) {
  const isClient = useIsClient();
  if (!isClient) return null;
  // Portalled to <body> so the rest of the site (#site-root) can be made inert.
  return createPortal(<AnimatePresence>{open && <MenuPanel key="menu" onClose={onClose} id={id} />}</AnimatePresence>, document.body);
}
