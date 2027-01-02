import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ArchiveControls } from "@/components/admin/archive-controls";
import { ArchivedBadge } from "@/components/admin/client-badges";
import { CollaboratorProjects } from "@/components/admin/collaborator-projects";
import { Section } from "@/components/admin/finance-parts";
import { LocalTime } from "@/components/admin/local-time";
import { Badge } from "@/components/admin/plain-badge";
import { ProjectHistory } from "@/components/admin/project-history";
import { Crumbs, Row } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { readHistory } from "@/lib/server/studio/audit";
import { idSchema } from "@/lib/server/studio/client-input";
import { listCollaboratorProjects } from "@/lib/server/studio/collaborations";
import { getCreator } from "@/lib/server/studio/creators";
import { AVAILABILITIES, CREATOR_STATUSES } from "@/lib/studio/people";

// Their name stays out of the title, and so out of browser history.
export const metadata: Metadata = { title: "Creator" };

export default async function CreatorPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("creators.view");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const creator = await getCreator(access, id.data);
  if (!creator) notFound();
  const [projects, history] = await Promise.all([listCollaboratorProjects(access, "creator", creator.id), readHistory([{ type: "creator", id: creator.id }], 20)]);
  // This only decides what to show. The server checks every change again.
  const canManage = access.permissions.has("creators.manage");
  const archived = creator.archivedAt !== null;
  const link = "break-all text-link underline underline-offset-4";

  return (
    <AdminShell access={access} current="/admin/creators">
      <Crumbs items={[{ name: "Creators", href: "/admin/creators" }]} />
      <h1 className="mt-4 text-display-md break-words">{creator.name}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Badge strong={creator.status === "ACTIVE"}>{CREATOR_STATUSES[creator.status]}</Badge>
        {archived && <ArchivedBadge />}
      </div>
      {canManage && <ArchiveControls kind="creator" id={creator.id} name={creator.name} version={creator.version} archived={archived} />}

      <Section id="overview" title="Overview">
        <dl className="mt-4 border-t border-line">
          <Row label="Specialty">{creator.specialty}</Row>
          <Row label="Skills and services">
            <span className="whitespace-pre-wrap">{creator.skills ?? "Not added"}</span>
          </Row>
          <Row label="Availability">{creator.availability ? AVAILABILITIES[creator.availability] : "Not known"}</Row>
          <Row label="Email">
            {creator.email ? (
              <a href={`mailto:${creator.email}`} className={link}>
                {creator.email}
              </a>
            ) : (
              "Not added"
            )}
          </Row>
          <Row label="Phone">{creator.phone ?? "Not added"}</Row>
          <Row label="Country">{creator.country ?? "Not added"}</Row>
          <Row label="Links">
            {creator.links.length ? (
              <ul>
                {creator.links.map((href) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
                      {href.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              "Not added"
            )}
          </Row>
          {canManage && (
            <Row label="Internal notes">
              <span className="whitespace-pre-wrap">{creator.notes ?? "Not added"}</span>
            </Row>
          )}
          <Row label="Updated">
            <LocalTime iso={creator.updatedAt.toISOString()} />
          </Row>
        </dl>
      </Section>
      <CollaboratorProjects projects={projects} />
      <Section id="history" title="History" note="The latest 20 changes to this record.">
        <ProjectHistory entries={history} />
      </Section>
    </AdminShell>
  );
}
