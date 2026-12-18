import { Reveal } from "@/components/motion/reveal";
import { ProjectCard } from "@/components/home/project-card";
import { work } from "@/content/home";
import { publicProjectsFor } from "@/content/projects";

/**
 * Related work for one division. Shows ONLY projects approved for public use
 * and tagged with this division. Until then: the agreed editorial message —
 * no names, no placeholder cards.
 */
export function RelatedWork({ division, id }: { division: string; id: string }) {
  const items = publicProjectsFor(division);
  return (
    <section aria-labelledby={id} className="container-site py-section-sm">
      <div className="grid gap-8 border-t border-line pt-12 lg:grid-cols-12 lg:gap-6">
        <h2 id={id} className="eyebrow text-fg-muted lg:col-span-3">
          Related work
        </h2>
        {items.length === 0 ? (
          <Reveal className="lg:col-span-8 lg:col-start-5">
            <p className="max-w-[30ch] font-display text-display-sm italic">{work.pending}</p>
          </Reveal>
        ) : (
          <ul className="grid gap-10 sm:grid-cols-2 lg:col-span-9">
            {items.map((p, i) => (
              <li key={p.slug}>
                <ProjectCard project={p} index={i} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
