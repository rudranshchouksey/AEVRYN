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

/** Approved division names and their approved short URLs (Stage 4 decision). */
const divisionList = [
  { name: "Technology & AI", slug: "technology-ai" },
  { name: "Product Design & Experience", slug: "product-design" },
  { name: "Branding & Brand Establishment", slug: "branding" },
  { name: "Creative & Advertising", slug: "creative-advertising" },
  { name: "Digital & Performance Marketing", slug: "marketing-growth" },
  { name: "Media & Content Production", slug: "media-production" },
  { name: "Talent & Creator Partnerships", slug: "talent-partnerships" },
  { name: "Business Launch & Growth", slug: "business-launch" },
] as const;

export type DivisionSlug = (typeof divisionList)[number]["slug"];

export const divisions: readonly Division[] = divisionList.map((d, i) => ({
  index: i + 1,
  name: d.name,
  slug: d.slug,
  href: `/services/${d.slug}`,
}));

export const divisionBySlug = (slug: string) => divisions.find((d) => d.slug === slug);

export const primaryNav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "Approach", href: "/approach" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
] as const satisfies readonly NavItem[];

/** Footer only — the main menu stays as approved. Each link appears once `page` is approved. */
export const footerNav = [
  { label: "Careers", href: "/careers", page: "careers" },
  { label: "Partners", href: "/partners", page: "partners" },
] as const satisfies readonly (NavItem & { page: string })[];

/** Routes with an expandable submenu in the full-screen navigation. */
export const SERVICES_HREF = "/services";

/** Two-digit editorial index: 1 → "01". */
export const pad = (n: number) => String(n).padStart(2, "0");
