import { Stagger, StaggerItem } from "@/components/motion/reveal";

/** The four parts every future case study will follow — an outline, not content. */
export function CaseStudyOutline({ parts }: { parts: readonly { title: string; body: string }[] }) {
  const numerals = ["I", "II", "III", "IV"];
  return (
    <Stagger as="ol" className="grid gap-px overflow-hidden border-y border-line sm:grid-cols-2 lg:grid-cols-4">
      {parts.map((p, i) => (
        <StaggerItem as="li" key={p.title} className="flex min-h-[14rem] flex-col justify-between border-line py-8 sm:px-6 lg:border-l lg:first:border-l-0 lg:first:pl-0">
          <span className="font-display text-display-md italic text-emphasis">{numerals[i]}</span>
          <div>
            <h3 className="font-display text-display-sm">{p.title}</h3>
            <p className="mt-2 text-small text-fg-muted">{p.body}</p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
