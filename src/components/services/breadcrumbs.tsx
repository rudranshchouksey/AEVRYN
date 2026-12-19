import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { absolute } from "@/lib/site";

/** Breadcrumb trail (WAI-ARIA breadcrumb pattern). The last item is the current page. */
export function Breadcrumbs({ items }: { items: readonly { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          // The current page needs no URL: search engines use the page's own.
          itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.label, ...(item.href ? { item: absolute(item.href) } : {}) })),
        }}
      />
      <ol className="eyebrow flex flex-wrap items-center gap-x-2 gap-y-1 text-fg-muted">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-fg">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-fg">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
