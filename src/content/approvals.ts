/**
 * Launch approvals — one switch per page, flipped only on AEVRYN's say-so.
 *
 * While a value is false the page is `noindex` and absent from the sitemap.
 * Careers and Partners are also UNPUBLISHED: they answer 404, the footer
 * doesn't link to them, and none of their copy is in any public file.
 * `privacy` also gates every form: no enquiry can be delivered until the
 * privacy notice is final, whatever the environment variables say.
 */
export const approvals = {
  /** Approved legal text is in src/content/privacy.ts. */
  privacy: false,
  /** Approved legal text is in src/content/terms.ts. */
  terms: false,
  /** Careers copy approved → publishes /careers. */
  careers: false,
  /** Partners copy approved → publishes /partners. */
  partners: false,
} as const satisfies Record<string, boolean>;

export type FormKind = "contact" | "careers" | "partners";

/**
 * Forms the approved privacy notice explicitly covers. A form cannot go live
 * unless it is listed here AND `privacy` above is true.
 */
export const formsCoveredByPrivacy: readonly FormKind[] = [];

/** Widened so that code can branch on values that are constant today. */
export const isApproved = (key: keyof typeof approvals): boolean => approvals[key];
