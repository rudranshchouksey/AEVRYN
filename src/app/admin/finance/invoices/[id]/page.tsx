import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { ArchivedBadge } from "@/components/admin/client-badges";
import { DataTable, InternalBillingNote, Money, Section } from "@/components/admin/finance-parts";
import { InvoiceActions, InvoicePayments } from "@/components/admin/invoice-actions";
import { LocalTime } from "@/components/admin/local-time";
import { InvoiceBadge } from "@/components/admin/plain-badge";
import { ProjectHistory } from "@/components/admin/project-history";
import { Crumbs, Day, Row } from "@/components/admin/work-parts";
import { requirePermission } from "@/lib/server/studio/access";
import { readHistory } from "@/lib/server/studio/audit";
import { idSchema } from "@/lib/server/studio/client-input";
import { getInvoice } from "@/lib/server/studio/invoices";
import { lineAmount, parseHundredths, toDecimal } from "@/lib/studio/money";
import { today } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Invoice" };

const cents = (value: string) => parseHundredths(value) ?? BigInt(0);
const short = (value: string) => value.replace(/\.00$/, "");

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const access = await requirePermission("invoices.view");
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const invoice = await getInvoice(access, id.data);
  if (!invoice) notFound();
  const history = await readHistory([{ type: "invoice", id: invoice.id }, ...invoice.payments.map((payment) => ({ type: "payment" as const, id: payment.id }))], 30);

  // These only decide what to show. The server checks every change again.
  const canManage = access.permissions.has("invoices.manage");
  const issued = invoice.status !== "DRAFT" && invoice.status !== "CANCELLED";
  const { currency } = invoice;
  const money = (amount: string) => <Money amount={amount} currency={currency} />;
  const link = "text-link underline underline-offset-4";

  return (
    <AdminShell access={access} current="/admin/finance/invoices">
      <Crumbs items={[{ name: "Invoices", href: "/admin/finance/invoices" }]} />
      <h1 className="mt-4 text-display-md break-words">{invoice.number ?? "Draft invoice"}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <InvoiceBadge status={invoice.status} />
        {invoice.archivedAt && <ArchivedBadge />}
      </div>
      <InternalBillingNote />
      {canManage && <InvoiceActions id={invoice.id} version={invoice.version} status={invoice.status} archived={invoice.archivedAt !== null} paid={cents(invoice.paid) > BigInt(0)} />}

      <Section id="overview" title="Overview">
        <dl className="mt-4 border-t border-line">
          <Row label="Client">
            {invoice.clientHref ? (
              <Link href={invoice.clientHref} prefetch={false} className={link}>
                {invoice.client}
              </Link>
            ) : (
              invoice.client
            )}
            {invoice.client !== invoice.currentClient.name && <span className="text-fg-muted"> (now {invoice.currentClient.name})</span>}
          </Row>
          <Row label="Project">
            {invoice.projectRef ? (
              <Link href={`/admin/projects/${invoice.projectRef.id}`} prefetch={false} className={link}>
                {invoice.projectRef.name}
              </Link>
            ) : (
              "None"
            )}
          </Row>
          <Row label="Invoice date">
            <Day day={invoice.issueDate} />
          </Row>
          <Row label="Due date">
            <Day day={invoice.dueDate} />
          </Row>
          {issued && (
            <>
              <Row label="Payments received">{money(invoice.paid)}</Row>
              <Row label="Left to pay">
                <span className="font-medium">{money(invoice.balance)}</span>
              </Row>
            </>
          )}
          <Row label="Internal notes">
            <span className="whitespace-pre-wrap">{invoice.notes ?? "None"}</span>
          </Row>
          <Row label="Written">
            <LocalTime iso={invoice.createdAt} /> by {invoice.createdBy}
          </Row>
          {invoice.issuedAt && (
            <Row label="Issued">
              <LocalTime iso={invoice.issuedAt} />
            </Row>
          )}
          {invoice.cancelledAt && (
            <Row label="Cancelled">
              <LocalTime iso={invoice.cancelledAt} />
            </Row>
          )}
          {invoice.cancelReason && (
            <Row label="Reason for cancelling">
              <span className="whitespace-pre-wrap">{invoice.cancelReason}</span>
            </Row>
          )}
        </dl>
      </Section>

      <Section id="lines" title="Lines">
        <DataTable
          caption="Invoice lines"
          columns={["Description", "Quantity", "Unit price", "Amount"]}
          numbers={[1, 2, 3]}
          empty="No lines."
          rows={invoice.lines.map((line, index) => ({ key: String(index), cells: [line.description, short(line.quantity), money(line.unitPrice), money(toDecimal(lineAmount(cents(line.quantity), cents(line.unitPrice))))] }))}
        />
        <dl className="border-line">
          <Row label="Subtotal">{money(invoice.subtotal)}</Row>
          {cents(invoice.discount) > BigInt(0) && <Row label="Discount">{money(`-${invoice.discount}`)}</Row>}
          {invoice.taxName && invoice.taxRate && (
            <Row label={`${invoice.taxName} (${short(invoice.taxRate)}%)`}>{money(invoice.taxAmount)}</Row>
          )}
          <Row label="Total">
            <span className="font-medium">{money(invoice.total)}</span>
          </Row>
        </dl>
      </Section>

      {(issued || invoice.payments.length > 0) && (
        <InvoicePayments id={invoice.id} version={invoice.version} currency={currency} balance={invoice.balance} payments={invoice.payments} canRecord={access.permissions.has("payments.record") && issued} open={issued && cents(invoice.balance) > BigInt(0)} firstDay={today()} />
      )}
      <Section id="history" title="History" note="The latest 30 changes to this invoice and its payments.">
        <ProjectHistory entries={history} />
      </Section>
    </AdminShell>
  );
}
