import { brand } from "@/content/brand";
import { absolute } from "@/lib/site";

/** Structured data script. `<` is escaped so content can never close the tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

const organisationId = () => absolute("/#organization");
export const organisationRef = () => ({ "@type": "Organization", "@id": organisationId(), name: brand.name, url: absolute("/") });

/**
 * Who and what the site is. Address, phone, email, founding date, logo and
 * social profiles are absent because none are confirmed.
 */
export function SiteJsonLd() {
  return (
    <JsonLd
      data={{
        "@graph": [
          { ...organisationRef(), slogan: brand.tagline, description: brand.descriptor, areaServed: ["India", "Worldwide"] },
          { "@type": "WebSite", "@id": absolute("/#website"), url: absolute("/"), name: brand.name, inLanguage: "en", publisher: { "@id": organisationId() } },
        ],
      }}
    />
  );
}
