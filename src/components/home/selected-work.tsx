import { HorizontalGallery } from "@/components/media/horizontal-gallery";
import { Reveal } from "@/components/motion/reveal";
import { TextLink } from "@/components/ui/text-link";
import { work } from "@/content/home";
import { publicProjects } from "@/content/projects";
import { ProjectCard } from "./project-card";
import { SectionHeading } from "./section-heading";

/**
 * SECTION 4 — Selected Work. An Ink chapter.
 *
 * Renders ONLY projects approved for public use (publicProjects). While none
 * are approved it becomes a purely typographic editorial note — no cards, no
 * frames, nothing that could read as portfolio work. The gallery returns
 * automatically once a project's publicUseConfirmed is set to true.
 */
export function SelectedWork() {
  const heading = (
    <SectionHeading id="work-title" eyebrow={work.eyebrow} lines={work.headline} emphasis={work.headlineEmphasis} size="lg" />
  );

  if (publicProjects.length === 0) {
    return (
      <section aria-labelledby="work-title" className="surface-ink paper bg-band text-fg">
        <div className="container-site grid gap-12 py-section lg:grid-cols-12 lg:items-end lg:gap-6">
          <div className="lg:col-span-7">{heading}</div>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.2}>
            <span aria-hidden="true" className="block h-px w-14 bg-creative" />
            <p className="mt-6 font-display text-display-sm italic">{work.pending}</p>
            <TextLink href="/services" className="mt-8 text-small font-medium" icon>
              In the meantime, explore what we do
            </TextLink>
          </Reveal>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="work-title" className="surface-ink paper bg-band text-fg">
      <HorizontalGallery
        label="Selected projects"
        header={
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            {heading}
            <p className="max-w-[34ch] text-small text-fg-muted lg:text-right">{work.intro}</p>
          </div>
        }
      >
        {publicProjects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} index={i} />
        ))}
      </HorizontalGallery>
    </section>
  );
}
