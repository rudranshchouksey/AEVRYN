/**
 * Site architecture — single source for navigation, footer and service routes.
 * Division names are the approved business architecture; do not rename.
 */

export type NavItem = { label: string; href: string };

export type Division = {
  index: number;
  name: string;
  slug: string;
  href: string;
};

const divisionNames = [
  "Technology & AI",
  "Product Design & Experience",
  "Branding & Brand Establishment",
  "Creative & Advertising",
  "Digital & Performance Marketing",
  "Media & Content Production",
  "Talent & Creator Partnerships",
  "Business Launch & Growth",
] as const;

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const divisions: readonly Division[] = divisionNames.map((name, i) => {
  const slug = slugify(name);
  return { index: i + 1, name, slug, href: `/services/${slug}` };
});

export const primaryNav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "Approach", href: "/approach" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
] as const satisfies readonly NavItem[];

/** Routes with an expandable submenu in the full-screen navigation. */
export const SERVICES_HREF = "/services";

/** Two-digit editorial index: 1 → "01". */
export const pad = (n: number) => String(n).padStart(2, "0");
