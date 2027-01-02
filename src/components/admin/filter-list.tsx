"use client";

import type { ReactNode } from "react";
import { Field, Options, Problem } from "@/components/admin/form-field";
import { Count, FilterButtons, Pages } from "@/components/admin/list-parts";
import { RecordPicker } from "@/components/admin/record-picker";
import { useServerList } from "@/components/admin/use-server-list";
import { Empty } from "@/components/admin/work-parts";
import { cn } from "@/lib/cn";
import type { Option } from "@/lib/server/studio/projects";
import { LIMITS, toText } from "@/lib/studio/projects";

type Criteria = { search: string; archived: boolean; page: number; sort: string };
type Picker = { name: string; label: string; many: string; selected: Option | null; options: Option[]; find: (form: FormData) => Promise<{ data?: Option[]; message?: string }> };

/** A searchable list with filters and pages, all done by the server. Each kind of record supplies its filters and its row. */
export function FilterList<C extends Criteria & Record<string, string | number | boolean>, R extends { id: string }>({ first, find, pathFor, defaults, label, many, searchHint, filters, sorts, pickers = [], none, row }: {
  first: { criteria: C; rows: R[]; total: number; pages: number };
  find: (form: FormData) => Promise<{ data?: { criteria: C; rows: R[]; total: number; pages: number }; message?: string }>;
  pathFor: (criteria: C) => string;
  defaults: C;
  /** One and several of them, such as "invoice" and "invoices". */
  label: string;
  many: string;
  searchHint: string;
  filters: { name: string; label: string; options: Record<string, string> }[];
  sorts: Record<string, string>;
  pickers?: Picker[];
  /** What to say while there are none at all. */
  none: string;
  row: (item: R) => ReactNode;
}) {
  const { list, pending, message, top, formKey, show, goTo, clear } = useServerList(first, find, pathFor, defaults);
  const { criteria, rows, total, pages } = list;
  const filtered = Object.keys(defaults).some((name) => !["archived", "sort", "page"].includes(name) && criteria[name] !== defaults[name]);
  const kept = criteria.archived ? "archived " : "";

  return (
    <div ref={top}>
      <form
        key={formKey}
        method="post"
        role="search"
        aria-label={many}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const values = Object.fromEntries(Object.keys(defaults).map((name) => [name, String(form.get(name) ?? "").trim()]));
          // The server checks these again.
          show({ ...values, archived: values.archived === "yes", page: 1 } as unknown as C);
        }}
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <Field name="search" label="Search" className="sm:col-span-2 lg:col-span-3">
          {(props) => <input {...props} type="search" autoComplete="off" maxLength={LIMITS.search} defaultValue={criteria.search} placeholder={searchHint} />}
        </Field>
        {filters.map(({ name, label, options }) => (
          <Field key={name} name={name} label={label}>
            {(props) => (
              <select {...props} defaultValue={toText(criteria[name])}>
                <option value="">Any</option>
                <Options labels={options} />
              </select>
            )}
          </Field>
        ))}
        <Field name="sort" label="Sort by">
          {(props) => (
            <select {...props} defaultValue={criteria.sort}>
              <Options labels={sorts} />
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
        {pickers.map(({ name, selected, ...picker }) => (
          <RecordPicker key={name} name={name} {...picker} none="Any" selected={criteria[name] ? selected : null} />
        ))}
        <FilterButtons pending={pending} onClear={clear} />
      </form>

      <Problem id={`${label.replace(/\W+/g, "-")}-list-problem`} message={message} />
      <Count pending={pending} total={total} one={kept + label} many={kept + many} page={criteria.page} pages={pages} />
      {rows.length > 0 ? (
        <ul aria-busy={pending} className={cn("mt-3 border-t border-line transition-opacity", pending && "opacity-50")}>
          {rows.map((item) => (
            <li key={item.id} className="border-b border-line py-6">
              {row(item)}
            </li>
          ))}
        </ul>
      ) : (
        <Empty title={filtered ? "Nothing matches." : criteria.archived ? "Nothing is archived." : `No ${many} yet.`}>{filtered ? "Try a different search, or clear the filters." : criteria.archived ? "What you archive appears here, and can be restored." : none}</Empty>
      )}
      <Pages page={criteria.page} pages={pages} pending={pending} goTo={goTo} />
    </div>
  );
}
