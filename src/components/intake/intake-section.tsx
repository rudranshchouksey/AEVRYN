import { Chapter } from "@/components/services/chapter";
import { intakeForms, type IntakeKind } from "@/content/intake-forms";
import { formConfig } from "@/lib/enquiry-config";
import { IntakeForm } from "./intake-form";

/** The closing chapter of Careers and Partners: the form on a raised sheet. Delivery mode comes from server config. */
export function IntakeSection({ kind, copy, role }: { kind: IntakeKind; copy: { eyebrow: string; headline: readonly string[]; emphasis: string; intro: string }; role?: { slug: string; title: string } }) {
  return (
    <Chapter id="form-title" eyebrow={copy.eyebrow} lines={copy.headline} emphasis={copy.emphasis} intro={copy.intro} rule>
      <div className="max-w-[52rem] rounded-md border border-line bg-surface p-5 sm:p-10">
        <IntakeForm kind={kind} content={intakeForms[kind]} live={formConfig(kind).live} role={role} />
      </div>
    </Chapter>
  );
}
