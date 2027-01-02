import type { ReactNode } from "react";
import { type Currency, formatMoney } from "@/lib/studio/money";

export const Money = ({ amount, currency }: { amount: string; currency: Currency }) => <span className="whitespace-nowrap tabular-nums">{formatMoney(amount, currency)}</span>;

/** Shown wherever invoices are written or read. */
export const InternalBillingNote = () => <p className="mt-2 text-small text-fg-muted">For AEVRYN&rsquo;s own records. This isn&rsquo;t a GST tax invoice: formal GST invoices aren&rsquo;t supported yet.</p>;

type Cell = ReactNode;

/** A table that scrolls sideways on small screens. The first column names the row; `numbers` are aligned right. */
export function DataTable({ caption, columns, numbers = [], rows, empty }: { caption: string; columns: string[]; numbers?: number[]; rows: { key: string; cells: Cell[] }[]; empty: string }) {
  if (!rows.length) return <p className="mt-4 border-y border-line py-8 text-fg-muted">{empty}</p>;
  const align = (index: number) => (numbers.includes(index) ? "text-right" : "text-left");
  return (
    <div role="region" aria-label={caption} tabIndex={0} className="mt-4 overflow-x-auto border-t border-line">
      <table className="w-full text-small">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line">
            {columns.map((column, index) => (
              <th key={column} scope="col" className={`py-3 pr-6 font-normal text-fg-muted last:pr-0 ${align(index)}`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, cells }) => (
            <tr key={key} className="border-b border-line">
              {cells.map((cell, index) =>
                index === 0 ? (
                  <th key={columns[index]} scope="row" className="py-3 pr-6 text-left font-medium">
                    {cell}
                  </th>
                ) : (
                  <td key={columns[index]} className={`py-3 pr-6 last:pr-0 ${align(index)}`}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Section({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="text-display-sm">
        {title}
      </h2>
      {note && <p className="mt-2 text-fg-muted">{note}</p>}
      {children}
    </section>
  );
}
