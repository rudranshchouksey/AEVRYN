# Studio OS: projects and tasks

Projects are under `/admin/projects`, and tasks under `/admin/tasks`. Every task
belongs to one project. A project can belong to a client from `clients.md`, or to
nobody when it's AEVRYN's own work. Logging in and roles are in `authentication.md`.
Partners and creators on a project are in `people.md`, and its money in `finance.md`.

**Use made-up data only until the Phase 8 tests are done.** The public website must
never read any of this. Its own project list, `src/content/projects.ts`, is separate.

## Where things are

| Path | What it does |
|---|---|
| `src/app/admin/projects/`, `src/app/admin/tasks/` | Pages, and an `actions.ts` each with the server actions |
| `src/components/admin/project-*.tsx`, `task-*.tsx` | Lists, forms and history |
| `src/components/admin/work-badges.tsx`, `work-parts.tsx` | Badges, progress, dates, breadcrumbs |
| `src/components/admin/record-picker.tsx` | Chooses a client or project by searching the server |
| `src/components/admin/use-server-list.ts` | Searching, filtering and paging for both lists |
| `src/lib/studio/projects.ts` | Labels, limits, and which status can follow which |
| `src/lib/server/studio/work-input.ts` | Checks everything the browser sends |
| `src/lib/server/studio/work-access.ts` | Who sees which project, `changeWork()` and `lockProject()` |
| `src/lib/server/studio/projects.ts`, `tasks.ts` | Reading and changing projects and tasks |
| `src/lib/server/studio/work-results.ts` | The messages that actions answer with |

## Pages

| Address | Permission | What it shows |
|---|---|---|
| `/admin/projects` | `projects.view` | The list |
| `/admin/projects/new` | `projects.manage` | Add a project |
| `/admin/projects/[id]` | `projects.view` | Details, progress, next tasks and history |
| `/admin/projects/[id]/edit` | `projects.manage` | Edit. An archived project opens its page instead |
| `/admin/projects/[id]/tasks/new` | `tasks.manage` | Add a task to this project |
| `/admin/tasks` | `tasks.view` | The list |
| `/admin/tasks/mine` | `tasks.view` | The person's own tasks |
| `/admin/tasks/new` | `tasks.manage` | Choose a project, then add a task to it |
| `/admin/tasks/[id]` | `tasks.view` | One task |
| `/admin/tasks/[id]/edit` | `tasks.manage` | Edit. A task that can't be changed opens its page instead |

A missing permission gets a 403. A project or task the person can't see gets a 404,
the same as one that doesn't exist.

## Who can do what

| Role | Sees | Changes |
|---|---|---|
| Super Admin, Founder, Project Manager | Every project and task | Everything |
| Finance Manager | Every project and task | Nothing, except the status of tasks assigned to them |
| Team Member, Content Manager | Projects they own or are members of, and all tasks in those | The status of tasks assigned to them |

`projects.view` and `tasks.view` open the pages. `projects.view_all` shows every
project instead of only the person's own. `projects.manage` and `tasks.manage` allow
changes. Client names also need `clients.view`, so Team Members and Content Managers
never see which client a project is for.

## Projects

- **Reference**, such as PRJ-0012, comes from the database and is never reused.
  Numbers can have gaps.
- **Owner and members** need an active account with `projects.view` when they are
  chosen. Someone deactivated later stays, and so do their tasks.
- Someone with unfinished tasks in a project can't be removed from it until those
  tasks are given to someone else.
- **The client can never be changed once the project has had an invoice issued.** Cancelling
  the invoice doesn't unlock it. Drafts don't count. The server checks this while holding
  the project's row, which issuing an invoice also holds, so the two can't happen at once.
  Everything else can still be edited. If the client was wrong, cancel the invoice and
  start a new project.
- **Archiving** makes a project and its tasks read-only and takes them out of the
  normal lists. Projects are never deleted.

### Status

| From | Can go to |
|---|---|
| Planning | Not started, In progress, On hold, Cancelled |
| Not started | Planning, In progress, On hold, Cancelled |
| In progress | On hold, Completed, Cancelled |
| On hold | Planning, Not started, In progress, Cancelled |
| Completed | In progress |
| Cancelled | Planning |

New projects start as Planning, Not started or In progress. A project can be completed
only when none of its tasks are unfinished. Completing it records the time, and
reopening it empties that. Tasks can't change while a project is completed or cancelled.

## Tasks

- **The assignee** must be the project's owner or a member, with an active account
  and `tasks.view`.
- A task never moves to another project.
- **Archiving** takes a task out of the normal lists and out of its project's progress.
  Tasks are never deleted. Restoring one needs an open project.
- **If the assignee has left the project**, a task that becomes unfinished again, by
  being reopened or restored, becomes unassigned.
- **My tasks** shows up to 100 unfinished tasks by due date, and up to 10 completed in
  the last 14 days.

### Status

| From | Can go to |
|---|---|
| To do | In progress, Blocked, Completed |
| In progress | To do, In review, Blocked, Completed |
| In review | In progress, Blocked, Completed |
| Blocked | To do, In progress |
| Completed | To do, In progress |

New tasks start as To do, In progress or Blocked. Completing a task records the time,
and reopening it empties that.

## Progress

Progress is completed tasks ÷ all tasks × 100, rounded down, without archived tasks.
A project without tasks shows "No tasks yet" instead of a percentage. It's counted in
the database each time and never stored.

A task is **overdue** when its due date has passed, it isn't completed or archived,
and its project is still going. Due dates are plain dates, the same for everyone. The
day ends at midnight in `BUSINESS_TIME_ZONE` (`Asia/Kolkata`, in
`src/lib/studio/projects.ts`), wherever the reader is. Times such as Updated are shown
in each reader's own time zone.

## The lists

The server does all searching, filtering, sorting and paging, 25 at a time. Filters
are in the address, but the search text isn't: addresses end up in logs and browser
history.

- Project search looks in names, references and, for people who see clients, client names.
- Task search looks in task and project names.
- Tasks of an archived project appear only when the list is filtered to that project.
  Its page links there.
- The Tasks list starts with open tasks: unfinished, in a project that is still going.

## How a change is saved

Every change goes through `changeWork()`, which follows the same rules as
`changeClients()`. In one transaction it:

1. Reads the person's access again, and checks the permission.
2. Locks the project's row with `lockProject()`, which also checks that the person can
   see it. Changes to one project and its tasks therefore run one at a time.
3. Checks the change against the project as it is now.
4. Saves it together with its activity log entries. If either fails, neither is saved.

Refusals are recorded too. Projects and tasks have a `version`, which works as
described in `clients.md`: saving over someone else's change is refused, and the
person is asked to reload. Changing members raises the project's version. Changing a
task doesn't.

## Server actions

| File | Actions |
|---|---|
| `src/app/admin/projects/actions.ts` | `findProjects`, `findClientOptions`, `findProjectOptions`, `findOpenProjectOptions`, `createProject`, `updateProject`, `setProjectArchived` |
| `src/app/admin/tasks/actions.ts` | `findTasks`, `createTask`, `updateTask`, `setTaskStatus`, `setTaskArchived` |

To add one, check its input in `work-input.ts`, make the change inside `changeWork()`
with `lockProject()` first, and call `audit()` with ids and field names only.

## Activity log

`project.created`, `project.updated`, `project.status_changed`, `project.owner_changed`,
`project.member_added`, `project.member_removed`, `project.archived`,
`project.restored`, `task.created`, `task.updated`, `task.status_changed`,
`task.priority_changed`, `task.assigned`, `task.archived` and `task.restored`.

Entries hold who, what, when, the record's id, the names of changed fields and the
keyed IP hash. They never hold values. One save can add several entries. A project's
History shows the latest 20 for it, its tasks and its collaborators (see `people.md`),
without refusals. Task titles there
are the current ones.

## Database

| Table | Holds | Links to |
|---|---|---|
| `projects` | Projects | A client (optional), its owner and its creator |
| `project_members` | Who works on a project, besides its owner | A project and a person |
| `tasks` | Tasks | A project, an assignee (optional) and its creator |

The database refuses to delete anything these link to. It also checks that dates are
in order, and that the completion time is set exactly when the status is Completed.

This needs the migration `20270102210000_projects_and_tasks`, and four permissions
from the seed: `projects.view_all`, `projects.manage`, `tasks.view` and
`tasks.manage`. Each step affects the shared database and needs its own approval. Do
both **before** merging this code, the migration first:

1. `npx prisma migrate status --config prisma7.config.ts` shows whether it's waiting.
   `npx prisma migrate deploy --config prisma7.config.ts` applies it.
2. `npm run db:seed` previews the permissions. `npm run db:seed -- --apply` saves them.

Without the migration, the Projects pages fail. Without the seed, Tasks is hidden,
nobody can add projects, people see only their own, and the Team page offers no roles
for invitations or role changes.

## Known gaps

- **Not tested yet.** Automated tests are planned for Phase 8.
- **Loading:** there is no `loading.tsx`, for the reason given in `clients.md`.
- **No notifications:** nobody is told when they're given a task. It appears in My tasks.
- **Large lists:** search has no special index, as in `clients.md`.
