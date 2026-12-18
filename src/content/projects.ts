/**
 * Selected work — project register.
 *
 * ONLY names supplied by AEVRYN are recorded here. Sector, scope, role,
 * results and imagery are intentionally empty until approved case-study
 * content and media are provided. Do not fill these fields with guesses.
 *
 * Third-party company names (e.g. Dr. Reddy's, Pfizer, EirGrid) are shown as
 * plain text only — no logos — pending confirmation that AEVRYN may name them.
 */

export type Project = {
  name: string;
  slug: string;
  href: string;
  /** Approved one-line description. null until supplied. */
  summary: string | null;
  /** Approved disciplines involved. Empty until supplied. */
  disciplines: readonly string[];
  /** Approved hero image path under /public. null → labelled placeholder. */
  image: string | null;
  /** Frame proportion for the gallery's editorial rhythm. */
  frame: "portrait" | "landscape" | "square";
};

const names = ["EARO AI", "Script Assist", "Dr. Reddy's", "TeamSync AI", "Archverse", "Pfizer", "EirGrid"] as const;
const frames: Project["frame"][] = ["portrait", "landscape", "square", "portrait", "landscape", "square", "portrait"];

const slugify = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const projects: readonly Project[] = names.map((name, i) => {
  const slug = slugify(name);
  return { name, slug, href: `/work/${slug}`, summary: null, disciplines: [], image: null, frame: frames[i] };
});
