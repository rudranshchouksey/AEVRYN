"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useRef, useState, useTransition } from "react";
import { toText } from "@/lib/studio/projects";

type Criteria = { search: string; page: number } & Record<string, string | number | boolean>;
type Found<L> = { data?: L; message?: string };

/**
 * For lists that the server searches, filters, sorts and pages. Filters become
 * part of the address, so Back and bookmarks work. A search doesn't: it is sent
 * in a form, because addresses end up in logs and browser history.
 */
export function useServerList<C extends Criteria, L extends { criteria: C; total: number; pages: number }>(first: L, find: (form: FormData) => Promise<Found<L>>, pathFor: (criteria: C) => string, defaults: C) {
  const router = useRouter();
  const top = useRef<HTMLDivElement>(null);
  const [formKey, setFormKey] = useState(0);
  // The last result holds names, so it is not sent back to the server. Null ends the search.
  const [found, search, finding] = useActionState<Found<L>, FormData | null>(async (previous, form) => {
    if (!form) return {};
    const next = await find(form);
    return next.data ? next : { ...next, data: previous.data };
  }, {});
  const [moving, startMoving] = useTransition();
  const list = found.data ?? first;
  const pending = finding || moving;

  const show = (criteria: C) => {
    if (criteria.search) {
      const form = new FormData();
      for (const [name, value] of Object.entries(criteria)) form.set(name, toText(value));
      return startTransition(() => search(form));
    }
    startMoving(() => {
      search(null);
      router.push(pathFor(criteria));
    });
  };

  return {
    list,
    pending,
    message: pending ? undefined : found.message,
    top,
    formKey,
    show,
    goTo: (page: number) => {
      top.current?.scrollIntoView();
      show({ ...list.criteria, page });
    },
    clear: () => {
      setFormKey((key) => key + 1);
      show(defaults);
    },
  };
}
