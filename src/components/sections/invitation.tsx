import { Reveal, RevealLines } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { invitation as homeInvitation } from "@/content/home";
import { tornPolygon } from "@/lib/torn-edge";

/**
 * Closing invitation — reusable at the end of any page (moved out of the
 * footer so it never appears twice). A Lilac sheet with a torn top edge,
 * pinned with a strip of Persimmon tape: the collage language of the hero.
 * Defaults to the homepage copy; service pages pass their own and a
 * service-aware enquiry link.
 */
const sheet = tornPolygon({ seed: 19, edges: { top: true }, steps: 40, amp: 1.6 });
const tape = tornPolygon({ seed: 5, edges: { left: true, right: true }, steps: 8, amp: 6 });

type Props = {
  headline?: readonly string[];
  emphasis?: string;
  body?: string;
  cta?: string;
  href?: string;
  id?: string;
};

export function Invitation({
  headline = homeInvitation.headline,
  emphasis = homeInvitation.headlineEmphasis,
  body = homeInvitation.body,
  cta = homeInvitation.cta,
  href = homeInvitation.href,
  id = "invitation-title",
}: Props) {
  const last = headline.length - 1;
  return (
    <section aria-labelledby={id} className="relative">
      <div className="surface-lilac relative bg-canvas text-fg" style={{ clipPath: sheet }}>
        <div className="container-site pt-[calc(var(--spacing-section)+2rem)] pb-section">
          <RevealLines as="h2" id={id} className="max-w-[16ch] text-display-xl">
            {headline.map((line, i) =>
              i === last ? (
                <span key={i}>
                  {line} <span className="emphasis">{emphasis}</span>
                </span>
              ) : (
                <span key={i}>{line}</span>
              ),
            )}
          </RevealLines>
          <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <Reveal delay={0.2}>
              <p className="max-w-[36ch] text-lede">{body}</p>
            </Reveal>
            <Reveal delay={0.3}>
              <ButtonLink href={href} size="lg">
                {cta}
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute left-[8%] top-2 w-36 sm:left-[14%] sm:w-48">
        <div className="h-9 w-full rotate-[-8deg] bg-persimmon sm:h-10" style={{ clipPath: tape }} />
      </div>
    </section>
  );
}
