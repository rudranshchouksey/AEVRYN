import { LegalPage } from "@/components/legal/legal-page";
import { isApproved } from "@/content/approvals";
import { terms } from "@/content/terms";
import { pageMetadata } from "@/lib/metadata";

/** /terms — an outline, and not indexed, until the approved legal text is in place. */
export const metadata = pageMetadata({ ...terms.meta, path: "/terms", index: isApproved("terms") });

export default function TermsPage() {
  return <LegalPage content={terms} approved={isApproved("terms")} />;
}
