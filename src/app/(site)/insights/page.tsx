import type { CSSProperties } from "react";
import { InsightsBrowser } from "@/components/insights/insights-browser";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { categories, insightsPage as ip, publishedArticles } from "@/content/insights";
import { pageMetadata } from "@/lib/metadata";
import { pad } from "@/content/navigation";

export const metadata = pageMetadata({ ...ip.meta, path: "/insights", share: "insights" });

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const v = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * /insights — an editorial masthead, the six approved categories as a table
 * of contents (with true article counts), and either the published articles
 * or an intentional "being written" state. Nothing is fabricated: no articles,
 * authors or dates exist until published.
 */
export default function InsightsPage() {
  const has = publishedArticles.length > 0;
  const count = (slug: string) => publishedArticles.filter((a) => a.category === slug).length;
  const [l1, l2] = ip.headline;
  return (
    <>
      <section aria-labelledby="page-title" className="paper relative overflow-x-clip">
        <div className="container-site pt-32 lg:pt-40">
          <div className="hero-fade" style={d(300)}>
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Insights" }]} />
          </div>
          {/* Masthead — line-height leaves room for the "g" descender inside the rules. */}
          <div aria-hidden="true" className="hero-fade mt-10 border-y-2 border-fg py-2" style={d(400)}>
            <p className="pb-[0.14em] text-center font-display text-[clamp(4.5rem,1rem+17vw,17rem)] leading-[1.02] tracking-[-0.045em]">{ip.eyebrow}</p>
          </div>
          <div className="mt-3 flex justify-between border-b border-line pb-3 text-small text-fg-muted">
            <span className="eyebrow">AEVRYN</span>
            <span className="eyebrow">{categories.length} categories</span>
          </div>
          <div className="grid gap-10 py-section-sm lg:grid-cols-12 lg:gap-6">
            <h1 id="page-title" className="font-display text-display-lg lg:col-span-7">
              <span className="hero-line block overflow-hidden pb-[0.08em]">
                <span className="block" style={v(0)}>
                  {l1}
                </span>
              </span>{" "}
              <span className="hero-line block overflow-hidden pb-[0.1em]">
                <span className="block" style={v(1)}>
                  {l2} <em className="emphasis">{ip.emphasis}</em>
                </span>
              </span>
            </h1>
            <p className="hero-fade max-w-[40ch] self-end text-lede text-fg-muted lg:col-span-4 lg:col-start-9" style={d(800)}>
              {ip.standfirst}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="contents-title" className="paper border-t border-line">
        <div className="container-site grid gap-10 py-section-sm lg:grid-cols-12 lg:gap-6">
          <h2 id="contents-title" className="eyebrow text-fg-muted lg:col-span-3">
            Contents
          </h2>
          <Stagger as="ol" className="lg:col-span-9">
            {categories.map((c, i) => {
              const n = count(c.slug);
              return (
                <StaggerItem as="li" key={c.slug} className="flex items-baseline gap-5 border-b border-line py-4 first:border-t">
                  <span className="eyebrow tabular-nums text-fg-muted">{pad(i + 1)}</span>
                  <span className="flex-1 font-display text-display-sm">{c.name}</span>
                  <span className="text-small text-fg-muted">{n === 0 ? "No articles yet" : `${n} article${n > 1 ? "s" : ""}`}</span>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {has ? (
        <section aria-labelledby="articles-title" className="paper">
          <div className="container-site py-section">
            <h2 id="articles-title" className="eyebrow text-fg-muted">
              Latest
            </h2>
            <div className="mt-8">
              <InsightsBrowser articles={publishedArticles} />
            </div>
          </div>
        </section>
      ) : (
        <section aria-labelledby="empty-title" className="surface-ink paper bg-band text-fg">
          <div className="container-site py-section">
            <h2 id="empty-title" className="max-w-[18ch] font-display text-display-lg">
              {ip.empty.title}
              <span aria-hidden="true" className="caret ml-1 inline-block h-[0.8em] w-[0.06em] translate-y-[0.08em] bg-creative" />
            </h2>
            <p className="mt-8 max-w-[44ch] text-lede text-fg-muted">{ip.empty.body}</p>
          </div>
        </section>
      )}
    </>
  );
}
