import { SectionHeading } from "@/components/home/section-heading";
import type { Faq } from "@/content/services-pages/types";
import { FaqList } from "./faq-list";

/** FAQ section. Server-side filter: unconfirmed answers never render or ship. */
export function Faqs({ items, id, eyebrow = "Questions" }: { items: readonly Faq[]; id: string; eyebrow?: string }) {
  const confirmed = items.filter((f) => f.confirmed).map(({ q, a }) => ({ q, a }));
  if (!confirmed.length) return null;
  return (
    <section aria-labelledby={id} className="container-site py-section-sm">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <SectionHeading id={id} eyebrow={eyebrow} lines={["Good questions,"]} emphasis="answered." size="lg" className="lg:col-span-4" />
        <FaqList items={confirmed} className="lg:col-span-7 lg:col-start-6" />
      </div>
    </section>
  );
}
