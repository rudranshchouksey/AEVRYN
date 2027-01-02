"use client";

import { type ReactNode, startTransition, useActionState } from "react";
import { cancelInvoice, changeInvoice, recordPayment, voidPayment } from "@/app/admin/finance/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Money } from "@/components/admin/finance-parts";
import { Problem } from "@/components/admin/form-field";
import { DateInput, Select, TextArea, TextInput } from "@/components/admin/inputs";
import { RecordForm } from "@/components/admin/record-form";
import { Day } from "@/components/admin/work-parts";
import { Button, ButtonLink } from "@/components/ui/button";
import type { WorkResult } from "@/lib/server/studio/work-results";
import { FINANCE_LIMITS as LIMITS, type InvoiceStatus, PAYMENT_METHODS, type PaymentMethod } from "@/lib/studio/finance";
import type { Currency } from "@/lib/studio/money";

function Outcome({ id, pending, result }: { id: string; pending: boolean; result: WorkResult | null }) {
  return (
    <>
      <p role="status" className="mt-3 min-h-6 text-small font-medium">
        {pending ? "Saving…" : result?.ok && result.message}
      </p>
      <Problem id={id} message={!pending && result && !result.ok ? result.message : undefined} reload={result?.stale} />
    </>
  );
}

/** A change that needs a reason. It stays closed until someone opens it, and sends nothing without one. */
function ReasonForm({ summary, name, submit, action, id, version, paymentId, children }: { summary: string; name: string; submit: string; action: (form: FormData) => Promise<WorkResult>; id: string; version: number; paymentId?: string; children: ReactNode }) {
  return (
    <details className="w-full">
      <summary className="flex min-h-11 cursor-pointer items-center text-small font-medium">{summary}</summary>
      <p className="text-small text-fg-muted">{children}</p>
      <RecordForm name={name} action={action} id={id} version={version} submit={submit} stays>
        {(errors) => (
          <>
            {paymentId && <input type="hidden" name="paymentId" value={paymentId} />}
            <TextArea name="reason" label="Reason" required rows={2} hint="Everyone who can see invoices can read this. Leave out bank details and personal information." max={LIMITS.reason} error={errors.reason} className="sm:col-span-2" />
          </>
        )}
      </RecordForm>
    </details>
  );
}

/** What can be done with an invoice as it is now. Shown only to people who may, and checked again on the server. */
export function InvoiceActions({ id, version, status, archived, paid }: { id: string; version: number; status: InvoiceStatus; archived: boolean; paid: boolean }) {
  const [result, change, pending] = useActionState<WorkResult | null, string>((_previous, step) => changeInvoice(id, version, step), null);
  const send = (step: string) => startTransition(() => change(step));
  const draft = status === "DRAFT";
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-3">
        {archived && (
          <Button disabled={pending} onClick={() => send("restore")}>
            Restore
          </Button>
        )}
        {draft && !archived && (
          <>
            <ButtonLink href={`/admin/finance/invoices/${id}/edit`} icon={null}>
              Edit draft
            </ButtonLink>
            <ConfirmButton label="Issue" title="Issue this invoice?" confirmLabel="Issue" disabled={pending} onConfirm={() => send("issue")}>
              <p>It gets its number, and can&rsquo;t be edited afterwards. Nothing is sent to the client.</p>
            </ConfirmButton>
          </>
        )}
        {!archived && (draft || status === "CANCELLED") && (
          <ConfirmButton label="Archive" title="Archive this invoice?" confirmLabel="Archive" disabled={pending} onConfirm={() => send("archive")}>
            <p>It will leave the normal list until someone restores it. Nothing is deleted.</p>
          </ConfirmButton>
        )}
      </div>
      <Outcome id="invoice-problem" pending={pending} result={result} />
      {!draft && status !== "CANCELLED" && !paid && (
        <ReasonForm summary="Cancel this invoice" name="Cancel invoice" submit="Cancel invoice" action={cancelInvoice} id={id} version={version}>
          It keeps its number but no longer counts as owed, in this month or any earlier one. This can&rsquo;t be undone.
        </ReasonForm>
      )}
    </div>
  );
}

type Payment = { id: string; amount: string; receivedOn: string | null; method: PaymentMethod; reference: string | null; notes: string | null; voided: boolean; voidReason: string | null; recordedBy: string };

export function InvoicePayments({ id, version, currency, balance, payments, canRecord, open, firstDay }: { id: string; version: number; currency: Currency; balance: string; payments: Payment[]; canRecord: boolean; /** Issued, with something left to pay. */ open: boolean; firstDay: string }) {
  return (
    <section aria-labelledby="payments" className="mt-12">
      <h2 id="payments" className="text-display-sm">
        Payments received
      </h2>
      {payments.length ? (
        <ul className="mt-4 border-t border-line">
          {payments.map((payment, index) => (
            <li key={payment.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
              <div className="min-w-0 break-words">
                <p className="font-medium">
                  <Money amount={payment.amount} currency={currency} />
                  {payment.voided && <span className="font-normal text-fg-muted"> (voided, doesn&rsquo;t count)</span>}
                </p>
                <p className="text-small text-fg-muted">
                  <Day day={payment.receivedOn} />, {PAYMENT_METHODS[payment.method]}
                  {payment.reference && `, ${payment.reference}`}. Recorded by {payment.recordedBy}.
                </p>
                {payment.voidReason && <p className="mt-1 text-small whitespace-pre-wrap">Reason: {payment.voidReason}</p>}
                {payment.notes && <p className="mt-1 text-small whitespace-pre-wrap">{payment.notes}</p>}
              </div>
              {canRecord && !payment.voided && (
                <ReasonForm summary="Void this payment" name={`Void payment ${index + 1}`} submit="Void payment" action={voidPayment} id={id} version={version} paymentId={payment.id}>
                  Use this for a payment recorded by mistake. It stays here, and the amount is owed again. No money is moved.
                </ReasonForm>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-fg-muted">None yet.</p>
      )}
      {canRecord && open && (
        <div className="mt-6">
          <h3 className="font-medium">Record a payment</h3>
          <p className="mt-1 text-small text-fg-muted">
            <Money amount={balance} currency={currency} /> is left to pay. This only keeps a record: no money is moved.
          </p>
          <RecordForm name="Record a payment" action={recordPayment} id={id} version={version} submit="Record payment" stays>
            {(errors) => (
              <>
                <TextInput name="amount" label={`Amount in ${currency}`} required inputMode="decimal" max={15} value={balance} error={errors.amount} />
                <DateInput name="receivedOn" label="Received on" required value={firstDay} error={errors.receivedOn} />
                <Select name="method" label="Method" required options={PAYMENT_METHODS} value="BANK_TRANSFER" error={errors.method} />
                <TextInput name="reference" label="Transaction reference" hint="Never enter card or bank account numbers." max={LIMITS.reference} error={errors.reference} />
                <TextArea name="notes" label="Internal notes" rows={2} max={LIMITS.notes} error={errors.notes} className="sm:col-span-2" />
              </>
            )}
          </RecordForm>
        </div>
      )}
    </section>
  );
}
