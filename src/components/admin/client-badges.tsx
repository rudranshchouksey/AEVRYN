import { cn } from "@/lib/cn";
import { type Stage, STAGES } from "@/lib/studio/clients";

const badge = "inline-flex items-center gap-2 rounded-pill border border-line-strong px-3 py-0.5 text-small whitespace-nowrap";
const marks: Record<Stage, string> = { LEAD: "border border-fg", ACTIVE: "bg-accent", PAST: "bg-fg-muted" };

/** The mark is decoration: the word always says the same. */
export function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span className={badge}>
      <span aria-hidden="true" className={cn("size-2 rounded-full", marks[stage])} />
      {STAGES[stage]}
    </span>
  );
}

export const ArchivedBadge = () => <span className={cn(badge, "font-medium")}>Archived</span>;
