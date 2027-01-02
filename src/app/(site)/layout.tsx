import { SiteShell } from "@/components/layout/site-shell";

/**
 * Layout for every public page. The (site) folder is a route group: it never
 * appears in a URL. Internal areas sit outside it, so they don't inherit the
 * public header and footer.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
