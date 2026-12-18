import { brand } from "@/content/brand";
import { absolute } from "@/lib/site";

/**
 * Structured data for a service page: provider, name, area served. No
 * ratings, reviews, prices or offers — nothing that isn't confirmed.
 */
export function ServiceJsonLd({ name, description, path }: { name: string; description: string; path: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    serviceType: name,
    url: absolute(path),
    provider: { "@type": "Organization", name: brand.name, slogan: brand.tagline },
    areaServed: ["India", "Worldwide"],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
