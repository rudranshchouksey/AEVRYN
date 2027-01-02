import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/brand/logo";
import { getAccess } from "@/lib/server/studio/access";
import { inspectStudioEnv } from "@/lib/server/studio/env";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  // Checked on every visit, never while building.
  await connection();
  const settings = inspectStudioEnv();
  if (settings.ok && (await getAccess())) redirect("/admin/dashboard");
  if (!settings.ok) console.error(JSON.stringify({ event: "studio.misconfigured", problems: settings.problems }));

  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      {/* Always Ivory: the logo's ink wordmark can't be read on a dark ground. */}
      <div className="surface-ivory flex items-center justify-center border-b border-line bg-canvas px-gutter py-10 lg:border-b-0 lg:border-r">
        <Logo variant="stacked" eager className="h-28 lg:h-56" />
      </div>
      <div className="flex justify-center bg-surface px-gutter py-12 lg:items-center">
        <div className="w-full max-w-sm">
          <h1 className="text-display-md">Studio OS</h1>
          {settings.ok ? (
            <>
              <p className="mt-3 text-fg-muted">Log in with your AEVRYN team account.</p>
              <LoginForm />
            </>
          ) : (
            <p className="mt-3 text-fg-muted">Studio OS isn&rsquo;t set up on this server yet, so nobody can log in here.</p>
          )}
        </div>
      </div>
    </main>
  );
}
