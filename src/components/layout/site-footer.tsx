import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { Reveal, RevealLines } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { brand, taglineParts } from "@/content/brand";
import { divisions, primaryNav } from "@/content/navigation";

/**
 * Site footer. Always an Ink surface — the cinematic close to every page.
 * In dark theme a hairline separates it from the Ink canvas above.
 *
 * Contact email, location and social links are intentionally absent until
 * approved details are supplied (Stage 7 blocker).
 */
export function SiteFooter() {
  const studioLinks = primaryNav.filter((item) => item.href !== "/");
  const year = new Date().getFullYear();

  return (
    <footer className="surface-ink paper border-t border-line bg-canvas text-fg">
      <div className="container-site">
        {/* Closing statement */}
        <div className="grid gap-10 py-section-sm lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <RevealLines as="p" className="font-display text-display-lg max-w-[16ch]">
            <>Have an idea that</>
            <>
              deserves to be <span className="emphasis">seen?</span>
            </>
          </RevealLines>
          <Reveal delay={0.2}>
            <ButtonLink href="/contact" size="lg">
              Start a conversation
            </ButtonLink>
          </Reveal>
        </div>

        {/* Index */}
        <div className="grid gap-12 border-t border-line py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.4fr] lg:gap-16">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" aria-label={`${brand.name} — home`} className="-m-2 inline-block p-2">
              <Wordmark size="lg" />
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
            <a href="#top" className="inline-flex min-h-11 items-center hover:text-fg">
              Back to top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
