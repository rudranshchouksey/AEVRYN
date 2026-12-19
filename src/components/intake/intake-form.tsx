"use client";

import { useCallback, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { submitIntake } from "@/app/intake-actions";
import { ChoiceCard, ErrorText, TextArea, TextField } from "@/components/contact/fields";
import { Button } from "@/components/ui/button";
import { intakeForms, type IntakeField, type IntakeKind } from "@/content/intake-forms";
import { cn } from "@/lib/cn";
import { displayValue, emptyIntake, formatIntake, validateIntake, type IntakeErrors } from "@/lib/intake";

/*
 * Careers and Partners form: one page of fields, then a review, then a result.
 * Follows the Contact form's rules. In preview mode (live = false) NO request
 * is made; the visitor can copy what they wrote and there is no success
 * message. Focus moves to the error summary, the review heading or the result.
 */
type Result = null | "preview" | "sent" | "failed" | "limited";

export function IntakeForm({ kind, live, role }: { kind: IntakeKind; live: boolean; role?: { slug: string; title: string } }) {
  const c = intakeForms[kind];
  const [values, setValues] = useState(() => emptyIntake(kind));
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<IntakeErrors>({});
  const [reviewing, setReviewing] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [pending, setPending] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const submissionId = useRef("");
  const summaryRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const id = (f: IntakeField) => `${kind}-${f.key}`;
  const target = (f: IntakeField) => (f.type === "choice" ? `${id(f)}-${f.options?.[0].value}` : id(f));

  const update = (key: string, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };
  const showErrors = (errs: IntakeErrors) => {
    setReviewing(false);
    setErrors(errs);
    requestAnimationFrame(() => summaryRef.current?.focus());
  };
  const edit = (f: IntakeField) => {
    setResult(null);
    setReviewing(false);
    requestAnimationFrame(() => document.getElementById(target(f))?.focus());
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (pending || result) return;
    const errs = validateIntake(kind, values);
    if (Object.keys(errs).length) return showErrors(errs);
    if (!reviewing) {
      setErrors({});
      setReviewing(true);
      return;
    }
    setCopyState("idle");
    if (!live) return setResult("preview"); // nothing leaves the browser
    submissionId.current ||= crypto.randomUUID();
    setPending(true);
    try {
      const r = await submitIntake(kind, values, { website, role: role?.slug }, submissionId.current);
      if (r.status === "invalid") showErrors(r.errors);
      else setResult(r.status);
    } catch {
      setResult("failed");
    } finally {
      setPending(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formatIntake(kind, values, role?.title));
      setCopyState("copied");
      return;
    } catch {
      /* fall through to the selection fallback */
    }
    textRef.current?.focus();
    textRef.current?.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      /* unsupported */
    }
    setCopyState(ok ? "copied" : "failed");
  };

  // Stable ref: focus only when the heading mounts, never while typing.
  const focusOnMount = useCallback((el: HTMLHeadingElement | null) => {
    el?.focus();
  }, []);
  const jump = (f: IntakeField) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById(target(f))?.focus();
  };

  const invalid = c.fields.filter((f) => errors[f.key]);
  const r = c.result;
  const noticeId = `${kind}-preview-notice`;

  return (
    <form onSubmit={onSubmit} noValidate aria-label={c.name} className="relative">
      {!live && (
        <p id={noticeId} className="mb-8 flex items-start gap-3 rounded-md border border-fg-muted bg-canvas px-4 py-3 text-small font-medium">
          <span aria-hidden="true" className="mt-[0.35em] size-2 shrink-0 rounded-full bg-creative" />
          {c.previewNotice}
        </p>
      )}
      {role && (
        <p className="mb-8 text-small text-fg-muted">
          Applying for <span className="font-medium text-fg">{role.title}</span>
        </p>
      )}

      {/* Honeypot: invisible to people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
        <label htmlFor={`${kind}-website`}>Leave this field empty</label>
        <input id={`${kind}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {invalid.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="group" aria-labelledby={`${kind}-errors`} className="mb-8 rounded-md border-2 border-fg p-5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2">
          <h3 id={`${kind}-errors`} className="flex items-center gap-2 font-medium">
            <span aria-hidden="true" className="inline-flex size-4 items-center justify-center rounded-full bg-creative text-[0.6875rem] font-bold text-ink">
              !
            </span>
            There’s a problem
          </h3>
          <ul className="mt-3 space-y-1">
            {invalid.map((f) => (
              <li key={f.key}>
                <a href={`#${target(f)}`} onClick={jump(f)} className="text-fg underline underline-offset-4">
                  {errors[f.key]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!reviewing ? (
        <div className="space-y-8">
          {c.fields.map((f) => {
            const shared = { id: id(f), label: f.label, hint: f.hint, error: errors[f.key], value: values[f.key], onChange: (v: string) => update(f.key, v) };
            if (f.type === "textarea") return <TextArea key={f.key} {...shared} max={f.max} />;
            if (f.type !== "choice") return <TextField key={f.key} {...shared} type={f.type} inputMode={f.type} autoComplete={f.autoComplete} required={f.required} maxLength={f.max} />;
            return (
              <fieldset key={f.key} aria-describedby={errors[f.key] ? `${id(f)}-error` : undefined}>
                <legend className="font-medium">{f.label}</legend>
                <ErrorText id={`${id(f)}-error`}>{errors[f.key]}</ErrorText>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {f.options?.map((o) => (
                    <ChoiceCard key={o.value} id={`${id(f)}-${o.value}`} type="radio" name={id(f)} checked={values[f.key] === o.value} onChange={() => update(f.key, o.value)} invalid={!!errors[f.key]}>
                      {o.label}
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
            );
          })}
          <p className="text-small text-fg-muted">
            {c.privacyLine}{" "}
            {/* New tab: leaving this page would discard what was written. */}
            <a href="/privacy" target="_blank" rel="noopener" className="text-fg underline underline-offset-4">
              Privacy notice (opens in a new tab)
            </a>
          </p>
        </div>
      ) : (
        <div>
          <h3 ref={focusOnMount} tabIndex={-1} className="font-display text-display-sm outline-none">
            {c.buttons.review}
          </h3>
          <dl className="mt-6 border-t border-line">
            {c.fields.map((f) => (
              <div key={f.key} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[minmax(0,13rem)_1fr_auto] sm:gap-6">
                <dt className="text-small text-fg-muted">{f.label}</dt>
                <dd className={cn("min-w-0 break-words", f.type === "textarea" && "whitespace-pre-line")}>{displayValue(f, values[f.key]) || "Not given"}</dd>
                <dd>
                  {!result && !pending && (
                    <button type="button" onClick={() => edit(f)} className="text-small text-fg underline underline-offset-4">
                      Change<span className="sr-only">: {f.label}</span>
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {!result && (
        <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {reviewing ? (
            <Button variant="secondary" disabled={pending} onClick={() => edit(c.fields[0])}>
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" icon={reviewing ? null : "arrow"} disabled={pending} aria-describedby={reviewing && !live ? noticeId : undefined}>
            {!reviewing ? c.buttons.review : pending ? "Sending…" : live ? c.buttons.send : c.buttons.preview}
          </Button>
        </div>
      )}

      {result && (
        <div className="mt-10 rounded-md border-2 border-fg bg-canvas p-6 sm:p-8">
          <h3 ref={focusOnMount} tabIndex={-1} className="font-display text-display-sm outline-none">
            {result === "preview" ? r.previewTitle : result === "sent" ? r.sentTitle : r.failedTitle}
          </h3>
          <p className="mt-3 text-fg-muted">{result === "preview" ? r.previewBody : result === "sent" ? r.sentBody : result === "limited" ? r.limitedBody : r.failedBody}</p>
          {result !== "sent" && (
            <>
              <label htmlFor={`${kind}-text`} className="mt-6 block text-small font-medium">
                Your {c.noun}
              </label>
              <textarea id={`${kind}-text`} ref={textRef} readOnly rows={10} value={formatIntake(kind, values, role?.title)} className="mt-2 block w-full resize-y rounded-md border border-fg-muted bg-surface px-4 py-3 font-sans text-small leading-relaxed" />
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button onClick={copy}>{c.buttons.copy}</Button>
                <Button variant="secondary" onClick={() => edit(c.fields[0])}>
                  {c.buttons.edit}
                </Button>
              </div>
              <p role="status" className="mt-4 min-h-[1.5em] text-small font-medium">
                {copyState === "copied" ? "Copied to your clipboard." : copyState === "failed" ? "Couldn’t copy automatically — select the text above and copy it manually." : ""}
              </p>
            </>
          )}
        </div>
      )}
    </form>
  );
}
