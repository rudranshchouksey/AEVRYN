import type { Metadata } from "next";
import { ResetPassword } from "@/components/admin/reset-password";
import { SignedOutPage } from "@/components/admin/signed-out-page";

export const metadata: Metadata = { title: "Reset password" };

/** Public. The link's token stays in the browser until the form below checks it. */
export default function ResetPage() {
  return (
    <SignedOutPage>
      <ResetPassword />
    </SignedOutPage>
  );
}
