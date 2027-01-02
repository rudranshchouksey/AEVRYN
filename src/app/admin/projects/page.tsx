import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProjectList } from "@/components/admin/project-list";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { clientOption, findClientOptions, listProjectOwners, listProjects } from "@/lib/server/studio/projects";
import { readProjectCriteria } from "@/lib/server/studio/work-input";
import { projectListPath } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requirePermission("projects.view");
  // A search never belongs in the address, so one found there is ignored.
  const criteria = { ...readProjectCriteria(await searchParams), search: "" };
  const seesClients = access.permissions.has("clients.view");
  const [list, owners, clients, client] = await Promise.all([
    listProjects(access, criteria),
    listProjectOwners(access),
    seesClients ? findClientOptions("") : null,
    criteria.client ? clientOption(access, criteria.client) : null,
  ]);
  const canManage = access.permissions.has("projects.manage");

  return (
    <AdminShell access={access} current="/admin/projects">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-display-md">Projects</h1>
          <p className="mt-2 text-fg-muted">{access.permissions.has("projects.view_all") ? "AEVRYN's work, for clients and for itself." : "The projects you own or are a member of."}</p>
        </div>
        {canManage && (
          <ButtonLink href="/admin/projects/new" icon={null}>
            Add project
          </ButtonLink>
        )}
      </div>
      {/* The key starts it afresh, filters included, when the address changes. */}
      <ProjectList key={projectListPath(criteria)} list={list} owners={owners} clients={clients} client={client} canManage={canManage} />
    </AdminShell>
  );
}
