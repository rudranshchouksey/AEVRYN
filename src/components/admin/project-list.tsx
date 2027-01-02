"use client";

import { findClientOptions, findProjects } from "@/app/admin/projects/actions";
import { Field, Options, Problem } from "@/components/admin/form-field";
import { Count, FilterButtons, Pages } from "@/components/admin/list-parts";
import { LocalTime } from "@/components/admin/local-time";
import { RecordLink } from "@/components/admin/record-link";
import { RecordPicker } from "@/components/admin/record-picker";
import { useServerList } from "@/components/admin/use-server-list";
import { PriorityBadge, Progress, ProjectStatusBadge } from "@/components/admin/work-badges";
import { Day, Empty, Fact } from "@/components/admin/work-parts";
import { cn } from "@/lib/cn";
import type { Option, ProjectList as List } from "@/lib/server/studio/projects";
import type { Person } from "@/lib/server/studio/work-access";
import { emptyProjectCriteria, LIMITS, PRIORITIES, PROJECT_SORTS, PROJECT_STATUSES, type ProjectCriteria, projectListPath, reference } from "@/lib/studio/projects";

/** The project list. `clients` is null for people who can't see clients. */
export function ProjectList({ list: first, owners, clients, client, canManage }: { list: List; owners: Person[]; clients: Option[] | null; client: Option | null; canManage: boolean }) {
  const { list, pending, message, top, formKey, show, goTo, clear } = useServerList<ProjectCriteria, List>(first, findProjects, projectListPath, emptyProjectCriteria);
  const { criteria, rows, total, pages } = list;
  const filtered = Boolean(criteria.search || criteria.status || criteria.priority || criteria.client || criteria.owner);

  return (
    <div ref={top}>
      <form
        key={formKey}
        method="post"
        role="search"
        aria-label="Projects"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const value = (name: string) => String(form.get(name) ?? "");
          // The server checks these again.
          show({
            search: value("search").trim(),
            status: value("status") as ProjectCriteria["status"],
            priority: value("priority") as ProjectCriteria["priority"],
            client: value("client"),
            owner: value("owner"),
            archived: value("archived") === "yes",
            sort: value("sort") as ProjectCriteria["sort"],
            page: 1,
          });
        }}
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <Field name="search" label="Search" className="sm:col-span-2 lg:col-span-3">
          {(props) => <input {...props} type="search" autoComplete="off" maxLength={LIMITS.search} defaultValue={criteria.search} placeholder={clients ? "Project name, reference or client" : "Project name or reference"} />}
        </Field>
        <Field name="status" label="Status">
          {(props) => (
            <select {...props} defaultValue={criteria.status}>
              <option value="">Any</option>
              <Options labels={PROJECT_STATUSES} />
            </select>
          )}
        </Field>
        <Field name="priority" label="Priority">
          {(props) => (
            <select {...props} defaultValue={criteria.priority}>
              <option value="">Any</option>
              <Options labels={PRIORITIES} />
            </select>
          )}
        </Field>
        <Field name="owner" label="Owner">
          {(props) => (
            <select {...props} defaultValue={criteria.owner}>
              <option value="">Anyone</option>
              {owners.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field name="sort" label="Sort by">
          {(props) => (
            <select {...props} defaultValue={criteria.sort}>
              <Options labels={PROJECT_SORTS} />
            </select>
          )}
        </Field>
        <Field name="archived" label="Show">
          {(props) => (
            <select {...props} defaultValue={criteria.archived ? "yes" : ""}>
              <option value="">Current</option>
              <option value="yes">Archived</option>
            </select>
          )}
        </Field>
        {clients && <RecordPicker name="client" label="Client" many="clients" none="Any" selected={criteria.client ? client : null} options={clients} find={findClientOptions} />}
        <FilterButtons pending={pending} onClear={clear} />
      </form>

      <Problem id="project-list-problem" message={message} />
      <Count pending={pending} total={total} one={`${criteria.archived ? "archived" : "current"} project`} many={`${criteria.archived ? "archived" : "current"} projects`} page={criteria.page} pages={pages} />

      {rows.length > 0 ? (
        <ul aria-busy={pending} className={cn("mt-3 border-t border-line transition-opacity", pending && "opacity-50")}>
          {rows.map((project) => (
            <li key={project.id} className="border-b border-line py-6">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <div className="min-w-0">
                  <h2 className="font-sans text-body font-medium break-words">
                    <RecordLink href={`/admin/projects/${project.id}`}>{project.name}</RecordLink>
                  </h2>
                  <p className="text-small text-fg-muted">{reference(project.number)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <PriorityBadge priority={project.priority} />
                  <ProjectStatusBadge status={project.status} />
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-small sm:grid-cols-3">
                {clients && <Fact label="Client">{project.client ?? "Internal"}</Fact>}
                <Fact label="Owner">{project.owner}</Fact>
                <Fact label="Start">
                  <Day day={project.startDate} />
                </Fact>
                <Fact label="Target">
                  <Day day={project.targetDate} />
                </Fact>
                <Fact label="Updated">
                  <LocalTime iso={project.updatedAt} />
                </Fact>
                <Fact label="Tasks">
                  <Progress completed={project.completed} total={project.total} />
                  {project.overdue > 0 && <span className="font-medium">{project.overdue} overdue</span>}
                </Fact>
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title={filtered ? "Nothing matches." : criteria.archived ? "Nothing is archived." : "No projects yet."}>
          {filtered ? "Try a different search, or clear the filters." : criteria.archived ? "Projects you archive appear here, and can be restored." : canManage ? "Add the first one to get started." : "Projects appear here once you're part of them."}
        </Empty>
      )}
      <Pages page={criteria.page} pages={pages} pending={pending} goTo={goTo} />
    </div>
  );
}
