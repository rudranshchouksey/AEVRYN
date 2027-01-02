"use client";

import Link, { useLinkStatus } from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A link to a record in a list. It says when the page is opening, because a loading.tsx would break the 403 and 404 statuses. */
export function RecordLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4">
      {children}
      <Opening />
    </Link>
  );
}

function Opening() {
  const { pending } = useLinkStatus();
  return <span className={cn("ml-3 text-small text-fg-muted", !pending && "invisible")}>{pending ? "Opening…" : ""}</span>;
}
