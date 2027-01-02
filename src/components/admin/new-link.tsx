"use client";

import { useState } from "react";
import { control } from "@/components/admin/password-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/** A secret link, shown once. `children` says who may have it. */
export function NewLink({ label, link, children }: { label: string; link: string; children: React.ReactNode }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  return (
    <div className="mt-6 max-w-3xl rounded-md border border-line-strong p-5">
      <p>
        <strong className="font-medium">Copy this link now.</strong> It won&rsquo;t be shown again. {children}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <input aria-label={label} readOnly value={link} onFocus={(event) => event.target.select()} className={cn(control, "min-w-0 flex-1 basis-64 border border-fg-muted")} />
        <Button onClick={() => navigator.clipboard.writeText(link).then(() => setCopied("yes"), () => setCopied("failed"))}>{copied === "yes" ? "Copied" : "Copy link"}</Button>
      </div>
      {copied === "failed" && <p className="mt-2 text-small">Your browser didn&rsquo;t allow copying. Select the link and copy it yourself.</p>}
    </div>
  );
}
