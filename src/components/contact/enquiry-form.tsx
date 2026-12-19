"use client";

import { AnimatePresence } from "framer-motion";
import * as motion from "framer-motion/m";
import { useCallback, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { submitEnquiry } from "@/app/contact/actions";
import { Button } from "@/components/ui/button";
import { contact } from "@/content/contact";
import { divisions } from "@/content/navigation";
import { cn } from "@/lib/cn";
import {
  divisionLabel,
  emptyEnquiry,
  firstStepWithError,
  formatEnquiry,
  limits,
  projectTypeLabel,
  validateEnquiry,
  validateStep,
  type EnquiryInput,
  type Errors,
  type FieldKey,
} from "@/lib/enquiry";
import { duration, ease } from "@/lib/motion";
import { ChoiceCard, ErrorText, TextArea, TextField } from "./fields";

/*
 * Multi-step enquiry. Steps: 0 Project · 1 Disciplines · 2 The idea ·
 * 3 Your details · 4 Review.
 *
 * PREVIEW MODE (live = false, the current state): finishing validates and
 * formats the enquiry locally. NO request is made — the server function is
 * never called — so "nothing will be sent" is literally true. The visitor
 * can copy their enquiry. There is no success message.
 *
 * Accessibility: one <form>; Enter submits the current step; each step has a
 * focusable heading that receives focus on navigation; failed validation
 * focuses an error summary whose links move focus to the field; review uses
 * the "check your answers" pattern with Change links.
 */

type Result = null | "preview" | "sent" | "failed" | "limited";
const f = contact.fields;
const b = contact.buttons;

/** The first focusable control for each field (error-summary targets). */
const fieldTarget: Record<FieldKey, string> = {
  projectType: `pt-${contact.projectTypes[0].value}`,
  divisions: `dv-${divisions[0].slug}`,
  description: "f-description",
  timing: "f-timing",
  name: "f-name",
  email: "f-email",
  company: "f-company",
  country: "f-country",
};

const panel = {
  initial: { opacity: 0, x: 18 },
  animate: { opacity: 1, x: 0, transition: { duration: duration.base, ease: ease.cinematic } },
  exit: { opacity: 0, x: -12, transition: { duration: duration.fast, ease: ease.exit } },
};

export function EnquiryForm({ live, initial }: { live: boolean; initial: { projectType: string; divisions: string[]; preselected: boolean } }) {
  const [data, setData] = useState<EnquiryInput>({ ...emptyEnquiry, projectType: initial.projectType, divisions: initial.divisions });
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [returnToReview, setReturnToReview] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [pending, setPending] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  /** One id per enquiry, so a retry can never be delivered twice. */
  const submissionId = useRef("");
  const navigated = useRef(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const update = <K extends keyof EnquiryInput>(key: K, value: EnquiryInput[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const goTo = (s: number) => {
    navigated.current = true;
    setErrors({});
    setStep(s);
    setMaxStep((m) => Math.max(m, s));
  };

  const showErrors = (errs: Errors) => {
    setErrors(errs);
    // Focus the summary after it renders.
    requestAnimationFrame(() => summaryRef.current?.focus());
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending) return;
    if (step < 4) {
      const errs = validateStep(step, data);
      if (Object.keys(errs).length) return showErrors(errs);
      if (returnToReview) {
        setReturnToReview(false);
        goTo(4);
      } else goTo(step + 1);
      return;
    }
    // Review → finish
    const all = validateEnquiry(data);
    if (Object.keys(all).length) {
      const s = firstStepWithError(all);
      goTo(s);
      return showErrors(validateStep(s, data));
    }
    setCopyState("idle");
    if (!live) {
      setResult("preview"); // nothing leaves the browser
      return;
    }
    submissionId.current ||= crypto.randomUUID();
    setPending(true);
    try {
      const r = await submitEnquiry(data, submissionId.current);
      if (r.status === "sent") setResult("sent");
      else if (r.status === "invalid") {
        goTo(r.step);
        showErrors(r.errors);
      } else setResult(r.status);
    } catch {
      setResult("failed");
    } finally {
      setPending(false);
    }
  };

  const copy = async () => {
    const text = formatEnquiry(data, result === "sent" ? "sent" : "not sent");
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
      return;
    } catch {
      /* fall through to the selection fallback */
    }
    const ta = textRef.current;
    if (ta) {
      ta.focus();
      ta.select();
      try {
        if (document.execCommand("copy")) {
          setCopyState("copied");
          return;
        }
      } catch {
        /* unsupported */
      }
    }
    setCopyState("failed");
  };

  // STABLE callback refs (useCallback, no deps): React calls them only when
  // the element mounts — a new step heading or the result panel — never on
  // ordinary re-renders, so typing in a field can't have focus stolen.
  const focusHeading = useCallback((el: HTMLHeadingElement | null) => {
    if (el && navigated.current) el.focus();
  }, []);
  const focusResult = useCallback((el: HTMLHeadingElement | null) => {
    el?.focus();
  }, []);
  const back = () => {
    if (returnToReview) {
      setReturnToReview(false);
      goTo(4);
    } else goTo(step - 1);
  };
  const jump = (key: FieldKey) => (ev: MouseEvent<HTMLAnchorElement>) => {
    ev.preventDefault();
    document.getElementById(fieldTarget[key])?.focus();
  };
  const change = (s: number) => {
    setResult(null);
    setReturnToReview(true);
    goTo(s);
  };

  const errorEntries = Object.entries(errors).filter(([, v]) => v) as [FieldKey, string][];
  const heading = "font-display text-display-sm outline-none";

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Project enquiry" className="relative">
      {/* Exact, approved notice. Preview only: in live mode it would be untrue. */}
      {!live && (
        <p id="preview-notice" className="mb-8 flex items-start gap-3 rounded-md border border-fg-muted bg-canvas px-4 py-3 text-small font-medium">
          <span aria-hidden="true" className="mt-[0.35em] size-2 shrink-0 rounded-full bg-creative" />
          {contact.previewNotice}
        </p>
      )}

      {/* Progress */}
      <div>
        <div aria-hidden="true" className="flex items-baseline justify-between text-small text-fg-muted">
          <span className="tabular-nums">
            Step {step + 1} of {contact.steps.length}
          </span>
          <span className="font-medium text-fg">{contact.steps[step]}</span>
        </div>
        <div aria-hidden="true" className="mt-2 h-1 overflow-hidden rounded-pill bg-line">
          <motion.div className="h-full rounded-pill bg-creative" animate={{ width: `${((step + 1) / contact.steps.length) * 100}%` }} transition={{ duration: duration.base, ease: ease.cinematic }} />
        </div>
        <ol aria-label="Enquiry steps" className="sr-only sm:not-sr-only sm:mt-4 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-1">
          {contact.steps.map((t, i) => (
            <li key={t} aria-current={i === step ? "step" : undefined} className="text-small">
              {i !== step && i <= maxStep && !result ? (
                <button type="button" onClick={() => goTo(i)} className="text-fg-muted underline decoration-line-strong underline-offset-4 hover:text-fg">
                  {t}
                  <span className="sr-only"> — go to this step</span>
                </button>
              ) : (
                <span className={i === step ? "font-medium text-fg" : "text-fg-muted"}>
                  {t}
                  {i === step && <span className="sr-only"> (current step)</span>}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* Honeypot: invisible to people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
        <label htmlFor="f-website">Leave this field empty</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={data.website} onChange={(e) => update("website", e.target.value)} />
      </div>

      <div className="mt-8">
        {errorEntries.length > 0 && (
          <div ref={summaryRef} tabIndex={-1} aria-labelledby="error-summary-title" className="mb-8 rounded-md border-2 border-fg p-5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2">
            <h2 id="error-summary-title" className="flex items-center gap-2 font-medium">
              <span aria-hidden="true" className="inline-flex size-4 items-center justify-center rounded-full bg-creative text-[0.6875rem] font-bold text-ink">
                !
              </span>
              {contact.errors.summary}
            </h2>
            <ul className="mt-3 space-y-1">
              {errorEntries.map(([k, msg]) => (
                <li key={k}>
                  <a href={`#${fieldTarget[k]}`} onClick={jump(k)} className="text-fg underline underline-offset-4">
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} {...panel}>
            {step === 0 && (
              <fieldset aria-describedby={["pt-hint", errors.projectType && "pt-error"].filter(Boolean).join(" ")}>
                <legend className="mb-2">
                  <h2 ref={focusHeading} tabIndex={-1} className={heading}>
                    {f.projectType.label}
                  </h2>
                </legend>
                <p id="pt-hint" className="text-small text-fg-muted">
                  {f.projectType.hint}
                </p>
                {initial.preselected && initial.projectType && <p className="mt-2 text-small text-fg-muted">{contact.preselected}</p>}
                <ErrorText id="pt-error">{errors.projectType}</ErrorText>
                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {contact.projectTypes.map((p) => (
                    <ChoiceCard key={p.value} id={`pt-${p.value}`} type="radio" name="projectType" checked={data.projectType === p.value} onChange={() => update("projectType", p.value)} invalid={!!errors.projectType}>
                      {p.label}
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 1 && (
              <fieldset aria-describedby="dv-hint">
                <legend className="mb-2">
                  <h2 ref={focusHeading} tabIndex={-1} className={heading}>
                    {f.divisions.label}
                  </h2>
                </legend>
                <p id="dv-hint" className="text-small text-fg-muted">
                  {f.divisions.hint}
                </p>
                {initial.preselected && <p className="mt-2 text-small text-fg-muted">{contact.preselected}</p>}
                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {divisions.map((d) => {
                    const on = data.divisions.includes(d.slug);
                    return (
                      <ChoiceCard key={d.slug} id={`dv-${d.slug}`} type="checkbox" name="divisions" checked={on} onChange={() => update("divisions", on ? data.divisions.filter((x) => x !== d.slug) : [...data.divisions, d.slug])}>
                        {d.name}
                      </ChoiceCard>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <h2 ref={focusHeading} tabIndex={-1} className={heading}>
                  {contact.steps[2]}
                </h2>
                <TextArea id="f-description" label={f.description.label} hint={f.description.hint} error={errors.description} value={data.description} onChange={(v) => update("description", v)} max={limits.description.max} />
                <TextField id="f-timing" label={f.timing.label} hint={f.timing.hint} error={errors.timing} value={data.timing} onChange={(v) => update("timing", v)} maxLength={limits.timing} />
              </div>
            )}

            {step === 3 && (
              <fieldset className="space-y-6">
                <legend className="mb-2">
                  <h2 ref={focusHeading} tabIndex={-1} className={heading}>
                    {contact.steps[3]}
                  </h2>
                </legend>
                <TextField id="f-name" label={f.name.label} error={errors.name} value={data.name} onChange={(v) => update("name", v)} autoComplete="name" required maxLength={limits.name} />
                <TextField id="f-email" label={f.email.label} error={errors.email} value={data.email} onChange={(v) => update("email", v)} type="email" inputMode="email" autoComplete="email" required maxLength={limits.email} />
                <TextField id="f-company" label={f.company.label} error={errors.company} value={data.company} onChange={(v) => update("company", v)} autoComplete="organization" maxLength={limits.company} />
                <TextField id="f-country" label={f.country.label} error={errors.country} value={data.country} onChange={(v) => update("country", v)} autoComplete="country-name" required maxLength={limits.country} />
                <p className="text-small text-fg-muted">
                  {contact.privacyLine}{" "}
                  {/* New tab: leaving this page would discard the enquiry. */}
                  <a href="/privacy" target="_blank" rel="noopener" className="text-fg underline underline-offset-4">
                    Privacy notice (opens in a new tab)
                  </a>
                </p>
              </fieldset>
            )}

            {step === 4 && (
              <div>
                <h2 ref={focusHeading} tabIndex={-1} className={heading}>
                  Review your enquiry
                </h2>
                <dl className="mt-6 border-t border-line">
                  {[
                    { k: f.projectType.label, v: projectTypeLabel(data.projectType), s: 0 },
                    { k: f.divisions.label, v: data.divisions.map(divisionLabel).join(", ") || "None chosen", s: 1 },
                    { k: f.description.label, v: data.description.trim(), s: 2, long: true },
                    { k: f.timing.label, v: data.timing.trim() || "Not given", s: 2 },
                    { k: f.name.label, v: data.name.trim(), s: 3 },
                    { k: f.email.label, v: data.email.trim(), s: 3 },
                    { k: f.company.label, v: data.company.trim() || "Not given", s: 3 },
                    { k: f.country.label, v: data.country.trim(), s: 3 },
                  ].map((row) => (
                    <div key={row.k} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[minmax(0,13rem)_1fr_auto] sm:gap-6">
                      <dt className="text-small text-fg-muted">{row.k}</dt>
                      <dd className={cn("min-w-0 break-words", row.long && "whitespace-pre-line")}>{row.v}</dd>
                      <dd>
                        {!result && (
                          <button type="button" onClick={() => change(row.s)} className="text-small text-fg underline underline-offset-4">
                            {b.change}
                            <span className="sr-only"> {row.k.toLowerCase()}</span>
                          </button>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Actions */}
        {!result && (
          <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <Button variant="secondary" onClick={back}>
                {returnToReview ? "Back to review" : b.back}
              </Button>
            ) : (
              <span />
            )}
            <Button type="submit" icon={step < 4 ? "arrow" : null} disabled={pending} aria-describedby={step === 4 && !live ? "preview-notice" : undefined}>
              {step < 4 ? (returnToReview ? b.toReview : b.next) : pending ? b.sending : live ? b.send : b.preview}
            </Button>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mt-10 rounded-md border-2 border-fg bg-canvas p-6 sm:p-8">
            <h3 ref={focusResult} tabIndex={-1} className="font-display text-display-sm outline-none">
              {result === "preview" ? contact.previewResult.title : result === "sent" ? contact.liveResult.sent : contact.liveResult.failed}
            </h3>
            <p className="mt-3 text-fg-muted">{result === "preview" ? contact.previewResult.body : result === "sent" ? contact.whatHappensNext : result === "limited" ? contact.liveResult.limitedBody : contact.liveResult.failedBody}</p>
            {result !== "sent" && (
              <>
                <label htmlFor="enquiry-text" className="mt-6 block text-small font-medium">
                  Your enquiry
                </label>
                <textarea id="enquiry-text" ref={textRef} readOnly rows={10} value={formatEnquiry(data)} className="mt-2 block w-full resize-y rounded-md border border-fg-muted bg-surface px-4 py-3 font-sans text-small leading-relaxed" />
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button onClick={copy}>{contact.previewResult.copy}</Button>
                  <Button variant="secondary" onClick={() => setResult(null)}>
                    {b.edit}
                  </Button>
                </div>
                <p role="status" className="mt-4 min-h-[1.5em] text-small font-medium">
                  {copyState === "copied" ? contact.previewResult.copied : copyState === "failed" ? contact.previewResult.copyFailed : ""}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
