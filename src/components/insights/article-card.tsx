import Image from "next/image";
import Link from "next/link";
import { categoryName } from "@/content/insights/categories";
import { authorFor, readingMinutes } from "@/content/insights/helpers";
import type { Article } from "@/content/insights/types";
import { cn } from "@/lib/cn";
import { formatDate } from "./format";

/** Card for a PUBLISHED article. Typographic when there is no approved cover. */
export function ArticleCard({ a, featured = false }: { a: Article; featured?: boolean }) {
  const author = authorFor(a.author);
  return (
    <Link href={`/insights/${a.slug}`} className={cn("group/art block", featured && "lg:grid lg:grid-cols-12 lg:gap-6")}>
      {a.cover && (
        <div className={cn("relative mb-6 aspect-[3/2] overflow-hidden rounded-sm", featured && "lg:col-span-7 lg:mb-0")}>
          <Image src={a.cover.src} alt={a.cover.alt} fill sizes={featured ? "60vw" : "(min-width: 1024px) 33vw, 100vw"} className="object-cover transition-transform duration-[var(--animate-duration-slow)] group-hover/art:scale-[1.03]" />
        </div>
      )}
      <div className={cn(featured && a.cover && "lg:col-span-5 lg:self-end")}>
        <p className="eyebrow text-fg-muted">{categoryName(a.category)}</p>
        <h3 className={cn("mt-3 font-display transition-colors group-hover/art:text-link", featured ? "text-display-md" : "text-display-sm")}>{a.title}</h3>
        <p className="mt-3 text-fg-muted">{a.standfirst}</p>
        <p className="mt-4 text-small text-fg-muted">
          {author.name} · <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time> · {readingMinutes(a.body)} min read
        </p>
      </div>
    </Link>
  );
}
