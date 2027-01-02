# Studio OS: accounts and access

Studio OS is AEVRYN's internal workspace, under `/admin`. This guide covers
logging in, roles, invitations and password resets. Clients are in
`clients.md`, and projects and tasks in `projects.md`. The public site doesn't use
any of it, and builds and runs without its settings.

## Where things are

| Path | What it does |
|---|---|
| `src/app/admin/` | Pages and server actions |
| `src/components/admin/` | Forms and the page frame |
| `src/lib/studio/access.ts` | The roles, the permissions, and who may manage whom |
| `src/lib/server/studio/access.ts` | Who is signed in, and what they may do |
| `src/lib/server/studio/accounts.ts` | Roles, deactivation, logging people out |
| `src/lib/server/studio/invitations.ts`, `password-resets.ts` | The two kinds of secret link |
| `src/lib/server/studio/login-limit.ts` | Limits on logins and links |
| `src/lib/server/studio/audit.ts` | The activity log |
| `prisma/` | Database schema, migrations and seed |

## Set up an environment

Local development and Production share one Neon database on purpose, so a migration,
the seed or an account change made from either one affects both. Node.js 22.18 or
newer is needed for the seed and setup commands.

1. Put `DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in
   `.env` (see `.env.example`). `BETTER_AUTH_URL` is the site's address without a
   path. It must be https everywhere except localhost, and invitation and reset
   links point to it.
2. `npx prisma migrate deploy --config prisma7.config.ts` creates the tables.
3. `npm run db:seed` previews the roles and permissions; `npm run db:seed -- --apply` saves them.
4. `npm run admin:create-first` creates the first Super Admin. Run it yourself in a
   terminal. It refuses once a Super Admin exists.

Never edit a migration that has been applied. Add a new one.

## How access works

- A login lasts 12 hours and is never extended. The cookie holds only a signed
  token. Status, role and permissions are read from the database every time, so a
  change applies to the person's next page or action.
- Every protected page calls `requirePermission()` before reading data. Signed-out
  visitors go to login. People without the permission get HTTP 403.
- Every account change goes through `changeAccounts()`. It checks the permission,
  runs one change at a time, and saves the change with its activity log entry, or
  saves nothing.
- Hiding a button is only a convenience. The server checks again.
- Nobody can change their own account. Only a Super Admin can change, invite or
  reset a Founder or Super Admin. One active Super Admin always remains.

### Adding a page

1. Call `await requirePermission("…")` first, outside any `try/catch` and `<Suspense>`.
2. Don't add a `loading.tsx` above it. Access would still be refused, but with
   status 200 instead of 403.
3. Add its link, with the same permission, in `src/components/admin/admin-shell.tsx`,
   and remove it from `modules.ts`.
4. Check permissions inside every server action too. Anyone can call an action directly.
5. Pass secrets to server actions in `FormData`. Next.js prints plain arguments in
   the development log.

## Common tasks

All are on the Team page (`/admin/users`).

| Task | What happens |
|---|---|
| Invite someone | Creates a link, shown once. It works once and lasts 72 hours. A new one for the same email cancels the old one |
| Change a role | The new role replaces the old one |
| Log out everywhere | Ends all of the person's logins |
| Deactivate | Also ends their logins and cancels their reset link. Accounts are never deleted, so the history stays whole |
| Reactivate | They must log in again |
| Create a reset link | Shown once, works once, lasts 30 minutes. Using it ends all their logins |

No email is sent. Pass links on yourself, privately. A link also stops working if
the person who made it loses the right to make it.

**Keep two Super Admins.** With only one, nobody can create a reset link for that person.

## Limits

Within 15 minutes: 10 logins per visitor, 5 failures per account, and 30 uses of
invitation or reset links per visitor. Visitors are recognised only on Vercel;
elsewhere everyone shares one limit.

## Privacy

- The activity log can only be added to. It never holds passwords, tokens or email
  addresses. IP addresses and failed-login emails are saved as keyed hashes.
- Passwords are hashed. Link tokens are stored only as hashes, and follow the `#`
  in the address, so they don't reach server logs.
- Changing `BETTER_AUTH_SECRET` logs everyone out, and older hashes can no longer
  be matched with new ones.

## If something goes wrong

Studio OS writes short JSON lines to the server log. They name the kind of error,
never its details.

| Event | Meaning |
|---|---|
| `studio.misconfigured` | A setting is missing or invalid. It is named, without its value |
| `studio.login_error`, `studio.account_change_error`, `studio.invitation_…_error`, `studio.reset_…error` | That step failed, usually because the database couldn't be reached |
| `studio.client_change_error`, `studio.client_list_error` | The same, for clients, contacts and notes |
| `studio.work_change_error`, `studio.work_list_error` | The same, for projects, tasks, people and finance |
| `studio.audit_failed` | Something was refused, but the refusal couldn't be recorded |
| `studio.login_limit_cleanup_failed` | Old counters stay a little longer. Harmless |

## Before upgrading Next.js or Better Auth

- The 403 uses `forbidden()` and `experimental.authInterrupts`, which Next.js may
  change. Check that a forbidden page still sends 403.
- Never add a route handler for Better Auth. It would publish sign-up, delete-user
  and about 30 other endpoints.

## Known gaps

- **No automated tests yet.** They are planned for Phase 8. Don't put real client
  data in Studio OS before then.
- **Not yet tried by hand:** the 403 page, Log out everywhere, logging in while
  deactivated and after reactivation, reusing a reset link, and the server's
  refusals when someone goes around the page.
- **Rare timing gap:** a login with the old password in the same moment as a
  password reset could leave that one session open for up to 12 hours. Log out
  everywhere ends it.
- **Old records stay:** expired sessions and unused reset links stop working, but
  nothing deletes them on a schedule.
- **Speed:** account changes take several seconds when the server is far from the database.
