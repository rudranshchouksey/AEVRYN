import { Button } from "@/components/ui/button";

export function FilterButtons({ pending, onClear }: { pending: boolean; onClear: () => void }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Button type="submit" disabled={pending}>
        Apply
      </Button>
      <Button variant="secondary" disabled={pending} onClick={onClear}>
        Clear
      </Button>
    </div>
  );
}

/** How many there are. Screen readers announce it after each change. */
export function Count({ pending, total, one, many, page, pages }: { pending: boolean; total: number; one: string; many: string; page: number; pages: number }) {
  return (
    <p role="status" className="mt-8 text-small text-fg-muted">
      {pending ? "Loading…" : `${total} ${total === 1 ? one : many}${pages > 1 ? `, page ${page} of ${pages}` : ""}`}
    </p>
  );
}

export function Pages({ page, pages, pending, goTo }: { page: number; pages: number; pending: boolean; goTo: (page: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center gap-3">
      <Button variant="secondary" disabled={pending || page <= 1} onClick={() => goTo(page - 1)}>
        Previous
      </Button>
      <Button variant="secondary" disabled={pending || page >= pages} onClick={() => goTo(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
