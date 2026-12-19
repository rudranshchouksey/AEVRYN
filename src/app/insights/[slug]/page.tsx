import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/insights/article-card";
import { formatDate } from "@/components/insights/format";
import { ReadingProgress } from "@/components/insights/reading-progress";
import { Breadcrumbs } from "@/components/services/breadcrumbs";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, organisationRef } from "@/components/seo/json-ld";
import { absolute } from "@/lib/site";
import { articleBySlug, authorFor, categoryName, publishedArticles, readingMinutes, type Block } from "@/content/insights";

/**
 * /insights/[slug] — exists ONLY for published articles with a real date.
 * Unknown or unpublished slugs are 404s; no page is generated for them.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return publishedArticles.map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = articleBySlug((await params).slug);
  return a
    ? pageMetadata({ title: `${a.title} — Insights`, description: a.standfirst, path: `/insights/${a.slug}`, share: "insights", article: { publishedTime: a.publishedAt, authors: [authorFor(a.author).name] } })
    : {};
}

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case "heading":
      return <h2 className="mt-14 font-display text-display-sm">{b.text}</h2>;
    case "quote":
      return (
        <blockquote className="my-12 border-l-2 border-creative pl-6 font-display text-display-sm italic">
          <p>{b.text}</p>
          {b.cite && <footer className="mt-3 not-italic text-small text-fg-muted">— {b.cite}</footer>}
        </blockquote>
      );
    case "list":
      return (
        <ul className="my-6 list-disc space-y-2 pl-6">
          {b.items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      );
    case "image":
      return (
        <figure className="my-12">
          <div className="relative aspect-[3/2] overflow-hidden rounded-sm">
            <Image src={b.src} alt={b.alt} fill sizes="(min-width: 768px) 46rem, 100vw" className="object-cover" />
          </div>
          {b.caption && <figcaption className="mt-3 text-small text-fg-muted">{b.caption}</figcaption>}
        </figure>
      );
    default:
      return <p className="mt-6 text-lede leading-[1.75]">{b.text}</p>;
  }
}

export default async function ArticlePage({ params }: Props) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const author = authorFor(a.author);
  const related = publishedArticles.filter((x) => x.category === a.category && x.slug !== a.slug).slice(0, 2);
  return (
    <>
      <ReadingProgress />
      <JsonLd
        data={{
          "@type": "Article",
          headline: a.title,
          description: a.standfirst,
          datePublished: a.publishedAt,
          mainEntityOfPage: absolute(`/insights/${a.slug}`),
          image: absolute(a.cover?.src ?? "/og/insights"),
          author: { "@type": "Person", name: author.name },
          publisher: organisationRef(),
        }}
      />
      <article aria-labelledby="page-title">
        <header className="container-site pt-32 pb-section-sm lg:pt-40">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Insights", href: "/insights" }, { label: a.title }]} />
          <p className="mt-10 eyebrow text-fg-muted">{categoryName(a.category)}</p>
          <h1 id="page-title" className="mt-5 max-w-[20ch] font-display text-display-xl">
            {a.title}
          </h1>
          <p className="mt-8 max-w-[46ch] text-lede text-fg-muted">{a.standfirst}</p>
          <p className="mt-8 text-small text-fg-muted">
            {author.name}, {author.role} · <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time> · {readingMinutes(a.body)} min read
          </p>
        </header>
        {a.cover && (
          <div className="relative aspect-[21/9] w-full">
            <Image src={a.cover.src} alt={a.cover.alt} fill priority sizes="100vw" className="object-cover" />
          </div>
        )}
        {/* Top padding only when a cover image sits between header and body. */}
        <div className={a.cover ? "container-site py-section-sm" : "container-site pb-section-sm"}>
          <div className="mx-auto max-w-[46rem]">
            {a.body.map((b, i) => (
              <BlockView key={i} b={b} />
            ))}
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="container-site border-t border-line py-section-sm">
          <h2 id="related-title" className="eyebrow text-fg-muted">
            More in {categoryName(a.category)}
          </h2>
          <ul className="mt-10 grid gap-12 md:grid-cols-2">
            {related.map((r) => (
              <li key={r.slug}>
                <ArticleCard a={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
