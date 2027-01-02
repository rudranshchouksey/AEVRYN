import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ArchiveControls } from "@/components/admin/archive-controls";
import { ArchivedBadge } from "@/components/admin/client-badges";
import { ClientContacts } from "@/components/admin/client-contacts";
import { ClientNotes } from "@/components/admin/client-notes";
import { CollaboratorProjects } from "@/components/admin/collaborator-projects";
import { Section } from "@/components/admin/finance-parts";
import { LocalTime } from "@/components/admin/local-time";
import { Badge } from "@/components/admin/plain-badge";
import { ProjectHistory } from "@/components/admin/project-history";
import { Crumbs, Day, PersonName, Row } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { readHistory } from "@/lib/server/studio/audit";
import { idSchema } from "@/lib/server/studio/client-input";
import { listCollaboratorProjects } from "@/lib/server/studio/collaborations";
import { getPartner } from "@/lib/server/studio/partners";
import { KINDS, NOTES_PER_STEP } from "@/lib/studio/clients";
import { PARTNER_STATUSES } from "@/lib/studio/people";

// Their name stays out of the title, and so out of browser history.
export const metadata: Metadata = { title: "Partner" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PartnerPage({ params, searchParams }: Props) {
  const access = await requirePermission("partners.view");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const asked = Number((await searchParams).notes);
  const noteLimit = Number.isInteger(asked) ? Math.min(Math.max(asked, NOTES_PER_STEP), 1000) : NOTES_PER_STEP;
  const partner = await getPartner(access, id.data, noteLimit);
  if (!partner) notFound();
  const [projects, history] = await Promise.all([listCollaboratorProjects(access, "partner", partner.id), readHistory([{ type: "client", id: partner.id }], 20)]);

  // These only decide what to show. The server checks every change again.
  const canManage = access.permissions.has("partners.manage");
  // Archiving, contacts and notes belong to the client record.
  const canManageRecord = access.permissions.has("clients.manage");
  const archived = partner.archivedAt !== null;
  const { profile } = partner;

  return (
    <AdminShell access={access} current="/admin/partners">
      <Crumbs items={[{ name: "Partners", href: "/admin/partners" }]} />
      <h1 className="mt-4 text-display-md break-words">{partner.name}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Badge strong={partner.stage === "ACTIVE"}>{PARTNER_STATUSES[partner.stage]}</Badge>
        {archived && <ArchivedBadge />}
      </div>
      {canManage && canManageRecord && <ArchiveControls kind="partner" id={partner.id} name={partner.name} version={partner.version} archived={archived} />}

      <Section id="overview" title="Overview">
        <dl className="mt-4 border-t border-line">
          <Row label="Type">{KINDS[partner.kind]}</Row>
          <Row label="Category">{profile.category ?? "Not added"}</Row>
          <Row label="Services and collaboration">
            <span className="whitespace-pre-wrap">{profile.services ?? "Not added"}</span>
          </Row>
          <Row label="Looked after by">
            <PersonName person={partner.owner} />
          </Row>
          <Row label="Main contact">{partner.contacts.find((contact) => contact.id === partner.primaryContactId)?.name ?? "None"}</Row>
          <Row label="Website">
            {partner.website ? (
              <a href={partner.website} target="_blank" rel="noopener noreferrer" className="break-all text-link underline underline-offset-4">
                {partner.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              "Not added"
            )}
          </Row>
          <Row label="Location">{[profile.location, partner.country].filter(Boolean).join(", ") || "Not added"}</Row>
          <Row label="Working together since">
            <Day day={profile.startedOn} none="Not added" />
          </Row>
          <Row label="Summary">
            <span className="whitespace-pre-wrap">{partner.summary ?? "Not added"}</span>
          </Row>
          <Row label="Updated">
            <LocalTime iso={partner.updatedAt.toISOString()} />
          </Row>
        </dl>
      </Section>

      <CollaboratorProjects projects={projects} />
      <ClientContacts clientId={partner.id} clientVersion={partner.version} primaryContactId={partner.primaryContactId} contacts={partner.contacts} canManage={canManageRecord} archived={archived} />
      <ClientNotes
        clientId={partner.id}
        notes={partner.notes}
        olderHref={partner.hasOlderNotes && noteLimit < 1000 ? `/admin/partners/${partner.id}?notes=${noteLimit + NOTES_PER_STEP}` : null}
        canAdd={canManageRecord && !archived}
      />
      <Section id="history" title="History" note="The latest 20 changes to this record.">
        <ProjectHistory entries={history} />
      </Section>
    </AdminShell>
  );
}
