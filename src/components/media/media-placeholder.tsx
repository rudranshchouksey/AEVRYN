import { cn } from "@/lib/cn";

/**
 * Clearly-labelled stand-in for media that hasn't been approved yet.
 * Never disguised as real imagery: a hatched field, a "Placeholder" label and
 * a caption saying exactly what belongs here. Swap for <Image> when the
 * approved asset exists — the frame keeps its aspect ratio so layout holds.
 */

type Tone = "paper" | "ink" | "lilac" | "persimmon";

const tones: Record<Tone, string> = {
  paper: "bg-surface text-fg",
  ink: "surface-ink bg-canvas text-fg",
  lilac: "surface-lilac bg-canvas text-fg",
  persimmon: "bg-persimmon text-ink",
};

export function MediaPlaceholder({
  label,
  kind = "Image",
  tone = "paper",
  className,
  compact = false,
}: {
  /** What belongs here, e.g. "EARO AI — project imagery". */
  label: string;
  kind?: "Image" | "Photograph" | "Portrait" | "Video";
  tone?: Tone;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={`${kind} placeholder: ${label}. Approved media not yet supplied.`}
      data-placeholder
      className={cn("relative isolate overflow-hidden", tones[tone], className)}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-70 [background-image:repeating-linear-gradient(135deg,var(--line)_0_1px,transparent_1px_14px)]"
      />
      <div aria-hidden="true" className={cn("absolute flex flex-col gap-1", compact ? "inset-x-3 bottom-3" : "inset-x-5 bottom-5")}>
        <span className="eyebrow">{kind} placeholder</span>
        {!compact && <span className="text-small opacity-80">{label} — awaiting approved media</span>}
      </div>
      <span aria-hidden="true" className={cn("absolute size-3 border-l border-t border-current opacity-60", compact ? "left-3 top-3" : "left-5 top-5")} />
      <span aria-hidden="true" className={cn("absolute size-3 border-r border-t border-current opacity-60", compact ? "right-3 top-3" : "right-5 top-5")} />
    </div>
  );
}
