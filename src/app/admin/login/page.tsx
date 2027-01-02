import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { SignedOutPage } from "@/components/admin/signed-out-page";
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
    <SignedOutPage>
      <h1 className="text-display-md">Studio OS</h1>
      {settings.ok ? (
        <>
          <p className="mt-3 text-fg-muted">Log in with your AEVRYN team account.</p>
          <LoginForm />
        </>
      ) : (
        <p className="mt-3 text-fg-muted">Studio OS isn&rsquo;t set up on this server yet, so nobody can log in here.</p>
      )}
    </SignedOutPage>
  );
}
