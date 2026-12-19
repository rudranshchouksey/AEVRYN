import type { Metadata } from "next";
import { brand } from "@/content/brand";
import { absolute } from "./site";

/**
 * Page metadata in one place: title, description, canonical URL, Open Graph
 * and X card. Nested fields replace (not merge with) the layout's, so every
 * page sets them completely through this helper.
 */
export function pageMetadata({
  title,
  description,
  path,
  share = "home",
  index = true,
  article,
}: {
  /** Omit on the homepage to use the site default. */
  title?: string;
  description: string;
  /** Canonical path, without query parameters. */
  path: string;
  /** Key in src/content/share-images.ts. */
  share?: string;
  index?: boolean;
  article?: { publishedTime: string; authors: string[] };
}): Metadata {
  const url = absolute(path);
  const fullTitle = title ? `${title} — ${brand.name}` : `${brand.name} — ${brand.tagline}`;
  const image = { url: absolute(`/og/${share}`), width: 1200, height: 630, type: "image/png", alt: fullTitle };
  const common = { siteName: brand.name, locale: "en_GB", url, title: fullTitle, description, images: [image] };
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: url },
    openGraph: article ? { ...common, type: "article", ...article } : { ...common, type: "website" },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}
