"use client";

import { LogoutForm } from "@/components/admin/logout-form";
import { Button } from "@/components/ui/button";

/** Shown when a page refuses access or fails. It can't tell which: Next.js hides the reason from the browser. */
export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="container-site flex min-h-dvh flex-col justify-center py-16">
      <h1 className="text-display-md">This page can&rsquo;t be shown</h1>
      <p className="mt-4 max-w-prose text-fg-muted">
        Your account may not have access to it, or Studio OS may be having a problem. If trying again doesn&rsquo;t help, ask a Super Admin.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <LogoutForm />
      </div>
    </main>
  );
}
