import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ArchiveControls } from "@/components/admin/archive-controls";
import { ArchivedBadge } from "@/components/admin/client-badges";
import { Collaborators } from "@/components/admin/collaborators";
import { LocalTime } from "@/components/admin/local-time";
import { ProjectHistory } from "@/components/admin/project-history";
import { ProjectMoney } from "@/components/admin/project-money";
import { TaskRows } from "@/components/admin/task-rows";
import { PriorityBadge, Progress, ProjectStatusBadge } from "@/components/admin/work-badges";
import { Crumbs, Day, Empty, Fact, PersonName, Row } from "@/components/admin/work-parts";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { readProjectHistory } from "@/lib/server/studio/audit";
import { idSchema } from "@/lib/server/studio/client-input";
import { listCollaborationHistory, listCollaborators } from "@/lib/server/studio/collaborations";
import { findCreatorOptions } from "@/lib/server/studio/creators";
import { findPartnerOptions } from "@/lib/server/studio/partners";
import { countTasks, getProject, takesTasks } from "@/lib/server/studio/projects";
import { listNextTasks } from "@/lib/server/studio/tasks";
import { emptyTaskCriteria, isClosed, reference, TASK_STATUSES, type TaskCriteria, taskListPath } from "@/lib/studio/projects";

// The project's name stays out of the title, and so out of browser history.
export const metadata: Metadata = { title: "Project" };

const NEXT_TASKS = 10;
const HISTORY = 20;

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("projects.view");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const project = await getProject(access, id.data);
  if (!project) notFound();
  const seesTasks = access.permissions.has("tasks.view");
  const seesPartners = access.permissions.has("partners.view");
  const seesCreators = access.permissions.has("creators.view");
  // These only decide what to show. The server checks every change again.
  const canManage = access.permissions.has("projects.manage");
  const canAddPeople = canManage && !project.archivedAt;
  const [counts, next, changes, events, collaborators, partners, creators] = await Promise.all([
    countTasks(project.id),
    seesTasks ? listNextTasks(project.id, NEXT_TASKS) : [],
    readProjectHistory(project.id, HISTORY),
    listCollaborationHistory(access, project.id, HISTORY),
    listCollaborators(access, project.id),
    canAddPeople && seesPartners ? findPartnerOptions("") : undefined,
    canAddPeople && seesCreators ? findCreatorOptions("") : undefined,
  ]);
  // Both are ISO times, so they compare as text.
  const history = [...changes, ...events].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)).slice(0, HISTORY);
  const canAddTasks = access.permissions.has("tasks.manage") && takesTasks(project);
  const archived = project.archivedAt !== null;
  const tasksPath = (filter: Partial<TaskCriteria>) => taskListPath({ ...emptyTaskCriteria, project: project.id, status: "any", ...filter });
  const breakdown = [
    [TASK_STATUSES.TODO, counts.todo],
    [TASK_STATUSES.IN_PROGRESS, counts.inProgress],
    [TASK_STATUSES.IN_REVIEW, counts.inReview],
    [TASK_STATUSES.BLOCKED, counts.blocked],
    [TASK_STATUSES.COMPLETED, counts.completed],
    ["Overdue", counts.overdue],
    ["Total", counts.total],
  ] as const;

  return (
    <AdminShell access={access} current="/admin/projects">
      <Crumbs items={[{ name: "Projects", href: "/admin/projects" }]} />
      <p className="mt-4 text-small text-fg-muted">{reference(project.number)}</p>
      <h1 className="text-display-md break-words">{project.name}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <ProjectStatusBadge status={project.status} />
        <PriorityBadge priority={project.priority} />
        {archived && <ArchivedBadge />}
      </div>
      {project.archivedAt ? (
        <p className="mt-4 text-fg-muted">
          Archived <LocalTime iso={project.archivedAt.toISOString()} />. It and its tasks can&rsquo;t be changed until someone restores it.
        </p>
      ) : (
        isClosed(project.status) && <p className="mt-4 text-fg-muted">This project is closed, so its tasks can&rsquo;t be changed. To reopen it, edit its status.</p>
      )}
      {canManage && <ArchiveControls kind="project" id={project.id} name={project.name} version={project.version} archived={archived} />}

      <section aria-labelledby="overview" className="mt-10">
        <h2 id="overview" className="text-display-sm">
          Overview
        </h2>
        <dl className="mt-4 border-t border-line">
          <Row label="Description">
            <span className="whitespace-pre-wrap">{project.description ?? "Not added"}</span>
          </Row>
          {access.permissions.has("clients.view") && (
            <Row label="Client">
              {project.client ? (
                <>
                  <Link href={`/admin/clients/${project.client.id}`} prefetch={false} className="text-link underline underline-offset-4">
                    {project.client.name}
                  </Link>
                  {project.client.archivedAt && <span className="text-fg-muted"> (archived)</span>}
                </>
              ) : (
                "Internal work"
              )}
            </Row>
          )}
          <Row label="Owner">
            <PersonName person={project.owner} />
          </Row>
          <Row label="Members">
            {project.members.length ? (
              <ul>
                {project.members.map((member) => (
                  <li key={member.id}>
                    <PersonName person={member} />
                  </li>
                ))}
              </ul>
            ) : (
              "None"
            )}
          </Row>
          <Row label="Start date">
            <Day day={project.startDate} />
          </Row>
          <Row label="Target date">
            <Day day={project.targetDate} />
          </Row>
          {project.completedAt && (
            <Row label="Completed">
              <LocalTime iso={project.completedAt.toISOString()} />
            </Row>
          )}
          <Row label="Added">
            <LocalTime iso={project.createdAt.toISOString()} /> by {project.createdBy.name}
          </Row>
          <Row label="Updated">
            <LocalTime iso={project.updatedAt.toISOString()} />
          </Row>
        </dl>
      </section>

      <section aria-labelledby="tasks" className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="tasks" className="text-display-sm">
            Tasks
          </h2>
          {canAddTasks && (
            <ButtonLink href={`/admin/projects/${project.id}/tasks/new`} icon={null}>
              Add task
            </ButtonLink>
          )}
        </div>
        <div className="mt-4">
          <Progress completed={counts.completed} total={counts.total} />
        </div>
        {counts.total > 0 && (
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-small sm:grid-cols-4">
            {breakdown.map(([label, count]) => (
              <Fact key={label} label={label}>
                <span className="font-medium">{count}</span>
              </Fact>
            ))}
          </dl>
        )}
        {seesTasks && (
          <>
            <h3 className="mt-8 font-medium">Next due</h3>
            {next.length ? <TaskRows tasks={next} show={{ project: false }} /> : <Empty title="No open tasks.">{counts.total ? "Everything here is done, or the project is closed or archived." : "Tasks added to this project appear here."}</Empty>}
            <p className="mt-4 flex flex-wrap gap-x-6 text-small">
              <Link href={tasksPath({})} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                All tasks
              </Link>
              {counts.overdue > 0 && (
                <Link href={tasksPath({ status: "open", due: "overdue" })} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                  Overdue tasks
                </Link>
              )}
              <Link href={tasksPath({ archived: true })} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                Archived tasks
              </Link>
            </p>
          </>
        )}
      </section>

      {(seesPartners || seesCreators) && <Collaborators projectId={project.id} collaborators={collaborators} choices={{ ...(partners && { partner: partners }), ...(creators && { creator: creators }) }} />}
      {access.permissions.has("finance.view") && <ProjectMoney projectId={project.id} permissions={access.permissions} archived={archived} />}

      <section aria-labelledby="history" className="mt-12">
        <h2 id="history" className="text-display-sm">
          History
        </h2>
        <p className="mt-2 text-fg-muted">The latest {HISTORY} changes to this project, its tasks and the people working on it.</p>
        <ProjectHistory entries={history} />
      </section>
    </AdminShell>
  );
}
