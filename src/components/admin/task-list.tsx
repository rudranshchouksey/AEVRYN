"use client";

import { findProjectOptions } from "@/app/admin/projects/actions";
import { findTasks } from "@/app/admin/tasks/actions";
import { Field, Options, Problem } from "@/components/admin/form-field";
import { Count, FilterButtons, Pages } from "@/components/admin/list-parts";
import { RecordPicker } from "@/components/admin/record-picker";
import { TaskRows } from "@/components/admin/task-rows";
import { useServerList } from "@/components/admin/use-server-list";
import { Empty } from "@/components/admin/work-parts";
import type { Option } from "@/lib/server/studio/projects";
import type { TaskList as List } from "@/lib/server/studio/tasks";
import type { Person } from "@/lib/server/studio/work-access";
import { DUE_FILTERS, emptyTaskCriteria, LIMITS, PRIORITIES, TASK_SORTS, TASK_VIEWS, type TaskCriteria, taskListPath } from "@/lib/studio/projects";

export function TaskList({ list: first, assignees, projects, project, canManage }: { list: List; assignees: Person[]; projects: Option[]; project: Option | null; canManage: boolean }) {
  const { list, pending, message, top, formKey, show, goTo, clear } = useServerList<TaskCriteria, List>(first, findTasks, taskListPath, emptyTaskCriteria);
  const { criteria, rows, total, pages } = list;
  const filtered = Boolean(criteria.search || criteria.project || criteria.priority || criteria.assignee || criteria.due || criteria.status !== "open");

  return (
    <div ref={top}>
      <form
        key={formKey}
        method="post"
        role="search"
        aria-label="Tasks"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const value = (name: string) => String(form.get(name) ?? "");
          // The server checks these again.
          show({
            search: value("search").trim(),
            project: value("project"),
            status: value("status") as TaskCriteria["status"],
            priority: value("priority") as TaskCriteria["priority"],
            assignee: value("assignee"),
            due: value("due") as TaskCriteria["due"],
            archived: value("archived") === "yes",
            sort: value("sort") as TaskCriteria["sort"],
            page: 1,
          });
        }}
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <Field name="search" label="Search" className="sm:col-span-2 lg:col-span-3">
          {(props) => <input {...props} type="search" autoComplete="off" maxLength={LIMITS.search} defaultValue={criteria.search} placeholder="Task or project name" />}
        </Field>
        <Field name="status" label="Status">
          {(props) => (
            <select {...props} defaultValue={criteria.status}>
              <Options labels={TASK_VIEWS} />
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
        <Field name="assignee" label="Assigned to">
          {(props) => (
            <select {...props} defaultValue={criteria.assignee}>
              <option value="">Anyone</option>
              <option value="none">Nobody</option>
              {assignees.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field name="due" label="Due">
          {(props) => (
            <select {...props} defaultValue={criteria.due}>
              <option value="">Any time</option>
              <Options labels={DUE_FILTERS} />
            </select>
          )}
        </Field>
        <Field name="sort" label="Sort by">
          {(props) => (
            <select {...props} defaultValue={criteria.sort}>
              <Options labels={TASK_SORTS} />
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
        <RecordPicker name="project" label="Project" many="projects" none="Any" selected={criteria.project ? project : null} options={projects} find={findProjectOptions} className="sm:col-span-2" />
        <FilterButtons pending={pending} onClear={clear} />
      </form>

      <Problem id="task-list-problem" message={message} />
      <h2 className="sr-only">Results</h2>
      <Count pending={pending} total={total} one={criteria.archived ? "archived task" : "task"} many={criteria.archived ? "archived tasks" : "tasks"} page={criteria.page} pages={pages} />

      {rows.length > 0 ? (
        <TaskRows tasks={rows} busy={pending} />
      ) : (
        <Empty title={filtered ? "Nothing matches." : criteria.archived ? "No open tasks are archived." : "No open tasks."}>
          {filtered ? "Try a different search, or clear the filters." : criteria.archived ? "To include completed ones, set Status to Any." : canManage ? "Add one from here, or from a project's page." : "Tasks in your projects appear here."}
        </Empty>
      )}
      <Pages page={criteria.page} pages={pages} pending={pending} goTo={goTo} />
    </div>
  );
}
