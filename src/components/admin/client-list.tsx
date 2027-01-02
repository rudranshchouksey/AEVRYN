"use client";

import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useRef, useState, useTransition } from "react";
import { findClients, type FindResult } from "@/app/admin/clients/actions";
import { StageBadge } from "@/components/admin/client-badges";
import { Field, Options, Problem } from "@/components/admin/form-field";
import { LocalTime } from "@/components/admin/local-time";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { ClientList as List, Person } from "@/lib/server/studio/clients";
import { type ClientCriteria, clientListPath, emptyCriteria, KINDS, LIMITS, RELATIONSHIPS, SORTS, STAGES } from "@/lib/studio/clients";

const toForm = ({ archived, page, ...rest }: ClientCriteria) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(rest)) form.set(name, value);
  form.set("archived", archived ? "yes" : "");
  form.set("page", String(page));
  return form;
};

const isFiltered = ({ search, relationship, stage, owner }: ClientCriteria) => Boolean(search || relationship || stage || owner);

/**
 * The client list. The server does all searching, filtering, sorting and paging.
 * Filters are part of the address, so Back and bookmarks work. A search isn't:
 * it is sent in a form, because addresses end up in logs and browser history.
 */
export function ClientList({ list, owners, canManage }: { list: List; owners: Person[]; canManage: boolean }) {
  const router = useRouter();
  const top = useRef<HTMLDivElement>(null);
  const [formKey, setFormKey] = useState(0);
  // The last result holds names, so it is not sent back to the server. Null ends the search.
  const [found, find, finding] = useActionState<FindResult, FormData | null>(async (previous, form) => {
    if (!form) return {};
    const next = await findClients(form);
    return next.list ? next : { ...next, list: previous.list };
  }, {});
  const [moving, startMoving] = useTransition();
  const pending = finding || moving;
  const { criteria, clients, total, pages } = found.list ?? list;

  const show = (next: ClientCriteria) => {
    if (next.search) return startTransition(() => find(toForm(next)));
    startMoving(() => {
      find(null);
      router.push(clientListPath(next));
    });
  };
  const goTo = (page: number) => {
    top.current?.scrollIntoView();
    show({ ...criteria, page });
  };

  return (
    <div ref={top}>
      <form
        key={formKey}
        method="post"
        role="search"
        aria-label="Clients"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const value = (name: string) => String(form.get(name) ?? "");
          // The server checks these again.
          show({
            search: value("search").trim(),
            relationship: value("relationship") as ClientCriteria["relationship"],
            stage: value("stage") as ClientCriteria["stage"],
            owner: value("owner"),
            archived: value("archived") === "yes",
            sort: value("sort") as ClientCriteria["sort"],
            page: 1,
          });
        }}
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <Field name="search" label="Search" className="sm:col-span-2 lg:col-span-3">
          {(props) => <input {...props} type="search" autoComplete="off" maxLength={LIMITS.search} defaultValue={criteria.search} placeholder="Client or contact name" />}
        </Field>
        <Field name="relationship" label="Relationship">
          {(props) => (
            <select {...props} defaultValue={criteria.relationship}>
              <option value="">Any</option>
              <Options labels={RELATIONSHIPS} />
            </select>
          )}
        </Field>
        <Field name="stage" label="Stage">
          {(props) => (
            <select {...props} defaultValue={criteria.stage}>
              <option value="">Any</option>
              <Options labels={STAGES} />
            </select>
          )}
        </Field>
        <Field name="owner" label="Owner">
          {(props) => (
            <select {...props} defaultValue={criteria.owner}>
              <option value="">Anyone</option>
              <option value="none">No owner</option>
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
              <Options labels={SORTS} />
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
        <div className="flex flex-wrap items-end gap-3">
          <Button type="submit" disabled={pending}>
            Apply
          </Button>
          <Button
            variant="secondary"
            disabled={pending}
            onClick={() => {
              setFormKey((key) => key + 1);
              show(emptyCriteria);
            }}
          >
            Clear
          </Button>
        </div>
      </form>

      <Problem id="client-list-problem" message={pending ? undefined : found.message} />
      <p role="status" className="mt-8 text-small text-fg-muted">
        {pending ? "Loading…" : `${total} ${criteria.archived ? "archived" : "current"} ${total === 1 ? "record" : "records"}${isFiltered(criteria) ? " found" : ""}${pages > 1 ? `, page ${criteria.page} of ${pages}` : ""}`}
      </p>

      {clients.length > 0 ? (
        <ul aria-busy={pending} className={cn("mt-3 border-t border-line transition-opacity", pending && "opacity-50")}>
          {clients.map((client) => (
            <li key={client.id} className="border-b border-line py-6">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <h2 className="min-w-0 font-sans text-body font-medium break-words">
                  <Link href={`/admin/clients/${client.id}`} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
                    {client.name}
                    <Opening />
                  </Link>
                </h2>
                <StageBadge stage={client.stage} />
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3 text-small sm:grid-cols-4">
                <Fact label="Type">
                  {RELATIONSHIPS[client.relationship]}, {KINDS[client.kind].toLowerCase()}
                </Fact>
                <Fact label="Owner">{client.owner ?? "No owner"}</Fact>
                <Fact label="Main contact">{client.primaryContact ?? "None"}</Fact>
                <Fact label="Updated">
                  <LocalTime iso={client.updatedAt} />
                </Fact>
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 border-y border-line py-12">
          <p className="font-medium">{isFiltered(criteria) ? "Nothing matches." : criteria.archived ? "Nothing is archived." : "No clients or partners yet."}</p>
          <p className="mt-1 text-fg-muted">
            {isFiltered(criteria) ? "Try a different search, or clear the filters." : criteria.archived ? "Clients you archive appear here, and can be restored." : canManage ? "Add the first one to get started." : "They appear here once someone adds them."}
          </p>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center gap-3">
          <Button variant="secondary" disabled={pending || criteria.page <= 1} onClick={() => goTo(criteria.page - 1)}>
            Previous
          </Button>
          <Button variant="secondary" disabled={pending || criteria.page >= pages} onClick={() => goTo(criteria.page + 1)}>
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}

/** Shown while a client's page loads. A loading.tsx would do this too, but would break the 403 and 404 statuses. */
function Opening() {
  const { pending } = useLinkStatus();
  return <span className={cn("ml-3 text-small text-fg-muted", !pending && "invisible")}>{pending ? "Opening…" : ""}</span>;
}
