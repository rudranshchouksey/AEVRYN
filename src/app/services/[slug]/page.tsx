import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceJsonLd } from "@/components/services/service-json-ld";
import { servicePages } from "@/components/services/pages/registry";
import { pageMetadata } from "@/lib/metadata";
import { divisionBySlug } from "@/content/navigation";

/** Only the registered divisions exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(servicePages).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = servicePages[slug];
  if (!entry) return {};
  return pageMetadata({ ...entry.content.meta, path: `/services/${slug}`, share: slug });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const entry = servicePages[slug];
  const division = divisionBySlug(slug);
  if (!entry || !division) notFound();
  const { Page, content } = entry;
  return (
    <>
      <ServiceJsonLd name={division.name} description={content.meta.description} path={division.href} />
      <Page />
    </>
  );
}
