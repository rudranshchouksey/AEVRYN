import { STAGES, type Stage } from "./clients";
import { listPath } from "./projects";

/** Team profiles, partners and creators: labels, limits and list options shared by the pages and the server. */

/** How things stand with a partner. It's the stage every client record has. */
export const PARTNER_STATUSES = { LEAD: "Prospect", ACTIVE: "Active", PAST: "Past" } as const satisfies Record<keyof typeof STAGES, string>;
export const CREATOR_STATUSES = { PROSPECT: "Prospect", ACTIVE: "Active", PAST: "Past" } as const;
export const AVAILABILITIES = { AVAILABLE: "Available", LIMITED: "Limited", UNAVAILABLE: "Not available" } as const;
export type CreatorStatus = keyof typeof CREATOR_STATUSES;
export type Availability = keyof typeof AVAILABILITIES;

export const PEOPLE_LIMITS = { name: 160, short: 120, text: 2000, notes: 4000, email: 254, phone: 40, links: 10, linkText: 3200, capacity: 120 } as const;

export const PARTNER_SORTS = { name: "Name, A to Z", updated: "Recently updated", newest: "Newest first" } as const;
export const CREATOR_SORTS = PARTNER_SORTS;

/** What a list shows. An empty string means "any". */
export type PartnerCriteria = { search: string; status: Stage | ""; archived: boolean; sort: keyof typeof PARTNER_SORTS; page: number };
export type CreatorCriteria = { search: string; status: CreatorStatus | ""; availability: Availability | ""; archived: boolean; sort: keyof typeof CREATOR_SORTS; page: number };
export const emptyPartnerCriteria: PartnerCriteria = { search: "", status: "", archived: false, sort: "name", page: 1 };
export const emptyCreatorCriteria: CreatorCriteria = { search: "", status: "", availability: "", archived: false, sort: "name", page: 1 };
export const partnerListPath = (criteria: PartnerCriteria) => listPath("/admin/partners", criteria, emptyPartnerCriteria);
export const creatorListPath = (criteria: CreatorCriteria) => listPath("/admin/creators", criteria, emptyCreatorCriteria);
