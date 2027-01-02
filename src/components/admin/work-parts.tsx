import Link from "next/link";
import type { ReactNode } from "react";

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** A calendar date, the same for everyone wherever they are. */
export const Day = ({ day, none = "Not set" }: { day: string | null; none?: string }) => (day ? <time dateTime={day}>{dayFormat.format(new Date(`${day}T00:00:00Z`))}</time> : none);

/** The way back up. The current page isn't listed: its heading follows. */
export function Crumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-small">
        {items.map(({ name, href }, index) => (
          <li key={href} className="flex min-w-0 items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-fg-muted">
                /
              </span>
            )}
            <Link href={href} prefetch={false} className="inline-flex min-h-11 items-center break-words text-link underline underline-offset-4">
              {name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** One detail on a record's page. Goes in a <dl>. */
export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-line py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

/** One detail in a list. Goes in a <dl>. */
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-fg-muted">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-3 border-y border-line py-12">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-fg-muted">{children}</p>
    </div>
  );
}

export const PersonName = ({ person, none = "Nobody" }: { person: { name: string; status: string } | null; none?: string }) =>
  person ? (
    <>
      {person.name}
      {person.status === "DEACTIVATED" && <span className="text-fg-muted"> (account deactivated)</span>}
    </>
  ) : (
    none
  );
