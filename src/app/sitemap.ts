import type { MetadataRoute } from "next";
import { servicePages } from "@/components/services/pages/registry";
import { publishedArticles } from "@/content/insights";
import { publicCaseStudies } from "@/content/projects";
import { absolute } from "@/lib/site";

/**
 * Indexable routes only.
 *
 * Case studies and articles come from the same gated lists that generate
 * their pages, so an unapproved project or unpublished article can't be listed.
 *
 * Deliberately absent:
 *  - /privacy — an outline awaiting approved legal content (also `noindex`).
 *    Add it here, and remove the `noindex`, once the notice is finalised.
 *  - /system — internal design reference.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/"), changeFrequency: "monthly", priority: 1 },
    { url: absolute("/services"), changeFrequency: "monthly", priority: 0.9 },
    ...Object.keys(servicePages).map((slug) => ({ url: absolute(`/services/${slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: absolute("/about"), changeFrequency: "monthly", priority: 0.7 },
    { url: absolute("/approach"), changeFrequency: "monthly", priority: 0.7 },
    { url: absolute("/work"), changeFrequency: "monthly", priority: 0.7 },
    ...publicCaseStudies.map((p) => ({ url: absolute(p.href), changeFrequency: "yearly" as const, priority: 0.6 })),
    { url: absolute("/insights"), changeFrequency: "weekly", priority: 0.6 },
    ...publishedArticles.map((a) => ({ url: absolute(`/insights/${a.slug}`), lastModified: a.publishedAt, changeFrequency: "yearly" as const, priority: 0.5 })),
    { url: absolute("/contact"), changeFrequency: "yearly", priority: 0.7 },
  ];
}
