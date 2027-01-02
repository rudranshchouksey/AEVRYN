# Studio OS: finance

Invoices, payments received, expenses, project budgets and reports, under
`/admin/finance`. It records what people enter. It isn't accounting software: it moves
no money, sends nothing to clients and doesn't decide tax.

**This is internal billing only. It doesn't produce GST tax invoices**, and nothing here
should be presented as one. Registration numbers, addresses and service codes aren't
recorded, and nothing has been checked against GST rules. Supporting formal GST invoices
needs requirements approved by an accountant first. The invoice pages say this too.

**Use made-up data only until the Phase 8 tests are done.** The public website must
never read any of this.

## Where things are

| Path | What it does |
|---|---|
| `src/app/admin/finance/` | Pages, and `actions.ts` with every server action |
| `src/components/admin/finance-*.tsx`, `invoice-*.tsx`, `expense-form.tsx`, `project-money.tsx` | Tables, lists and forms |
| `src/lib/studio/money.ts` | Currencies, exact amounts and invoice totals |
| `src/lib/studio/finance.ts` | Labels, limits, financial years and invoice numbers |
| `src/lib/server/studio/finance-input.ts` | Checks everything the browser sends |
| `src/lib/server/studio/invoices.ts`, `expenses.ts` | Reading and changing |
| `src/lib/server/studio/finance.ts` | Totals, reports and budgets |

## Who can do what

Super Admins, Founders and Finance Managers can see and change everything here. Project
Managers, Team Members and Content Managers see nothing, not even on their own projects.

| Permission | Allows |
|---|---|
| `finance.view` | The overview, and Money on a project's page |
| `budgets.manage` | Setting a project's budget |
| `invoices.view`, `invoices.manage` | Seeing invoices and payments; writing, issuing, cancelling and archiving |
| `payments.record` | Recording and voiding payments |
| `expenses.view`, `expenses.manage` | Seeing expenses; adding, changing and archiving |
| `reports.view` | Reports |

## Money

- **INR, USD, EUR and GBP.** Each invoice, expense and budget has one currency.
  Currencies are never added together or converted.
- **No floating point.** Amounts are `numeric(14,2)` in the database, text in forms and
  whole hundredths (`BigInt`) in calculations. Amounts with commas are refused.
- **The server works out every total.** The form shows a preview, which is never sent.
- Rounding: each line to two places, then the tax once. Exact halves go up.

## Invoices

Subtotal = each quantity × unit price, added up. Discount is an amount taken off the
subtotal. Tax is one optional name and percentage of what remains. Nobody has built in
any tax rule: whoever writes the invoice enters the rate.

| Status | Means |
|---|---|
| Draft | Can be edited. No number, counts towards nothing |
| Issued | Nothing paid, not yet due |
| Partially paid | Some paid, not yet due |
| Overdue | The due date has passed and something is still owed, even if part is paid |
| Paid | Paid in full |
| Cancelled | Keeps its number, counts towards nothing |

Only Draft, Issued and Cancelled are stored. The others are worked out from payments and
today's date in `BUSINESS_TIME_ZONE`, so they can't go out of date.

- **Number:** `AEV/2026-27/0001`, by the financial year of the invoice date: 31 March is
  the last day of one year and 1 April the first of the next. It's given when the invoice
  is issued, and never changes or repeats.
- **Backdating is allowed**, into earlier financial years too. The invoice then gets the
  next number of the year it's dated in, so numbers follow the order of issuing, not the
  dates. The times it was really written and issued are saved separately, shown on its
  page, and can't be set by anyone. It can add to the totals of a year that has ended.
- An invoice dated in the future can't be issued until that day.
- **After issuing**, nothing can be edited. To correct one, cancel it and write another.
  The client's name is kept as it was that day.
- **Cancelling** needs a reason, is refused while it has payments, and can't be undone. The
  invoice, its number and the reason stay visible. It stops counting in every total, those
  of past months included.
- **Archiving** is for drafts and cancelled invoices. Nothing is deleted.
- A project can be billed only to its own client. That is checked when a draft is saved and
  when it is issued. After that, the project's client can never be changed, even if the
  invoice is cancelled (see `projects.md`).
- **An invoice can't be issued to an archived client.** Their row is held while it's issued,
  so they can't be archived at the same moment. Archiving a client later changes nothing on
  their issued invoices, which can still be opened, paid and cancelled.

## Payments received

A payment can't be more than what's left, or dated in the future. Payments can't be
edited or deleted: **void** one recorded by mistake. That needs a reason. The payment stays
visible with its amount, reference and the reason, but no longer counts. There is no
record of refunds.

Recording one raises the invoice's version, so sending a form twice can't record it
twice, and two people can't pay more than is owed.

## Expenses

Amounts include any tax. An expense is paid once it has a payment date, overdue when its
due date has passed, and otherwise unpaid. Part payments aren't supported. Archiving one
takes it out of every total.

**A paid expense can't be edited at all**, not even its notes or receipt. Saving the payment
date is the last edit, so check the rest first. To correct one, archive it and add a new
one. The original stays as it was. The receipt is a text, such as a file name, until uploads
arrive in Phase 6.

**Adding one twice by accident is prevented.** The form chooses the new expense's id on the
first try and sends the same one on every retry, and the database can hold an id only once.
A retry opens the expense already saved. Equal expenses entered in separate forms are both
kept. Reloading the page starts a new form, so check the list first in that case.

**For Phase 6: files on paid expenses.** Attachments should be a separate table that points
to the expense, with their own actions and activity log entries. Adding or removing one
must never write to `expenses` or go through `updateExpense()`, so the amount, currency,
payee, dates and every other saved detail of a paid expense stay as they are. The text in
`receipt` stays locked too. Nothing for this is built yet.

## What the totals count

| Total | Counts | Dated by |
|---|---|---|
| Invoiced | Issued invoices, with tax | Invoice date |
| Received | Payments that aren't voided | Date received |
| Expenses | Expenses that aren't archived, paid or not | Expense date |
| This financial year so far | The three above, from 1 April up to today | As above |
| Left to pay | Invoiced less received, per invoice | Now |

An expense dated after today isn't in this year's totals until that day. Reports include it
only when the chosen dates reach it. A project's Money section counts every date.

Invoiced and Received are shown separately and never mixed. "Invoiced less expenses"
isn't profit: it includes tax, and leaves out salaries and time. Project totals cover
only what is linked to that project.

A project has no budget until someone sets one. It's compared only with expenses in the
same currency. **Every change is kept** in `budget_changes`: the old and new amount and
currency, who and when. That covers setting, changing and removing it. The Money section
shows them all, to people with `finance.view`. Nothing in the code changes or deletes
those rows. Each change has the project's next number, which is also what the form sends
back, so an old form can't overwrite a newer budget, even after a removal. The database adds everything up each time, and no totals are stored
except each invoice's own.

## Saving and history

Changes go through `changeWork()`, as in `projects.md`, with the invoice, expense or
project locked. Actions recorded: `invoice.*`, `payment.*`, `expense.*` and `budget.*`,
with ids and the names of changed fields. Amounts and payment references never go in the
activity log, and neither do reasons for cancelling or voiding: those are kept on the
invoice and payment, for people with `invoices.view`. Never enter card or bank account numbers anywhere.

## Database

| Table | Holds | Links to |
|---|---|---|
| `invoices`, `invoice_lines` | Invoices | A client, a project (optional) and who wrote it |
| `invoice_counters` | The last number used in each year | |
| `payments` | Payments received | An invoice and who recorded it |
| `expenses` | Expenses | A project (optional) and who added it |
| `project_budgets` | One budget for each project | A project |
| `budget_changes` | Every budget a project has had | A project and who changed it |

The database itself refuses totals that don't add up, amounts of zero or less, issued
invoices without a number, repeated numbers, cancelled invoices and voided payments
without a reason, and deleting anything these link to.

## Setting it up

This needs two migrations, which also cover `people.md`, and 12 new permissions from the
seed. Each step affects the shared database and needs its own approval. Do all of it
**before** merging this code, the migrations first:

- `20270102230000_people_and_finance` adds the tables.
- `20270103000000_financial_controls` adds the two history tables, the reasons, and the
  mark for removed collaborators. It changes tables from the first one, so it must run
  second. `migrate deploy` applies both, in that order.

1. `npx prisma migrate status --config prisma7.config.ts` shows what is waiting.
   `npx prisma migrate deploy --config prisma7.config.ts` applies it.
2. `npm run db:seed` previews the permissions. `npm run db:seed -- --apply` saves them.

Without the migrations, the Team page and some project pages fail as well as the new
ones. Without the seed, the new pages are hidden from everyone.

## Known gaps

- **Not tested yet.** Automated tests are planned for Phase 8.
- **No document:** an invoice can't be downloaded, printed as a formal invoice or emailed,
  and isn't a GST tax invoice, as explained at the top.
- No refunds, credit notes, part-paid expenses, recurring invoices or currency conversion.
- **Loading:** there is no `loading.tsx`, for the reason given in `clients.md`.
