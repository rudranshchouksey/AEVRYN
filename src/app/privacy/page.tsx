import { LegalPage } from "@/components/legal/legal-page";
import { isApproved } from "@/content/approvals";
import { privacy } from "@/content/privacy";
import { pageMetadata } from "@/lib/metadata";

/** /privacy — an outline, and not indexed, until the approved legal text is in place. */
export const metadata = pageMetadata({ ...privacy.meta, path: "/privacy", index: isApproved("privacy") });

export default function PrivacyPage() {
  return <LegalPage content={privacy} approved={isApproved("privacy")} />;
}
