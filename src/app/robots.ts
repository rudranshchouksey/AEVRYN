import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

/**
 * Nothing is disallowed: pages that must stay out of search (/system,
 * unapproved pages) carry `noindex`, and crawlers can only obey that if they
 * may read the page. Preview deployments send X-Robots-Tag (next.config.ts).
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: absolute("/sitemap.xml") };
}
