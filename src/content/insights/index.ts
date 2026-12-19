import "server-only";
import type { Article } from "./types";

export * from "./types";
export { categories, categoryName } from "./categories";
export { authorFor, readingMinutes } from "./helpers";

/**
 * Article register. Empty until genuine articles are written and approved.
 * Add articles here (or wire a CMS later); only `published` ones with a
 * real date render, get routes, or appear in the sitemap.
 *
 * SERVER ONLY: this module holds drafts too, and anything a client component
 * imports is sent whole to the browser. Client components must import from
 * ./categories, ./helpers and ./types, and receive articles as props.
 */
const articles: readonly Article[] = [];

export const publishedArticles: readonly Article[] = articles
  .filter((a) => a.published && /^\d{4}-\d{2}-\d{2}$/.test(a.publishedAt))
  .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const articleBySlug = (slug: string) => publishedArticles.find((a) => a.slug === slug);

export const insightsPage = {
  meta: { title: "Insights", description: "Notes and perspectives from AEVRYN on design, technology, brand, marketing and culture." },
  eyebrow: "Insights",
  headline: ["Notes from the", "space between"],
  emphasis: "disciplines.",
  standfirst: "Perspectives on design, technology, brand, marketing and culture — written by the people doing the work.",
  empty: {
    title: "The first pieces are being written.",
    body: "Insights will appear here as they’re published.",
  },
} as const;
