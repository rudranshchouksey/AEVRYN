import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /system is an internal design-system reference — not for search.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/system"] }],
    sitemap: absolute("/sitemap.xml"),
  };
}
