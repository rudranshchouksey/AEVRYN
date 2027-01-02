"use client";

import { logout } from "@/app/admin/actions";
import { SubmitButton } from "@/components/admin/submit-button";

export function LogoutForm() {
  return (
    <form action={logout} className="shrink-0">
      <SubmitButton variant="secondary" pendingLabel="Logging out…" className="w-full">
        Log out
      </SubmitButton>
    </form>
  );
}
