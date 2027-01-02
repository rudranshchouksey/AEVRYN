import { NotFoundContent } from "@/components/layout/not-found-content";
import { SiteShell } from "@/components/layout/site-shell";
import { PageTransition } from "@/components/motion/page-transition";

/**
 * Shown when a URL matches no route. It renders outside the (site) layout, so
 * it brings the public shell and page transition itself.
 */
export default function NotFound() {
  return (
    <SiteShell>
      <PageTransition>
        <NotFoundContent />
      </PageTransition>
    </SiteShell>
  );
}
