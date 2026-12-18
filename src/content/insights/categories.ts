import type { CategorySlug } from "./types";

/** Approved categories (Stage 5 decision). */
export const categories: readonly { slug: CategorySlug; name: string }[] = [
  { slug: "design", name: "Design" },
  { slug: "technology-ai", name: "Technology & AI" },
  { slug: "brand", name: "Brand" },
  { slug: "marketing-growth", name: "Marketing & Growth" },
  { slug: "media-culture", name: "Media & Culture" },
  { slug: "studio-notes", name: "Studio Notes" },
];

export const categoryName = (slug: CategorySlug) => categories.find((c) => c.slug === slug)?.name ?? slug;
