import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { CreatorList } from "@/components/admin/people-lists";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { listCreators } from "@/lib/server/studio/creators";
import { readCreatorCriteria } from "@/lib/server/studio/people-input";
import { creatorListPath } from "@/lib/studio/people";

export const metadata: Metadata = { title: "Creators" };

export default async function CreatorsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("creators.view");
  // A search never belongs in the address, so one found there is ignored.
  const criteria = { ...readCreatorCriteria(await searchParams), search: "" };
  const list = await listCreators(criteria);
  return (
    <AdminShell access={access} current="/admin/creators">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-display-md">Creators</h1>
          <p className="mt-2 text-fg-muted">Creators and talent AEVRYN works with.</p>
        </div>
        {access.permissions.has("creators.manage") && (
          <ButtonLink href="/admin/creators/new" icon={null}>
            Add creator
          </ButtonLink>
        )}
      </div>
      {/* The key starts it afresh, filters included, when the address changes. */}
      <CreatorList key={creatorListPath(criteria)} list={list} />
    </AdminShell>
  );
}
