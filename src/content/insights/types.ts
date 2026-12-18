/**
 * Insights content model. Articles render only when `published: true` and
 * a real `publishedAt` date is set. Authors may only be the two founders.
 */
export type CategorySlug = "design" | "technology-ai" | "brand" | "marketing-growth" | "media-culture" | "studio-notes";
export type Author = "divyani" | "rudransh";

export type Block =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "list"; items: readonly string[] }
  | { type: "image"; src: string; alt: string; caption?: string };

export type Article = {
  slug: string;
  title: string;
  standfirst: string;
  category: CategorySlug;
  author: Author;
  /** ISO date (YYYY-MM-DD) of actual publication. */
  publishedAt: string;
  published: boolean;
  featured?: boolean;
  cover?: { src: string; alt: string };
  body: readonly Block[];
};
