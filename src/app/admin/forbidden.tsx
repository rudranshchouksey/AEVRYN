import type { Metadata } from "next";
import { LogoutForm } from "@/components/admin/logout-form";
import { ThemedLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "No access" };

/**
 * Sent with HTTP 403 when `requirePermission` refuses a signed-in person. It
 * says nothing about the person, their role or the page.
 */
export default function AdminForbidden() {
  return (
    <main className="container-site flex min-h-dvh flex-col justify-center py-16">
      <ThemedLogo horizontalClassName="h-7" symbolClassName="h-9" />
      <h1 className="mt-12 text-display-md">You don&rsquo;t have access to this page</h1>
      <p className="mt-4 max-w-prose text-fg-muted">Your role doesn&rsquo;t include it. If you need it for your work, ask a Super Admin.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/admin/dashboard" icon={null}>
          Go to dashboard
        </ButtonLink>
        <LogoutForm />
      </div>
    </main>
  );
}
