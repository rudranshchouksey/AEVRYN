"use client";

import { LogoutForm } from "@/components/admin/logout-form";
import { Button } from "@/components/ui/button";

/** Shown when a page fails. A page that refuses access shows forbidden.tsx instead. */
export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="container-site flex min-h-dvh flex-col justify-center py-16">
      <h1 className="text-display-md">This page can&rsquo;t be shown</h1>
      <p className="mt-4 max-w-prose text-fg-muted">
        Something went wrong in Studio OS. Try again in a moment. If that doesn&rsquo;t help, ask a Super Admin.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <LogoutForm />
      </div>
    </main>
  );
}
