"use client";

import { findCreators } from "@/app/admin/creators/actions";
import { findPartners } from "@/app/admin/partners/actions";
import { FilterList } from "@/components/admin/filter-list";
import { LocalTime } from "@/components/admin/local-time";
import { Badge } from "@/components/admin/plain-badge";
import { RecordLink } from "@/components/admin/record-link";
import { Fact } from "@/components/admin/work-parts";
import type { CreatorList as Creators, CreatorListItem } from "@/lib/server/studio/creators";
import type { PartnerList as Partners, PartnerListItem } from "@/lib/server/studio/partners";
import { AVAILABILITIES, CREATOR_SORTS, CREATOR_STATUSES, type CreatorCriteria, creatorListPath, emptyCreatorCriteria, emptyPartnerCriteria, PARTNER_SORTS, PARTNER_STATUSES, type PartnerCriteria, partnerListPath } from "@/lib/studio/people";

const heading = "min-w-0 font-sans text-body font-medium break-words";
const top = "flex flex-wrap items-center justify-between gap-x-6 gap-y-2";
const facts = "mt-2 grid grid-cols-2 gap-x-6 gap-y-3 text-small sm:grid-cols-4";

export function PartnerList({ list }: { list: Partners }) {
  return (
    <FilterList<PartnerCriteria, PartnerListItem>
      first={list}
      find={findPartners}
      pathFor={partnerListPath}
      defaults={emptyPartnerCriteria}
      label="partner"
      many="partners"
      searchHint="Name, category, services or contact"
      filters={[{ name: "status", label: "Status", options: PARTNER_STATUSES }]}
      sorts={PARTNER_SORTS}
      none="Partners appear here once someone adds them. Any client whose relationship is Partner is here too."
      row={(partner) => (
        <>
          <div className={top}>
            <h2 className={heading}>
              <RecordLink href={`/admin/partners/${partner.id}`}>{partner.name}</RecordLink>
            </h2>
            <Badge strong={partner.stage === "ACTIVE"}>{PARTNER_STATUSES[partner.stage]}</Badge>
          </div>
          <dl className={facts}>
            <Fact label="Category">{partner.category ?? "Not added"}</Fact>
            <Fact label="Location">{[partner.location, partner.country].filter(Boolean).join(", ") || "Not added"}</Fact>
            <Fact label="Main contact">{partner.contact ?? "None"}</Fact>
            <Fact label="Updated">
              <LocalTime iso={partner.updatedAt} />
            </Fact>
          </dl>
        </>
      )}
    />
  );
}

export function CreatorList({ list }: { list: Creators }) {
  return (
    <FilterList<CreatorCriteria, CreatorListItem>
      first={list}
      find={findCreators}
      pathFor={creatorListPath}
      defaults={emptyCreatorCriteria}
      label="creator"
      many="creators"
      searchHint="Name, specialty or skills"
      filters={[
        { name: "status", label: "Status", options: CREATOR_STATUSES },
        { name: "availability", label: "Availability", options: AVAILABILITIES },
      ]}
      sorts={CREATOR_SORTS}
      none="Creators appear here once someone adds them."
      row={(creator) => (
        <>
          <div className={top}>
            <h2 className={heading}>
              <RecordLink href={`/admin/creators/${creator.id}`}>{creator.name}</RecordLink>
            </h2>
            <Badge strong={creator.status === "ACTIVE"}>{CREATOR_STATUSES[creator.status]}</Badge>
          </div>
          <dl className={facts}>
            <Fact label="Specialty">{creator.specialty}</Fact>
            <Fact label="Availability">{creator.availability ? AVAILABILITIES[creator.availability] : "Not known"}</Fact>
            <Fact label="Projects">{creator.projects}</Fact>
            <Fact label="Updated">
              <LocalTime iso={creator.updatedAt} />
            </Fact>
          </dl>
        </>
      )}
    />
  );
}
