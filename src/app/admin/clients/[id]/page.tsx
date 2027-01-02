import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ClientActions } from "@/components/admin/client-actions";
import { ArchivedBadge, StageBadge } from "@/components/admin/client-badges";
import { ClientContacts } from "@/components/admin/client-contacts";
import { ClientNotes } from "@/components/admin/client-notes";
import { LocalTime } from "@/components/admin/local-time";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { getClient } from "@/lib/server/studio/clients";
import { KINDS, NOTES_PER_STEP, RELATIONSHIPS } from "@/lib/studio/clients";

// The client's name stays out of the title, and so out of browser history.
export const metadata: Metadata = { title: "Client" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ClientPage({ params, searchParams }: Props) {
  const access = await requirePermission("clients.view");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const asked = Number((await searchParams).notes);
  const noteLimit = Number.isInteger(asked) ? Math.min(Math.max(asked, NOTES_PER_STEP), 1000) : NOTES_PER_STEP;
  const client = await getClient(id.data, access, noteLimit);
  if (!client) notFound();

  // This only decides what to show. The server checks every change again.
  const canManage = access.permissions.has("clients.manage");
  const archived = client.archivedAt !== null;
  const primary = client.contacts.find((contact) => contact.id === client.primaryContactId);

  return (
    <AdminShell access={access} current="/admin/clients">
      <Link href="/admin/clients" className="inline-flex min-h-11 items-center text-small text-link underline underline-offset-4">
        All clients
      </Link>
      <h1 className="mt-4 text-display-md break-words">{client.name}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <StageBadge stage={client.stage} />
        {archived && <ArchivedBadge />}
      </div>
      {client.archivedAt && (
        <p className="mt-4 text-fg-muted">
          Archived <LocalTime iso={client.archivedAt.toISOString()} />. It can&rsquo;t be edited or added to until someone restores it.
        </p>
      )}
      {canManage && <ClientActions id={client.id} name={client.name} version={client.version} archived={archived} />}

      <section aria-labelledby="overview" className="mt-10">
        <h2 id="overview" className="text-display-sm">
          Overview
        </h2>
        <dl className="mt-4 border-t border-line">
          <Row label="Type">{KINDS[client.kind]}</Row>
          <Row label="Relationship">{RELATIONSHIPS[client.relationship]}</Row>
          <Row label="Owner">
            {client.owner?.name ?? "No owner"}
            {client.owner?.status === "DEACTIVATED" && <span className="text-fg-muted"> (account deactivated)</span>}
          </Row>
          <Row label="Main contact">{primary?.name ?? "None"}</Row>
          <Row label="Website">
            {client.website ? (
              <a href={client.website} target="_blank" rel="noopener noreferrer" className="break-all text-link underline underline-offset-4">
                {client.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              "Not added"
            )}
          </Row>
          <Row label="Country">{client.country ?? "Not added"}</Row>
          <Row label="Summary">
            <span className="whitespace-pre-wrap">{client.summary ?? "Not added"}</span>
          </Row>
          <Row label="Added">
            <LocalTime iso={client.createdAt.toISOString()} />
          </Row>
          <Row label="Updated">
            <LocalTime iso={client.updatedAt.toISOString()} />
          </Row>
        </dl>
      </section>

      <ClientContacts clientId={client.id} clientVersion={client.version} primaryContactId={client.primaryContactId} contacts={client.contacts} canManage={canManage} archived={archived} />
      <ClientNotes
        clientId={client.id}
        notes={client.notes}
        olderHref={client.hasOlderNotes && noteLimit < 1000 ? `/admin/clients/${client.id}?notes=${noteLimit + NOTES_PER_STEP}` : null}
        canAdd={canManage && !archived}
      />
    </AdminShell>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-line py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}
