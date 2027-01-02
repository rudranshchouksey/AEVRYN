import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { PartnerList } from "@/components/admin/people-lists";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { listPartners } from "@/lib/server/studio/partners";
import { readPartnerCriteria } from "@/lib/server/studio/people-input";
import { partnerListPath } from "@/lib/studio/people";

export const metadata: Metadata = { title: "Partners" };

export default async function PartnersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("partners.view");
  // A search never belongs in the address, so one found there is ignored.
  const criteria = { ...readPartnerCriteria(await searchParams), search: "" };
  const list = await listPartners(criteria);
  return (
    <AdminShell access={access} current="/admin/partners">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-display-md">Partners</h1>
          <p className="mt-2 text-fg-muted">Organisations and specialists AEVRYN works with.</p>
        </div>
        {access.permissions.has("partners.manage") && (
          <ButtonLink href="/admin/partners/new" icon={null}>
            Add partner
          </ButtonLink>
        )}
      </div>
      {/* The key starts it afresh, filters included, when the address changes. */}
      <PartnerList key={partnerListPath(criteria)} list={list} />
    </AdminShell>
  );
}
