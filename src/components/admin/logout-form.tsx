"use client";

import { logout } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/submit-button";

/**
 * Logs out, then loads the login page from scratch. Moving there inside the app
 * would leave the last page's private text in the browser's memory. If logging
 * out fails, the error page appears instead.
 */
async function logoutAndReload() {
  await logout();
  window.location.replace("/admin/login");
}

export function LogoutForm() {
  return (
    <form action={logoutAndReload} className="shrink-0">
      <SubmitButton variant="secondary" pendingLabel="Logging out…" className="w-full">
        Log out
      </SubmitButton>
    </form>
  );
}
