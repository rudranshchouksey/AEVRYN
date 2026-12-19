"use client";

import { useMotionValueEvent, useScroll } from "framer-motion";
import * as motion from "framer-motion/m";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { TextLink } from "@/components/ui/text-link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { brand } from "@/content/brand";
import { cn } from "@/lib/cn";
import { transition } from "@/lib/motion";
import { MenuOverlay } from "./menu-overlay";

const MENU_ID = "site-menu";

/**
 * Fixed header. Transparent at the top of a page; gains a canvas ground and
 * hairline once scrolled. Retreats while scrolling down, returns on any
 * upward scroll or keyboard focus — reading space without hijacking scroll.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Close the menu on any route change (incl. back/forward) — derived during
  // render, the React-recommended alternative to a setState-in-effect.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > prev && y > 160);
  });

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <motion.header
        onFocusCapture={() => setHidden(false)}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={transition.base}
        data-scrolled={scrolled || undefined}
        className={cn(
          "site-header fixed inset-x-0 top-0 z-50 border-b text-fg transition-[background-color,border-color,color] duration-[var(--animate-duration-base)]",
          scrolled ? "border-line bg-canvas" : "border-transparent bg-transparent",
        )}
      >
        <div className="container-site flex h-18 items-center justify-between lg:h-22">
          <Link href="/" aria-label={`${brand.name} — home`} className="-m-2 p-2">
            <Wordmark />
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
              onClick={() => setOpen(true)}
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
      </motion.header>

      <MenuOverlay open={open} onClose={close} id={MENU_ID} />
    </>
  );
}
