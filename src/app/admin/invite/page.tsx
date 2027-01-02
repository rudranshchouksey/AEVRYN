import type { Metadata } from "next";
import { AcceptInvitation } from "@/components/admin/accept-invitation";
import { SignedOutPage } from "@/components/admin/signed-out-page";

export const metadata: Metadata = { title: "Join" };

/** Public. The link's token stays in the browser until the form below checks it. */
export default function InvitePage() {
  return (
    <SignedOutPage>
      <AcceptInvitation />
    </SignedOutPage>
  );
}
