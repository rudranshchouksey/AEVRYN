import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { TextLink } from "@/components/ui/text-link";
import { isApproved } from "@/content/approvals";
import { brand, taglineParts } from "@/content/brand";
import { divisions, footerNav, primaryNav } from "@/content/navigation";

/**
 * Site footer. Always an Ink surface. Pages end with <Invitation /> (the
 * closing statement + CTA) directly above it; the footer itself is the index.
 *
 * Contact email, location and social links are intentionally absent until
 * approved details are supplied (Stage 7 blocker).
 */
export function SiteFooter() {
  const studioLinks = [...primaryNav.filter((item) => item.href !== "/"), ...footerNav.filter((item) => isApproved(item.page))];
  const year = new Date().getFullYear();

  return (
    <footer className="surface-ink paper border-t border-line bg-canvas text-fg">
      <div className="container-site">
        {/* Index */}
        <div className="grid gap-12 pt-section-sm pb-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.4fr] lg:gap-16">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" aria-label={`${brand.name} — home`} className="-m-2 inline-block p-2">
              {/* Always Ink: the logo on its own approved background panel. */}
              <Logo variant="tile" className="h-24 sm:h-28" />
            </Link>
            <p className="mt-6 font-display text-display-sm italic">
              <span className="block">{taglineParts[0]}</span>
              <span className="block">{taglineParts[1]}</span>
            </p>
            <p className="mt-4 max-w-[36ch] text-small text-fg-muted">{brand.descriptor}</p>
          </div>

          <nav aria-labelledby="footer-studio">
            <h2 id="footer-studio" className="eyebrow text-fg-muted">
              Studio
            </h2>
            <ul className="mt-5 space-y-1">
              {studioLinks.map((item) => (
                <li key={item.href}>
                  <TextLink href={item.href} tone="inherit" className="py-1.5">
                    {item.label}
                  </TextLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-services">
            <h2 id="footer-services" className="eyebrow text-fg-muted">
              Services
            </h2>
            <ul className="mt-5 space-y-1">
              {divisions.map((d) => (
                <li key={d.slug}>
                  <TextLink href={d.href} tone="inherit" className="py-1.5">
                    {d.name}
                  </TextLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Base line */}
        <div className="flex flex-col gap-4 border-t border-line py-6 text-small text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {brand.name}. Serving clients in India and internationally.
          </p>
          <div className="flex items-center gap-6">
            <span aria-hidden="true" className="h-px w-10 bg-creative" />
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-fg">
              Privacy
            </Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-fg">
              Terms
            </Link>
            <a href="#top" className="inline-flex min-h-11 items-center hover:text-fg">
              Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
