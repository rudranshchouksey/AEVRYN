import Link from "next/link";
import { ServiceMotif } from "@/components/home/service-motif";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { ArrowRight } from "@/components/ui/icons";
import { pad } from "@/content/navigation";
import { services } from "@/content/services";

/**
 * The eight divisions as a large typographic index — the services overview's
 * signature. Desktop: hovering/focusing a row brightens it, recedes the
 * others, and fades in its point of view and motif in place (no layout
 * shift). Touch: every row shows its point of view beneath the name.
 * Pure CSS — no client JavaScript.
 */
export function ServiceIndex({ label }: { label: string }) {
  return (
    <nav aria-label={label}>
    <Stagger as="ol" className="menu-list border-t border-line" each={0.05}>
      {services.map((s) => (
        <StaggerItem as="li" key={s.slug} className="menu-item border-b border-line">
          <Link
            href={s.href}
            aria-label={`${s.name} — ${s.intro}`}
            className="group/idx grid items-center gap-x-6 gap-y-2 py-6 md:grid-cols-[3rem_minmax(0,1.4fr)_minmax(0,1fr)_7rem] md:py-7"
          >
            <span aria-hidden="true" className="eyebrow tabular-nums text-fg-muted">
              {pad(s.index)}
            </span>
            <span aria-hidden="true" className="font-display text-[clamp(1.75rem,1rem+2.6vw,3.5rem)] leading-[1.05] tracking-[-0.02em] transition-[color,translate] duration-[var(--animate-duration-base)] ease-[var(--ease-cinematic)] group-hover/idx:translate-x-2 group-hover/idx:text-link group-focus-visible/idx:text-link">
              {s.name}
            </span>
            <span aria-hidden="true" className="max-w-[34ch] text-small text-fg-muted transition-opacity duration-[var(--animate-duration-base)] md:opacity-0 md:group-hover/idx:opacity-100 md:group-focus-visible/idx:opacity-100">
              {s.intro}
            </span>
            <span aria-hidden="true" className="hidden items-center justify-end gap-3 md:flex">
              <ServiceMotif motif={s.motif} active={false} className="aspect-[4/3] w-20 rounded-sm opacity-0 transition-opacity duration-[var(--animate-duration-base)] group-hover/idx:opacity-100 group-focus-visible/idx:opacity-100" />
              <ArrowRight className="shrink-0 text-xl" />
            </span>
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
    </nav>
  );
}
