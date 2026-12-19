import "server-only";
import type { DivisionSlug } from "../navigation";

/**
 * Job openings. SERVER ONLY, because drafts may live here too.
 * A role appears only when `approved` is true and it has a real posting date;
 * it disappears at the first build after `closesAt`.
 */
export type Role = {
  slug: string;
  title: string;
  division: DivisionSlug;
  summary: string;
  responsibilities: readonly string[];
  lookingFor: readonly string[];
  /** As shown to candidates, e.g. "Remote, India". */
  location: string;
  /** ISO country codes applicants may work from, e.g. ["IN"]. */
  countries: readonly string[];
  remote: boolean;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACTOR" | "INTERN";
  /** YYYY-MM-DD */
  postedAt: string;
  closesAt: string;
  approved: boolean;
};

const roles: readonly Role[] = [];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const openRoles: readonly Role[] = roles.filter((r) => r.approved && DATE.test(r.postedAt) && DATE.test(r.closesAt) && r.closesAt >= new Date().toISOString().slice(0, 10));
export const roleBySlug = (slug: string) => openRoles.find((r) => r.slug === slug);
export const employmentLabel: Record<Role["employmentType"], string> = { FULL_TIME: "Full time", PART_TIME: "Part time", CONTRACTOR: "Contract", INTERN: "Internship" };
