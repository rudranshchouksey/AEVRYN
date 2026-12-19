"use client";

import { useState } from "react";
import { categories } from "@/content/insights/categories";
import type { Article, CategorySlug } from "@/content/insights/types";
import { cn } from "@/lib/cn";
import { ArticleCard } from "./article-card";

/** Category filter (toggle buttons) over PUBLISHED articles, with one featured slot. */
export function InsightsBrowser({ articles }: { articles: readonly Article[] }) {
  const [cat, setCat] = useState<CategorySlug | null>(null);
  const used = categories.filter((c) => articles.some((a) => a.category === c.slug));
  const shown = cat ? articles.filter((a) => a.category === cat) : articles;
  const featured = shown.find((a) => a.featured) ?? shown[0];
  const rest = shown.filter((a) => a !== featured);
  return (
    <div>
      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {[{ slug: null, name: "All" }, ...used].map((c) => (
          <button
            key={c.name}
            type="button"
            aria-pressed={cat === c.slug}
            onClick={() => setCat(c.slug as CategorySlug | null)}
            className={cn("min-h-11 rounded-pill border px-5 text-small font-medium transition-colors", cat === c.slug ? "border-fg bg-fg text-canvas" : "border-line-strong hover:border-fg")}
          >
            {c.name}
          </button>
        ))}
      </div>
      {featured && (
        <div className="mt-12 border-t border-line pt-12">
          <ArticleCard a={featured} featured />
        </div>
      )}
      {rest.length > 0 && (
        <ul className="mt-16 grid gap-x-8 gap-y-14 border-t border-line pt-12 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <li key={a.slug}>
              <ArticleCard a={a} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
