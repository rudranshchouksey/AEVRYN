import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { EXPENSE_STATUSES, INVOICE_STATUSES, type InvoiceStatus } from "@/lib/studio/finance";

/** `alert` stands out most. The dot is decoration: the word always says the same. */
export function Badge({ strong = false, alert = false, children }: { strong?: boolean; alert?: boolean; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-pill border px-3 py-0.5 text-small whitespace-nowrap", alert ? "border-fg bg-fg font-medium text-canvas" : "border-line-strong")}>
      {!alert && <span aria-hidden="true" className={cn("size-2 rounded-full", strong ? "bg-accent" : "border border-fg")} />}
      {children}
    </span>
  );
}

export const InvoiceBadge = ({ status }: { status: InvoiceStatus }) => (
  <Badge alert={status === "OVERDUE"} strong={status === "PAID"}>
    {INVOICE_STATUSES[status]}
  </Badge>
);

export const ExpenseBadge = ({ status }: { status: keyof typeof EXPENSE_STATUSES }) => (
  <Badge alert={status === "overdue"} strong={status === "paid"}>
    {EXPENSE_STATUSES[status]}
  </Badge>
);
