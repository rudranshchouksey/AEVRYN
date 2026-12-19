import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Providers } from "@/components/providers/providers";
import { themeInitScript } from "@/components/providers/theme-provider";
import { brand } from "@/content/brand";
import { brandColors } from "@/lib/brand-colors";
import { dmSans, fraunces } from "@/lib/fonts";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s — ${brand.name}`,
  },
  description: `${brand.name} is ${brand.descriptor.charAt(0).toLowerCase()}${brand.descriptor.slice(1)} Technology, design, brand, media and growth — for clients in ${brand.markets} markets.`,
  applicationName: brand.name,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brandColors.ivory },
    { media: "(prefers-color-scheme: dark)", color: brandColors.ink },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Without JavaScript, scroll reveals would stay hidden — force them visible. */
const noJsReveal = "[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior: route changes jump to the top instantly; CSS smooth scrolling still applies to in-page anchors.
    <html lang="en" data-scroll-behavior="smooth" className={`${fraunces.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <noscript>
          <style>{noJsReveal}</style>
        </noscript>
      </head>
      <body>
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
      </body>
    </html>
  );
}
