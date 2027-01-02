import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { Section } from "@/components/admin/finance-parts";
import { Badge } from "@/components/admin/plain-badge";
import { RecordLink } from "@/components/admin/record-link";
import { TaskRows } from "@/components/admin/task-rows";
import { ProjectStatusBadge } from "@/components/admin/work-badges";
import { Crumbs, Day, Row } from "@/components/admin/work-parts";
import { ButtonLink } from "@/components/ui/button";
import { requirePermission } from "@/lib/server/studio/access";
import { idSchema } from "@/lib/server/studio/client-input";
import { listTasks } from "@/lib/server/studio/tasks";
import { getMember } from "@/lib/server/studio/team";
import { canManageAccount, ROLES, type RoleKey } from "@/lib/studio/access";
import { emptyTaskCriteria, reference, taskListPath } from "@/lib/studio/projects";

// Their name stays out of the title, and so out of browser history.
export const metadata: Metadata = { title: "Team member" };

const roleName = (key: string) => (Object.hasOwn(ROLES, key) ? ROLES[key as RoleKey].name : key);

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("users.view");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const work = { ...emptyTaskCriteria, assignee: id.data };
  const [member, tasks] = await Promise.all([getMember(access, id.data), access.permissions.has("tasks.view") ? listTasks(access, work) : null]);
  if (!member) notFound();

  // These only decide what to show. The server checks every change again.
  const managesUsers = access.permissions.has("users.manage");
  const canEdit = managesUsers && (member.id === access.userId || canManageAccount(access, { userId: member.id, roles: new Set(member.roles) }));
  const { profile, projects } = member;
  const overdue = tasks?.rows.filter((task) => task.overdue).length ?? 0;

  return (
    <AdminShell access={access} current="/admin/users">
      <Crumbs items={[{ name: "Team", href: "/admin/users" }]} />
      <h1 className="mt-4 text-display-md break-words">{member.name}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Badge strong={member.status === "ACTIVE"}>{member.status === "ACTIVE" ? "Active" : "Deactivated"}</Badge>
      </div>
      {canEdit && (
        <div className="mt-6">
          <ButtonLink href={`/admin/users/${member.id}/edit`} icon={null}>
            Edit work details
          </ButtonLink>
        </div>
      )}

      <Section id="overview" title="Work details">
        <dl className="mt-4 border-t border-line">
          <Row label="Job title">{profile.jobTitle ?? "Not added"}</Row>
          <Row label="Department or area">{profile.department ?? "Not added"}</Row>
          <Row label="Role in Studio OS">{member.roles.map(roleName).sort().join(", ") || "None"}</Row>
          <Row label="Responsibilities">
            <span className="whitespace-pre-wrap">{profile.responsibilities ?? "Not added"}</span>
          </Row>
          <Row label="Email">
            <a href={`mailto:${member.email}`} className="break-all text-link underline underline-offset-4">
              {member.email}
            </a>
          </Row>
          <Row label="Work phone">{profile.phone ?? "Not added"}</Row>
          <Row label="Joined on">
            <Day day={profile.joinedOn} none="Not added" />
          </Row>
          <Row label="About">
            <span className="whitespace-pre-wrap">{profile.about ?? "Not added"}</span>
          </Row>
          {managesUsers && (
            <Row label="Internal notes">
              <span className="whitespace-pre-wrap">{profile.notes ?? "Not added"}</span>
            </Row>
          )}
        </dl>
      </Section>

      <Section id="projects" title="Projects" note="Up to 50, most recently changed first. Archived ones are left out.">
        {projects.length ? (
          <ul className="mt-4 border-t border-line">
            {projects.map((project) => (
              <li key={project.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
                <div className="min-w-0 break-words">
                  <RecordLink href={`/admin/projects/${project.id}`}>{project.name}</RecordLink>
                  <p className="text-small text-fg-muted">
                    {reference(project.number)}, {project.owns ? "owner" : "member"}
                  </p>
                </div>
                <ProjectStatusBadge status={project.status} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-fg-muted">None.</p>
        )}
      </Section>

      {tasks && (
        <Section id="workload" title="Open tasks" note={`${tasks.total} open${tasks.pages > 1 ? ". The first 25 by due date are shown" : overdue ? `, ${overdue} overdue` : ""}.`}>
          {tasks.rows.length > 0 && <TaskRows tasks={tasks.rows} show={{ assignee: false }} />}
          <p className="mt-4 text-small">
            <Link href={taskListPath({ ...work, status: "any" })} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
              All their tasks
            </Link>
          </p>
        </Section>
      )}
    </AdminShell>
  );
}
