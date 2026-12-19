import type { MetadataRoute } from "next";
import { servicePages } from "@/components/services/pages/registry";
import { isApproved } from "@/content/approvals";
import { openRoles } from "@/content/careers/roles";
import { publishedArticles } from "@/content/insights";
import { publicCaseStudies } from "@/content/projects";
import { absolute } from "@/lib/site";

/**
 * Indexable routes only.
 *
 * Case studies and articles come from the same gated lists that generate
 * their pages, so an unapproved project or unpublished article can't be listed.
 *
 * Privacy, Terms, Careers and Partners join when approved in
 * src/content/approvals.ts, the same switch that lifts their `noindex`.
 * /system is an internal design reference and is never listed.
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
    ...(["careers", "partners", "privacy", "terms"] as const).filter(isApproved).map((page) => ({ url: absolute(`/${page}`), changeFrequency: "monthly" as const, priority: 0.4 })),
    ...(isApproved("careers") ? openRoles.map((r) => ({ url: absolute(`/careers/${r.slug}`), lastModified: r.postedAt, changeFrequency: "weekly" as const, priority: 0.5 })) : []),
  ];
}
