import type { MetadataRoute } from "next";
import { servicePages } from "@/components/services/pages/registry";
import { absolute } from "@/lib/site";

/** Only routes that exist today. Pages from later stages are added as they ship. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/"), changeFrequency: "monthly", priority: 1 },
    { url: absolute("/services"), changeFrequency: "monthly", priority: 0.9 },
    ...Object.keys(servicePages).map((slug) => ({ url: absolute(`/services/${slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
