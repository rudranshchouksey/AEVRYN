"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { Field } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import type { Option } from "@/lib/server/studio/projects";
import { LIMITS } from "@/lib/studio/projects";

type Found = { data?: Option[]; message?: string };

/**
 * Chooses one record from a list too long to load. It starts with the most
 * recently changed ones, and its search box asks the server for others. Only the
 * choice is sent with the form around it: the search box has no name.
 */
export function RecordPicker({ name, label, many, none, selected = null, options, find, required, optional, error, className }: { name: string; label: string; /** What is searched, such as "clients". */ many: string; /** The empty choice. */ none: string; selected?: Option | null; options: Option[]; find: (form: FormData) => Promise<Found>; required?: boolean; optional?: boolean; error?: string; className?: string }) {
  const text = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState<Option | null>(selected);
  const [found, search, searching] = useActionState<Found, FormData>((_previous, form) => find(form), {});
  const list = found.data ?? options;
  // What is chosen always stays in the list, whatever was searched for.
  const shown = chosen && !list.some(({ id }) => id === chosen.id) ? [chosen, ...list] : list;

  const start = () => {
    const form = new FormData();
    form.set("search", text.current?.value ?? "");
    startTransition(() => search(form));
  };

  return (
    <div className={className}>
      <Field name={name} label={label} required={required} optional={optional} error={error}>
        {(props) => (
          <select {...props} value={chosen?.id ?? ""} onChange={(event) => setChosen(shown.find(({ id }) => id === event.target.value) ?? null)}>
            <option value="">{none}</option>
            {shown.map(({ id, name, hint }) => (
              <option key={id} value={id}>
                {hint ? `${hint} ${name}` : name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <div className="mt-2 flex items-center gap-2">
        <input
          ref={text}
          type="search"
          aria-label={`Search ${many}`}
          placeholder={`Search ${many}`}
          autoComplete="off"
          maxLength={LIMITS.search}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            // Enter would otherwise send the whole form.
            event.preventDefault();
            start();
          }}
          className="min-h-11 w-full min-w-0 rounded-md border border-line-strong bg-canvas px-3 text-small"
        />
        <Button variant="secondary" disabled={searching} onClick={start} aria-label={`Find ${many}`}>
          Find
        </Button>
      </div>
      <p role="status" className="mt-1 min-h-6 text-small text-fg-muted">
        {searching ? "Searching…" : (found.message ?? (found.data ? (found.data.length ? `${found.data.length} added to the list above.` : "Nothing found.") : ""))}
      </p>
    </div>
  );
}
