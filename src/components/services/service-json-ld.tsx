import { JsonLd, organisationRef } from "@/components/seo/json-ld";
import { absolute } from "@/lib/site";

/**
 * Structured data for a service page: provider, name, area served. No
 * ratings, reviews, prices or offers — nothing that isn't confirmed.
 */
export function ServiceJsonLd({ name, description, path }: { name: string; description: string; path: string }) {
  const data = {
    "@type": "Service",
    name,
    description,
    serviceType: name,
    url: absolute(path),
    provider: organisationRef(),
    areaServed: ["India", "Worldwide"],
  };
  return <JsonLd data={data} />;
}
