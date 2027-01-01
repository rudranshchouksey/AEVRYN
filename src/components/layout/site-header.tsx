"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ThemedLogo } from "@/components/brand/logo";
import { TextLink } from "@/components/ui/text-link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { brand } from "@/content/brand";
import { cn } from "@/lib/cn";

/** The full-screen menu is a separate download, fetched when the browser is idle. */
const loadMenu = () => import("./menu-overlay").then((m) => m.MenuOverlay);
const MenuOverlay = dynamic(loadMenu, { ssr: false });

const MENU_ID = "site-menu";

/**
 * Fixed header. Transparent at the top of a page; gains a canvas ground and
 * hairline once scrolled. Retreats while scrolling down, returns on any
 * upward scroll or keyboard focus — reading space without hijacking scroll.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  /** Stays true after the first opening, so the closing animation can play. */
  const [opened, setOpened] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Close the menu on any route change (incl. back/forward) — derived during
  // render, the React-recommended alternative to a setState-in-effect.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    let prev = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      if (y === prev) return;
      setScrolled(y > 24);
      setHidden(y > prev && y > 160);
      prev = y;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    // A reload or Back can restore a scrolled position before this runs.
    const first = requestAnimationFrame(() => setScrolled(window.scrollY > 24));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(first);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    // Safari has no requestIdleCallback.
    const timer = setTimeout(() => ("requestIdleCallback" in window ? requestIdleCallback(() => void loadMenu()) : void loadMenu()), 2000);
    return () => clearTimeout(timer);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        data-retreated={hidden || undefined}
        data-scrolled={scrolled || undefined}
        className={cn(
          "site-header fixed inset-x-0 top-0 z-50 border-b text-fg",
          scrolled ? "border-line bg-canvas" : "border-transparent bg-transparent",
        )}
      >
        <div className="container-site flex h-18 items-center justify-between lg:h-22">
          <Link href="/" aria-label={`${brand.name} — home`} className="-m-2 p-2">
            {/* -ml-1 offsets the clear space built into the file, so the symbol sits on the page margin. */}
            <ThemedLogo horizontalClassName="-ml-1 h-10 lg:h-12" symbolClassName="h-8 lg:h-9" />
          </Link>

          <div className="flex items-center gap-1 sm:gap-4 lg:gap-8">
            {/* Visibility lives on wrappers: these components set their own display,
                which would override a "hidden" class passed in. */}
            <span className="hidden md:block">
              <TextLink href="/contact" tone="inherit" className="text-small font-medium">
                Start a project
              </TextLink>
            </span>
            <span className="hidden sm:block">
              <ThemeToggle />
            </span>
            <button
              type="button"
              onPointerEnter={() => void loadMenu()}
              onFocus={() => void loadMenu()}
              onClick={() => {
                setOpened(true);
                setOpen(true);
              }}
              aria-expanded={open}
              aria-controls={open ? MENU_ID : undefined}
              aria-haspopup="dialog"
              className="group/menu -mr-2 inline-flex min-h-11 items-center gap-3 rounded-pill px-2 text-small font-medium"
            >
              <span>Menu</span>
              <span aria-hidden="true" className="flex w-6 flex-col items-end gap-[5px]">
                <span className="h-px w-6 bg-current" />
                <span className="h-px w-4 bg-current transition-[width] duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)] group-hover/menu:w-6" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {opened && <MenuOverlay open={open} onClose={close} id={MENU_ID} />}
    </>
  );
}
