/**
 * Selected work — project register.
 *
 * ONLY names supplied by AEVRYN are recorded here. Sector, scope, role,
 * results and imagery are intentionally empty until approved case-study
 * content and media are provided. Do not fill these fields with guesses.
 *
 * VISIBILITY (Stage 4 decision): no project is approved for public use.
 * To approve one, add its name to `approved` below — that single list drives
 * both the pages and the build guard. Public pages must
 * import `publicProjects` — never `projects` — so unapproved names, logos and
 * details can't render. `npm run build` fails if any unapproved name appears
 * in the generated site (scripts/verify-unpublished.mjs).
 */

/** Approved case-study content. Every field renders only if present AND the project is approved. */
export type CaseStudy = {
  challenge?: string;
  approach?: string;
  craft?: string;
  outcome?: string;
  gallery?: readonly { src: string; alt: string }[];
  credits?: readonly { role: string; name: string }[];
};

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
  /** Derived from `approved` — never set by hand. */
  publicUseConfirmed: boolean;
  /** Divisions involved (approved), for service-page "Related work". */
  divisions: readonly string[];
  /** Approved case study. A /work/[slug] page exists only when this is set and the project is approved. */
  caseStudy?: CaseStudy;
};

const names = ["EARO AI", "Script Assist", "Dr. Reddy's", "TeamSync AI", "Archverse", "Pfizer", "EirGrid"] as const;

/**
 * Names AEVRYN has explicitly approved for public use. The ONLY approval switch.
 * Keep it a plain list of double-quoted names: scripts/ read it as JSON.
 */
const approved = [] as readonly (typeof names)[number][];

const frames: Project["frame"][] = ["portrait", "landscape", "square", "portrait", "landscape", "square", "portrait"];

const slugify = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Internal register — do not import into public pages. */
export const projects: readonly Project[] = names.map((name, i) => {
  const slug = slugify(name);
  return { name, slug, href: `/work/${slug}`, summary: null, disciplines: [], image: null, frame: frames[i], publicUseConfirmed: approved.includes(name), divisions: [] };
});

/** The ONLY project list public pages may use. */
export const publicProjects: readonly Project[] = projects.filter((p) => p.publicUseConfirmed);

/** Approved projects that also have an approved case study → /work/[slug] routes. */
export const publicCaseStudies: readonly Project[] = publicProjects.filter((p) => !!p.caseStudy);

/** Approved projects tagged with a division (service-page "Related work"). */
export const publicProjectsFor = (divisionSlug: string) => publicProjects.filter((p) => p.divisions.includes(divisionSlug));
