import type { Metadata } from "next";
import { Reveal, RevealLines, RevealWords, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Logo } from "@/components/brand/logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { brand, taglineParts } from "@/content/brand";
import { divisions, pad } from "@/content/navigation";

/**
 * Internal design-system reference. Not linked from the site, not indexed.
 * Used to verify tokens visually and during brand audits.
 */
export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const primitives = [
  { name: "Ink", token: "ink", role: "Primary text · dark canvas", cls: "bg-ink", share: "40%" },
  { name: "Warm Ivory", token: "ivory", role: "Light canvas · surfaces", cls: "bg-ivory", share: "30%" },
  { name: "Dusty Lilac", token: "lilac", role: "Storytelling accent", cls: "bg-lilac", share: "15%" },
  { name: "Persimmon", token: "persimmon", role: "Selective emphasis", cls: "bg-persimmon", share: "10%" },
  { name: "Graphite", token: "graphite", role: "Supporting text · UI", cls: "bg-graphite", share: "—" },
  { name: "Electric Violet", token: "violet", role: "Interactive accent", cls: "bg-violet", share: "5%" },
] as const;

const scale = [
  ["display-2xl", "text-display-2xl"],
  ["display-xl", "text-display-xl"],
  ["display-lg", "text-display-lg"],
  ["display-md", "text-display-md"],
  ["display-sm", "text-display-sm"],
] as const;

function ThemeSpecimen({ surface, label }: { surface: "surface-ivory" | "surface-ink"; label: string }) {
  const [made, seen] = taglineParts;
  return (
    <div className={`${surface} paper bg-canvas text-fg rounded-md border border-line p-6 sm:p-10`}>
      <p className="eyebrow text-fg-muted">{label}</p>
      <h3 className="mt-6 text-display-md">
        {made} <span className="emphasis">{seen}</span>
      </h3>
      <p className="mt-4 max-w-prose text-fg-muted">
        Supporting copy sits in the muted role. <a className="text-link underline underline-offset-4" href="#colour">Inline links</a> use the link role.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button>Primary action</Button>
        <Button variant="secondary">Secondary</Button>
      </div>
      <div className="mt-8 flex gap-2" aria-hidden>
        <span className="h-2 w-16 rounded-pill bg-highlight" />
        <span className="h-2 w-8 rounded-pill bg-creative" />
      </div>
    </div>
  );
}

export default function SystemPage() {
  return (
    <div className="container-site pt-32 pb-section-sm lg:pt-40">
      <p className="eyebrow text-fg-muted">{brand.name} · Internal reference</p>
      <h1 className="mt-4 text-display-lg">Design system</h1>

      <section aria-labelledby="colour" className="mt-section-sm">
        <h2 id="colour" className="text-display-sm">Approved colours</h2>
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {primitives.map((c) => (
            <li key={c.token}>
              <div className={`${c.cls} aspect-square rounded-md border border-line`} />
              <p className="mt-3 font-medium">{c.name}</p>
              <p className="text-small text-fg-muted">--color-{c.token} · {c.share}</p>
              <p className="text-small text-fg-muted">{c.role}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex h-6 overflow-hidden rounded-pill border border-line" aria-label="Palette balance: 40% Ink, 30% Ivory, 15% Lilac, 10% Persimmon, 5% Violet">
          <span className="bg-ink" style={{ width: "40%" }} />
          <span className="bg-ivory" style={{ width: "30%" }} />
          <span className="bg-lilac" style={{ width: "15%" }} />
          <span className="bg-persimmon" style={{ width: "10%" }} />
          <span className="bg-violet" style={{ width: "5%" }} />
        </div>
      </section>

      <section aria-labelledby="themes" className="mt-section-sm">
        <h2 id="themes" className="text-display-sm">Theme treatments</h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <ThemeSpecimen surface="surface-ivory" label="Light · Ivory surface" />
          <ThemeSpecimen surface="surface-ink" label="Dark · Ink surface" />
        </div>
      </section>


      <section aria-labelledby="components" className="mt-section-sm">
        <h2 id="components" className="text-display-sm">Global components</h2>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-md border border-line p-6 sm:p-10">
            <p className="eyebrow text-fg-muted">Logo — approved artwork (full · horizontal · stacked · symbol · background panel)</p>
            <div className="mt-6 flex flex-wrap items-center gap-8">
              <Logo variant="full" className="h-20" />
              <Logo variant="horizontal" className="h-12" />
              <Logo variant="stacked" className="h-16" />
              <Logo variant="symbol" className="h-12" />
              <Logo variant="tile" className="h-24" />
            </div>
            <p className="mt-6 text-small text-fg-muted">The full, horizontal and stacked logos are for light surfaces only. On Ink use the symbol or the background panel. Never recolour, crop or stretch.</p>
          </div>
          <div className="rounded-md border border-line p-6 sm:p-10">
            <p className="eyebrow text-fg-muted">Theme</p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <ThemeToggle />
              <ThemeToggle showLabel />
            </div>
          </div>
          <div className="rounded-md border border-line p-6 sm:p-10">
            <p className="eyebrow text-fg-muted">Buttons — hover or focus to see the sweep</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink href="#components">Start a project</ButtonLink>
              <ButtonLink href="#components" variant="secondary">Explore services</ButtonLink>
              <ButtonLink href="#components" size="lg">Large</ButtonLink>
              <Button disabled>Disabled</Button>
            </div>
          </div>
          <div className="rounded-md border border-line p-6 sm:p-10">
            <p className="eyebrow text-fg-muted">Text links</p>
            <p className="mt-6 max-w-prose">
              Body copy with an <TextLink href="#components">inline link</TextLink> and a{" "}
              <TextLink href="#components" icon>standalone link</TextLink>.
            </p>
            <p className="mt-3"><TextLink href="#components" tone="inherit">Inherited tone (nav, footer)</TextLink></p>
          </div>
        </div>
      </section>

      <section aria-labelledby="motion" className="mt-section-sm">
        <h2 id="motion" className="text-display-sm">Motion</h2>
        <p className="mt-2 text-fg-muted">Scroll to trigger. With reduced motion enabled, only fades remain.</p>
        <div className="mt-10 space-y-16 border-t border-line pt-10">
          <div>
            <p className="eyebrow text-fg-muted">RevealWords</p>
            <RevealWords as="p" className="mt-4 font-display text-display-md max-w-[18ch]" text="Every idea deserves an audience." />
          </div>
          <div>
            <p className="eyebrow text-fg-muted">RevealLines — with emphasis</p>
            <RevealLines as="p" className="mt-4 font-display text-display-lg">
              <>{taglineParts[0]}</>
              <><span className="emphasis">{taglineParts[1]}</span></>
            </RevealLines>
          </div>
          <div>
            <p className="eyebrow text-fg-muted">Stagger</p>
            <Stagger as="ol" className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {divisions.map((d) => (
                <StaggerItem as="li" key={d.slug} className="flex items-baseline gap-4 border-b border-line py-3">
                  <span className="eyebrow tabular-nums text-fg-muted">{pad(d.index)}</span>
                  <span>{d.name}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <Reveal>
            <p className="eyebrow text-fg-muted">Reveal</p>
            <p className="mt-4 max-w-prose text-lede">A paragraph that fades and rises once as it enters the viewport.</p>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="type" className="mt-section-sm">
        <h2 id="type" className="text-display-sm">Typography</h2>
        <p className="mt-2 text-fg-muted">Fraunces for display · DM Sans for interface and body.</p>
        <div className="mt-8 space-y-6 border-t border-line pt-8">
          {scale.map(([name, cls]) => (
            <div key={name} className="grid gap-2 md:grid-cols-[10rem_1fr] md:items-baseline">
              <p className="eyebrow text-fg-muted">{name}</p>
              <p className={`${cls} font-display`}>Ideas, <span className="emphasis">made</span> visible</p>
            </div>
          ))}
          <div className="grid gap-2 md:grid-cols-[10rem_1fr] md:items-baseline">
            <p className="eyebrow text-fg-muted">lede</p>
            <p className="text-lede max-w-prose">We design, build and grow brands, products and experiences.</p>
          </div>
          <div className="grid gap-2 md:grid-cols-[10rem_1fr] md:items-baseline">
            <p className="eyebrow text-fg-muted">body</p>
            <p className="text-body max-w-prose">Body copy is set in DM Sans at a comfortable measure with generous leading, so long-form storytelling stays readable on every screen.</p>
          </div>
          <div className="grid gap-2 md:grid-cols-[10rem_1fr] md:items-baseline">
            <p className="eyebrow text-fg-muted">eyebrow</p>
            <p className="eyebrow">Creative · Technology · Culture</p>
          </div>
        </div>
      </section>
    </div>
  );
}
