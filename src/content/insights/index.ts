import { founders } from "../home";
import type { Article, Author, Block } from "./types";

export * from "./types";
export { categories, categoryName } from "./categories";

/**
 * Article register. Empty until genuine articles are written and approved.
 * Add articles here (or wire a CMS later); only `published` ones with a
 * real date render, get routes, or appear in the sitemap.
 */
const articles: readonly Article[] = [];

export const publishedArticles: readonly Article[] = articles
  .filter((a) => a.published && /^\d{4}-\d{2}-\d{2}$/.test(a.publishedAt))
  .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const articleBySlug = (slug: string) => publishedArticles.find((a) => a.slug === slug);

export const authorFor = (a: Author) => (a === "divyani" ? founders.people[0] : founders.people[1]);

/** Reading time from the article's own words (~220 wpm). */
export function readingMinutes(body: readonly Block[]) {
  const words = body
    .map((b) => ("text" in b ? b.text : b.type === "list" ? b.items.join(" ") : ""))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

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
