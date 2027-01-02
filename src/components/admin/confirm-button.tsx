"use client";

import { type ReactNode, useId, useRef } from "react";
import { Button } from "@/components/ui/button";

/** A button that asks before it acts. */
export function ConfirmButton({ label, description, title, confirmLabel, disabled, onConfirm, children }: { label: string; /** Names the record, for screen readers. */ description?: string; title: string; confirmLabel: string; disabled?: boolean; onConfirm: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <>
      <Button variant="secondary" disabled={disabled} aria-label={description} onClick={() => dialog.current?.showModal()}>
        {label}
      </Button>
      <dialog ref={dialog} aria-labelledby={titleId} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-md border border-line-strong bg-canvas p-6 text-fg backdrop:bg-ink/60">
        <h3 id={titleId} className="text-display-sm break-words">
          {title}
        </h3>
        <div className="mt-3 text-fg-muted">{children}</div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => dialog.current?.close()}>
            Cancel
          </Button>
          <Button
            disabled={disabled}
            onClick={() => {
              dialog.current?.close();
              onConfirm();
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </dialog>
    </>
  );
}
