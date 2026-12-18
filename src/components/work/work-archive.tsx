"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MediaPlaceholder } from "@/components/media/media-placeholder";
import { ArrowRight } from "@/components/ui/icons";
import { pad } from "@/content/navigation";
import type { Project } from "@/content/projects";
import { services } from "@/content/services";
import { cn } from "@/lib/cn";

/*
 * Editorial archive of APPROVED projects only (the page passes
 * publicProjects). A numbered typographic index; on desktop the hovered or
 * focused row's image shows in a sticky frame. Division filters appear only
 * for divisions that have approved work.
 */
export function WorkArchive({ projects }: { projects: readonly Project[] }) {
  const [filter, setFilter] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const used = services.filter((s) => projects.some((p) => p.divisions.includes(s.slug)));
  const shown = filter ? projects.filter((p) => p.divisions.includes(filter)) : projects;
  const current = shown[active] ?? shown[0];

  return (
    <div>
      {used.length > 1 && (
        <div role="group" aria-label="Filter by division" className="flex flex-wrap gap-2">
          {[{ slug: null, name: "All work" }, ...used.map((s) => ({ slug: s.slug as string | null, name: s.name }))].map((f) => (
            <button
              key={f.name}
              type="button"
              aria-pressed={filter === f.slug}
              onClick={() => {
                setFilter(f.slug);
                setActive(0);
              }}
              className={cn("min-h-11 rounded-pill border px-5 text-small font-medium transition-colors", filter === f.slug ? "border-fg bg-fg text-canvas" : "border-line-strong hover:border-fg")}
            >
              {f.name}
            </button>
          ))}
        </div>
      )}
      <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-6">
        <ol className="lg:col-span-7">
          {shown.map((p, i) => (
            <li key={p.slug} className="border-b border-line first:border-t">
              <Link
                href={p.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group/row grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 py-6"
              >
                <span className="eyebrow tabular-nums text-fg-muted">{pad(i + 1)}</span>
                <span>
                  <span className="block font-display text-display-md transition-colors group-hover/row:text-link">{p.name}</span>
                  {p.summary && <span className="mt-1 block text-small text-fg-muted">{p.summary}</span>}
                </span>
                <ArrowRight className="text-xl transition-transform group-hover/row:translate-x-1" />
              </Link>
            </li>
          ))}
        </ol>
        <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
          <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-sm">
            {current?.image ? (
              <Image src={current.image} alt="" fill sizes="30vw" className="object-cover" />
            ) : current ? (
              <MediaPlaceholder label={`${current.name} project imagery`} className="h-full w-full" />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
