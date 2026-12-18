/**
 * Canonical site origin, for metadataBase, sitemap and structured data.
 * Order: NEXT_PUBLIC_SITE_URL (set once a domain is confirmed) → Vercel's
 * production URL → Vercel deployment URL → localhost. No domain is assumed.
 */
function resolve(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}

export const siteUrl = resolve();
export const absolute = (path: string) => new URL(path, siteUrl).toString();
