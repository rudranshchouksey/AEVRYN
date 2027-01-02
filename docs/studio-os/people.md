# Studio OS: team, partners and creators

Who AEVRYN works with, and on which projects. Logging in and roles are in
`authentication.md`, clients in `clients.md` and projects in `projects.md`.

**Use made-up data only until the Phase 8 tests are done.** The public website must
never read any of this.

## Where things are

| Path | What it does |
|---|---|
| `src/app/admin/partners/`, `creators/` | Pages, and an `actions.ts` each |
| `src/app/admin/users/[id]/`, `users/profile-actions.ts` | A team member's page and work details |
| `src/app/admin/projects/collaboration-actions.ts` | Partners and creators on a project |
| `src/components/admin/people-*.tsx`, `collaborat*.tsx` | Lists, forms and project links |
| `src/components/admin/filter-list.tsx`, `record-form.tsx`, `inputs.tsx` | The list and form that people and finance share |
| `src/lib/studio/people.ts` | Labels, limits and sort options |
| `src/lib/server/studio/people-input.ts` | Checks everything the browser sends |
| `src/lib/server/studio/team.ts`, `partners.ts`, `creators.ts`, `collaborations.ts` | Reading and changing |

## Who can do what

| Role | Team details | Partners | Creators | Link them to projects |
|---|---|---|---|---|
| Super Admin, Founder | See and change | See and change | See and change | Yes |
| Project Manager | See | See and change | See and change | Yes |
| Finance Manager | No | See | See | No |
| Content Manager | No | No | See | No |
| Team Member | No | No | No | No |

Permissions: `users.view` and `users.manage` for team details, `partners.view`,
`partners.manage`, `creators.view` and `creators.manage`. Linking needs
`projects.manage`, and permission to see that kind of collaborator.

- A Founder can't change the details of another Founder or a Super Admin, the same as
  for accounts. People with `users.manage` can also change their own.
- **Internal notes** on a team member are read only for people with `users.manage`, and
  on a creator only with `creators.manage`. Notes on a partner are client notes, so
  everyone with `clients.view` sees them.

## Team

There is no second list of people. A profile adds job title, department,
responsibilities, work phone, joining date, a short text and notes to an account. Name,
email, role and status belong to the account. The member's page also shows their
projects and open tasks, as far as the reader can see those.

## Partners

**A partner is a client record whose relationship is Partner**, plus a profile with
category, services, location and a start date. So one organisation is never entered
twice, and both pages show the same contacts, notes and status.

- To make an existing client a partner, change its relationship on the client's edit
  page. Changing it back takes it off the Partners list. The profile and project links
  stay.
- Changing contacts and notes, and archiving, also need `clients.manage`.
- Names aren't checked for duplicates. Search before adding one.

## Creators

Status is Prospect, Active or Past, and availability is set by hand. Links must
be web addresses, up to ten. Archived creators are read-only until restored, and
creators are never deleted.

## On a project

Each partner or creator can be on a project once, with a few words on what they do.

- **End** is for when their part is over. They stay listed, marked as ended.
- **Resume** brings them back. The end date it replaces is kept.
- **Remove** is for someone added by mistake. They leave the lists, but nothing is
  deleted. Adding them again later brings back the same link.

Each of these also adds a row to `collaboration_events`, in the same transaction: what
happened, what the person did on the project at the time, the end date that applied, who
made the change and when. Nothing in the code changes or deletes those rows. They appear
in the project's **History** with the collaborator's current name, and only for people who
can see the project and that kind of collaborator. None of these steps work on an
archived project.

## Saving, history and the database

Every change goes through `changeWork()`, as in `projects.md`. Actions recorded:
`team_profile.updated`, `partner.*`, `creator.*` and `collaboration.*`, with the names of
changed fields but never their values.

| Table | Holds | Links to |
|---|---|---|
| `team_profiles` | Work details | An account |
| `partner_profiles` | Partner details | A client |
| `creators` | Creators | |
| `collaborations` | Who is on which project | A project, and either a partner or a creator |
| `collaboration_events` | Everything that happened to those links | A collaboration and who did it |

The migrations and permissions are shared with finance. See "Setting it up" in
`finance.md`.

## Known gaps

- **Not tested yet.** Automated tests are planned for Phase 8.
- **Partner history** starts with what was recorded for the client, and names changed
  fields without their old values.
- Profile photos and files wait for Phase 6.
