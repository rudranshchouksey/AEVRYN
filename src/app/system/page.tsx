import type { Metadata } from "next";
import { brand, taglineParts } from "@/content/brand";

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
        Supporting copy sits in the muted role. <a className="text-link underline underline-offset-4" href="#top">Inline links</a> use the link role.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button className="rounded-pill bg-accent px-6 py-3 text-small font-medium text-accent-fg">Primary action</button>
        <button className="rounded-pill border border-line-strong px-6 py-3 text-small font-medium">Secondary</button>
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
    <main id="top" className="container-site py-section-sm">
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
    </main>
  );
}
