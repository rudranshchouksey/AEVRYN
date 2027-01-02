import { RecordLink } from "@/components/admin/record-link";
import { ProjectStatusBadge } from "@/components/admin/work-badges";
import type { CollaboratorProject } from "@/lib/server/studio/collaborations";
import { reference } from "@/lib/studio/projects";

/** The projects a partner or creator works on, or has worked on. */
export function CollaboratorProjects({ projects }: { projects: CollaboratorProject[] }) {
  return (
    <section aria-labelledby="projects" className="mt-12">
      <h2 id="projects" className="text-display-sm">
        Projects
      </h2>
      {projects.length ? (
        <ul className="mt-4 border-t border-line">
          {projects.map(({ id, number, name, status, capacity, ended }) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
              <div className="min-w-0 break-words">
                <RecordLink href={`/admin/projects/${id}`}>{name}</RecordLink>
                <p className="text-small text-fg-muted">
                  {reference(number)}, {capacity}
                  {ended && " (ended)"}
                </p>
              </div>
              <ProjectStatusBadge status={status} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-fg-muted">None that you can see. They&rsquo;re added from a project&rsquo;s page.</p>
      )}
    </section>
  );
}
