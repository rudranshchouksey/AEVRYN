import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteJsonLd } from "@/components/seo/json-ld";
import { revealTimings } from "@/components/motion/reveal";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { Providers } from "@/components/providers/providers";
import { themeInitScript } from "@/components/providers/theme-provider";
import { brand } from "@/content/brand";
import { brandColors } from "@/lib/brand-colors";
import { dmSans, dmSansItalic, fraunces, frauncesItalic } from "@/lib/fonts";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s — ${brand.name}`,
  },
  description: brand.description,
  applicationName: brand.name,
  // Approved AEVRYN symbol. The SVG is the original file; the .ico and PNGs are
  // rendered from it by scripts/generate-icons.mjs. The .ico declares fixed
  // sizes so browsers that support SVG favicons prefer the SVG.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/brand/AEVRYN_symbol.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/brand/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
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
    <html lang="en" data-scroll-behavior="smooth" className={`${fraunces.variable} ${frauncesItalic.variable} ${dmSans.variable} ${dmSansItalic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <style>{revealTimings}</style>
        <noscript>
          <style>{noJsReveal}</style>
        </noscript>
      </head>
      <body>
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
      </body>
    </html>
  );
}
