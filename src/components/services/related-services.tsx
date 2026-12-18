import Link from "next/link";
import { ServiceMotif } from "@/components/home/service-motif";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { ArrowRight } from "@/components/ui/icons";
import { pad } from "@/content/navigation";
import { services } from "@/content/services";

/** Links to divisions that commonly work alongside this one. */
export function RelatedServices({ slugs, id }: { slugs: readonly string[]; id: string }) {
  const items = slugs.map((s) => services.find((x) => x.slug === s)).filter((x): x is (typeof services)[number] => !!x);
  return (
    <section aria-labelledby={id} className="container-site py-section-sm">
      <h2 id={id} className="eyebrow text-fg-muted">
        Often works alongside
      </h2>
      <Stagger as="ul" className="mt-8 grid gap-6 md:grid-cols-3">
        {items.map((s) => (
          <StaggerItem as="li" key={s.slug}>
            <Link href={s.href} className="group/rel block">
              <ServiceMotif motif={s.motif} active={false} className="aspect-[16/10] w-full rounded-md transition-transform duration-[var(--animate-duration-slow)] ease-[var(--ease-cinematic)] group-hover/rel:-translate-y-1" />
              <p className="mt-4 eyebrow tabular-nums text-fg-muted">{pad(s.index)}</p>
              <p className="mt-1 flex items-center gap-2 font-display text-display-sm">
                {s.name}
                <ArrowRight className="-translate-x-1 text-[0.7em] opacity-0 transition-[opacity,translate] duration-[var(--animate-duration-base)] group-hover/rel:translate-x-0 group-hover/rel:opacity-100 group-focus-visible/rel:opacity-100" />
              </p>
              <p className="mt-1 text-small text-fg-muted">{s.intro}</p>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
