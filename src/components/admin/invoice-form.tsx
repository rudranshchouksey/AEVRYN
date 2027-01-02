"use client";

import { useState } from "react";
import { saveInvoice } from "@/app/admin/finance/actions";
import { findClientOptions, findProjectOptions } from "@/app/admin/projects/actions";
import { Field, Options } from "@/components/admin/form-field";
import { Money } from "@/components/admin/finance-parts";
import { DateInput, TextArea } from "@/components/admin/inputs";
import { RecordForm } from "@/components/admin/record-form";
import { RecordPicker } from "@/components/admin/record-picker";
import { Row } from "@/components/admin/work-parts";
import { ErrorText } from "@/components/contact/fields";
import { Button } from "@/components/ui/button";
import type { Option } from "@/lib/server/studio/projects";
import { FINANCE_LIMITS as LIMITS } from "@/lib/studio/finance";
import { CURRENCIES, type Currency, invoiceTotals, lineAmount, parseHundredths, toDecimal } from "@/lib/studio/money";

type Line = { description: string; quantity: string; unitPrice: string };
type Draft = { id: string; version: number; client: Option; project: Option | null; currency: Currency; issueDate: string; dueDate: string; discount: string; taxName: string | null; taxRate: string | null; notes: string | null; lines: Line[] };

/** "2.00" is easier to read and change as "2". Prices keep their two places. */
const short = (value: string) => value.replace(/\.00$/, "");
const wide = "sm:col-span-2";

/** Writes a draft, or edits the one given. The totals here are a preview: the server works them out again. */
export function InvoiceForm({ draft, clients, projects, client = null, project = null, firstDay }: { draft?: Draft; clients: Option[]; projects: Option[]; client?: Option | null; project?: Option | null; /** Today, from the server. */ firstDay: string }) {
  const [lines, setLines] = useState(() => (draft?.lines ?? [{ description: "", quantity: "1", unitPrice: "" }]).map((line, key) => ({ ...line, quantity: short(line.quantity), key })));
  const [nextKey, setNextKey] = useState(lines.length);
  const [currency, setCurrency] = useState<Currency>(draft?.currency ?? "INR");
  const [discount, setDiscount] = useState(draft && draft.discount !== "0.00" ? draft.discount : "");
  const [taxRate, setTaxRate] = useState(draft?.taxRate ? short(draft.taxRate) : "");

  const change = (key: number, part: Partial<Line>) => setLines((all) => all.map((line) => (line.key === key ? { ...line, ...part } : line)));
  const zero = BigInt(0);
  const amounts = lines.map(({ quantity, unitPrice }) => ({ quantity: parseHundredths(quantity) ?? zero, unitPrice: parseHundredths(unitPrice) ?? zero }));
  const totals = invoiceTotals(amounts, parseHundredths(discount) ?? zero, parseHundredths(taxRate) ?? zero);
  const money = (amount: bigint) => <Money amount={toDecimal(amount)} currency={currency} />;

  return (
    <RecordForm name={draft ? "Edit draft invoice" : "New invoice"} action={saveInvoice} id={draft?.id} version={draft?.version} submit={draft ? "Save draft" : "Create draft"} cancelHref={draft ? `/admin/finance/invoices/${draft.id}` : "/admin/finance/invoices"}>
      {(errors) => (
        <>
          <RecordPicker name="clientId" label="Client" many="clients" none="Choose a client" selected={draft?.client ?? client} options={clients} find={findClientOptions} required error={errors.clientId} />
          <RecordPicker name="projectId" label="Project" many="projects" none="No project" selected={draft ? draft.project : project} options={projects} find={findProjectOptions} optional error={errors.projectId} />
          <DateInput name="issueDate" label="Invoice date" required hint="Can be in the past. The number follows this date's financial year, April to March." value={draft?.issueDate ?? firstDay} error={errors.issueDate} />
          <DateInput name="dueDate" label="Due date" required value={draft?.dueDate} error={errors.dueDate} />
          <Field name="currency" label="Currency" required error={errors.currency} className={wide}>
            {(props) => (
              <select {...props} value={currency} onChange={(event) => setCurrency(event.target.value as Currency)}>
                <Options labels={CURRENCIES} />
              </select>
            )}
          </Field>

          <fieldset className={wide} aria-describedby={errors.lines ? "lines-error" : undefined}>
            <legend className="text-display-sm">Lines</legend>
            <ErrorText id="lines-error">{errors.lines}</ErrorText>
            <ol className="mt-4 border-t border-line">
              {lines.map((line, index) => (
                <li key={line.key} className="grid gap-4 border-b border-line py-4 sm:grid-cols-[minmax(0,1fr)_6rem_9rem]">
                  <Field name="lineDescription" label={`Line ${index + 1}: description`} required>
                    {(props) => <input {...props} autoComplete="off" maxLength={LIMITS.description} value={line.description} onChange={(event) => change(line.key, { description: event.target.value })} />}
                  </Field>
                  <Field name="lineQuantity" label="Quantity" required>
                    {(props) => <input {...props} inputMode="decimal" autoComplete="off" maxLength={12} value={line.quantity} onChange={(event) => change(line.key, { quantity: event.target.value })} />}
                  </Field>
                  <Field name="linePrice" label="Unit price" required>
                    {(props) => <input {...props} inputMode="decimal" autoComplete="off" maxLength={15} value={line.unitPrice} onChange={(event) => change(line.key, { unitPrice: event.target.value })} />}
                  </Field>
                  <div className="flex items-center justify-between gap-4 sm:col-span-3">
                    <p className="text-small">
                      <span className="text-fg-muted">Amount </span>
                      {money(lineAmount(amounts[index].quantity, amounts[index].unitPrice))}
                    </p>
                    {lines.length > 1 && (
                      <Button variant="secondary" aria-label={`Remove line ${index + 1}`} onClick={() => setLines((all) => all.filter(({ key }) => key !== line.key))}>
                        Remove
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <Button
              variant="secondary"
              className="mt-4"
              disabled={lines.length >= LIMITS.lines}
              onClick={() => {
                setLines((all) => [...all, { description: "", quantity: "1", unitPrice: "", key: nextKey }]);
                setNextKey((key) => key + 1);
              }}
            >
              Add line
            </Button>
          </fieldset>

          <Field name="discount" label="Discount" optional hint="An amount, taken off before tax." error={errors.discount} className={wide}>
            {(props) => <input {...props} inputMode="decimal" autoComplete="off" maxLength={15} value={discount} onChange={(event) => setDiscount(event.target.value)} />}
          </Field>
          <Field name="taxName" label="Tax name" optional hint="A label for this record." error={errors.taxName}>
            {(props) => <input {...props} autoComplete="off" maxLength={LIMITS.taxName} defaultValue={draft?.taxName ?? ""} />}
          </Field>
          <Field name="taxRate" label="Tax percentage" optional hint="Check the rate with your accountant." error={errors.taxRate}>
            {(props) => <input {...props} inputMode="decimal" autoComplete="off" maxLength={6} value={taxRate} onChange={(event) => setTaxRate(event.target.value)} />}
          </Field>

          <div className={wide}>
            <h2 className="text-display-sm">Total</h2>
            <dl className="mt-4 border-t border-line">
              <Row label="Subtotal">{money(totals.subtotal)}</Row>
              <Row label="Tax">{money(totals.taxAmount)}</Row>
              <Row label="Total">
                <span className="font-medium">{money(totals.total)}</span>
              </Row>
            </dl>
          </div>
          <TextArea name="notes" label="Internal notes" hint="For the team. Not part of the invoice." max={LIMITS.notes} value={draft?.notes} error={errors.notes} className={wide} />
        </>
      )}
    </RecordForm>
  );
}
