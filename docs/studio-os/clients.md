# Studio OS: clients

Clients and partners share one list, under `/admin/clients`. Each has contacts
and internal notes. Logging in, roles and the access rules are explained in
`authentication.md`. Partners also have their own pages, explained in `people.md`.

**Use made-up data only until the Phase 8 tests are done.** The public website
must never read any of this.

## Where things are

| Path | What it does |
|---|---|
| `src/app/admin/clients/` | Pages, and `actions.ts` with every server action |
| `src/components/admin/client-*.tsx`, `contact-fields.tsx` | The list, forms, contacts and notes |
| `src/components/admin/form-field.tsx`, `confirm-button.tsx` | Form fields, messages and confirmation dialogs |
| `src/lib/studio/clients.ts` | Labels, limits, sort options, and who may delete a note |
| `src/lib/server/studio/client-input.ts` | Checks everything the browser sends |
| `src/lib/server/studio/clients.ts` | Reading and changing clients, and `changeClients()` |
| `src/lib/server/studio/client-contacts.ts`, `client-notes.ts` | Changing contacts and notes |

## Pages

| Address | Permission | What it shows |
|---|---|---|
| `/admin/clients` | `clients.view` | The list |
| `/admin/clients/new` | `clients.manage` | Add a client, with an optional main contact |
| `/admin/clients/[id]` | `clients.view` | Details, contacts and notes |
| `/admin/clients/[id]/edit` | `clients.manage` | Edit the details. An archived client opens its page instead |

An id that doesn't exist gets a 404, and a missing permission a 403.

## Who can do what

| Role | See clients, contacts and notes | Add and change them |
|---|---|---|
| Super Admin, Founder, Project Manager | Yes | Yes |
| Finance Manager | Yes | No |
| Team Member, Content Manager | No | No |

People delete their own notes. Founders and Super Admins can delete any note. Both
need `clients.manage`, so someone who loses it can no longer delete their old notes.

## Clients

- **Stage** is Lead, Active or Past. Anyone with `clients.manage` can move a client
  to any stage.
- **Owner** is the team member who looks after them. A new owner needs an active
  account that can see clients. Someone deactivated later stays as the owner until
  it's changed.
- **Archiving** takes a client out of the main list. They can't be edited or added to
  until restored. Contacts and notes can still be deleted, for privacy. Clients
  are never deleted.

### The list

The server does all searching, filtering, sorting and paging, 25 at a time. It
loads the main contact's name, but no other contacts and no notes.

- Search looks in client and contact names.
- Filters, sorting and the page number are in the address. **The search text isn't**,
  because addresses end up in logs and browser history. Opening a client and going
  back therefore clears a search, but keeps the filters.

## Contacts

Only the name is required. Deleting a contact is permanent, because these are other
people's personal details.

`Client.primaryContactId` holds the main contact, so there can be only one. The
database can't check that the contact belongs to that client, so `setPrimaryContact()`
does, in the same transaction that saves it. Deleting the main contact empties it.

## Notes

Notes are shown oldest first. The newest 50 load, and **Show older notes** loads 50
more, up to 1,000. They can't be edited.

## How a change is saved

Every change goes through `changeClients()`, which follows the same rules as
`changeAccounts()` but doesn't take its lock. In one transaction it:

1. Reads the person's access again, and checks `clients.manage`.
2. Locks the client's row with `lockClient()`, so changes to one client run one at a time.
3. Finds a contact or note by its own id **and** its client's id, so an id from
   another client is treated as missing.
4. Makes the change and adds the activity log entry. If either fails, neither is saved.

Refusals are recorded too.

### Two people editing at once

Clients and contacts have a `version`. A form sends the number it was opened with,
and the update runs only where the id and that version still match, then adds one.
Otherwise nothing is saved and the person is asked to reload. Forms keep the number
they opened with even if the page refreshes behind them.

Deleting a contact also stops if it became, or stopped being, the main contact since
the page loaded. Archiving, restoring and choosing a main contact use the client's version.

### Adding a server action

1. Check the input in `client-input.ts`. Send names, details and note text in
   `FormData`: Next.js prints plain arguments in the development log.
2. Make the change inside `changeClients()`, and call `lockClient()` first.
3. Call `audit()` with ids and field names only.

## Activity log

`client.created`, `client.updated`, `client.archived`, `client.restored`,
`client.primary_contact_changed`, `contact.created`, `contact.updated`,
`contact.deleted`, `client_note.created` and `client_note.deleted`.

An entry holds who, what, the record's id, when, and the names of changed fields. It
also has the keyed IP hash every entry has. `audit.ts` keeps only field names from a
fixed list, so names, contact details and note text can't be saved there.

## Database

It needs the `clients`, `contacts` and `client_notes` tables from the migration
`20270102190000_clients`, and the `clients.manage` permission from the seed.

Each step affects the shared database and needs its own approval. Do both **before**
merging this code:

1. `npx prisma migrate status --config prisma7.config.ts` shows whether the migration
   is waiting. `npx prisma migrate deploy --config prisma7.config.ts` applies it.
2. `npm run db:seed` previews the permissions. `npm run db:seed -- --apply` saves them.

Without the migration, the Clients page fails. Without the seed, nobody can add or
change clients, and the Team page doesn't offer the Super Admin, Founder or Project
Manager roles.

## Known gaps

- **Not tested yet.** Automated tests are planned for Phase 8.
- **Loading:** there is no `loading.tsx`, because it would turn the 403 and 404 into
  200. Buttons, the list and client links show their own progress instead.
- **Large lists:** search has no special index. It suits thousands of clients, not
  hundreds of thousands.
