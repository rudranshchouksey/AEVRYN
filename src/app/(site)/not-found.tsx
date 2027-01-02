import { NotFoundContent } from "@/components/layout/not-found-content";

/**
 * Shown when a public page calls notFound(). It renders inside the (site)
 * layout and template, which already supply the shell and page transition.
 */
export default function SiteNotFound() {
  return <NotFoundContent />;
}
