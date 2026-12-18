import { HorizontalGallery } from "@/components/media/horizontal-gallery";
import { work } from "@/content/home";
import { projects } from "@/content/projects";
import { ProjectCard } from "./project-card";
import { SectionHeading } from "./section-heading";

/** SECTION 4 — Selected Work. An Ink chapter with a horizontal gallery. */
export function SelectedWork() {
  return (
    <section aria-labelledby="work-title" className="surface-ink paper bg-band text-fg">
      <HorizontalGallery
        label="Selected projects"
        header={
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading id="work-title" eyebrow={work.eyebrow} lines={work.headline} emphasis={work.headlineEmphasis} size="lg" />
            <p className="max-w-[34ch] text-small text-fg-muted lg:text-right">{work.intro}</p>
          </div>
        }
      >
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} />
        ))}
      </HorizontalGallery>
    </section>
  );
}
