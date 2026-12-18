import Link from "next/link";
import Image from "next/image";
import { MediaPlaceholder } from "@/components/media/media-placeholder";
import { ArrowRight } from "@/components/ui/icons";
import { pad } from "@/content/navigation";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/cn";

/*
 * Gallery card. Frame proportions vary (portrait / landscape / square) for an
 * editorial rhythm. Mobile sizes by width; desktop sizes by viewport height
 * so the pinned gallery always fits one screen.
 * Shows ONLY approved fields — name now; summary, disciplines and imagery
 * appear automatically once they are added to src/content/projects.ts.
 */

const frames: Record<Project["frame"], string> = {
  portrait: "w-[70vw] sm:w-[19rem] aspect-[4/5] lg:w-auto lg:h-[min(46vh,30rem)]",
  landscape: "w-[84vw] sm:w-[28rem] aspect-[3/2] lg:w-auto lg:h-[min(40vh,26rem)]",
  square: "w-[76vw] sm:w-[22rem] aspect-square lg:w-auto lg:h-[min(42vh,27rem)]",
};

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const meta = project.disciplines.length ? project.disciplines.join(" · ") : "Case study in preparation";
  return (
    <Link href={project.href} className="group/card block">
      <div className={cn("relative overflow-hidden rounded-sm", frames[project.frame])}>
        <div className="h-full w-full transition-transform duration-[var(--animate-duration-slow)] ease-[var(--ease-cinematic)] group-hover/card:scale-[1.03] group-focus-visible/card:scale-[1.03]">
          {project.image ? (
            <Image src={project.image} alt="" fill sizes="(min-width: 64rem) 40vw, 84vw" className="object-cover" />
          ) : (
            <MediaPlaceholder label={`${project.name} project imagery`} tone={index % 3 === 1 ? "lilac" : "paper"} className="h-full w-full" />
          )}
        </div>
      </div>
      <div className="mt-5 flex items-start gap-4">
        <span className="eyebrow pt-2 tabular-nums text-fg-muted">{pad(index + 1)}</span>
        <div className="flex-1">
          <h3 className="flex items-center gap-3 font-display text-display-sm">
            {project.name}
            <ArrowRight className="-translate-x-2 text-[0.7em] opacity-0 transition-[opacity,translate] duration-[var(--animate-duration-base)] group-hover/card:translate-x-0 group-hover/card:opacity-100 group-focus-visible/card:translate-x-0 group-focus-visible/card:opacity-100" />
          </h3>
          <p className="mt-1 text-small text-fg-muted">{project.summary ?? meta}</p>
        </div>
      </div>
    </Link>
  );
}
