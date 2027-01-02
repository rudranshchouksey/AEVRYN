import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { Providers } from "@/components/providers/providers";
import { SiteJsonLd } from "@/components/seo/json-ld";

/**
 * Everything around a public page: structured data, scroll reveals, theme and
 * motion providers, header and footer. Used by the (site) layout and by the
 * root 404 page, which renders outside that layout.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteJsonLd />
      <RevealObserver />
      <Providers>
        {/* #site-root is made inert while the full-screen menu (portalled to <body>) is open. */}
        <div id="site-root" className="flex min-h-dvh flex-col">
          <span id="top" />
          <a
            href="#main"
            className="sr-only-focusable fixed left-4 top-4 z-[200] rounded-pill bg-accent px-5 py-3 text-small font-medium text-accent-fg"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
        </div>
      </Providers>
    </>
  );
}
