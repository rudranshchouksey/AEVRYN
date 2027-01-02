import type { Metadata } from "next";
import { ThemedLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Not found" };

/** For a Studio OS record that doesn't exist. An address that matches no page at all gets the public site's 404. */
export default function AdminNotFound() {
  return (
    <main className="container-site flex min-h-dvh flex-col justify-center py-16">
      <ThemedLogo horizontalClassName="h-7" symbolClassName="h-9" />
      <h1 className="mt-12 text-display-md">This doesn&rsquo;t exist</h1>
      <p className="mt-4 max-w-prose text-fg-muted">The link may be wrong, or what it pointed to may be gone.</p>
      <div className="mt-8">
        <ButtonLink href="/admin/dashboard" icon={null}>
          Go to dashboard
        </ButtonLink>
      </div>
    </main>
  );
}
