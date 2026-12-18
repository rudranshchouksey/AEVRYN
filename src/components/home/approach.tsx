import { approach } from "@/content/home";
import { ApproachTimeline } from "./approach-timeline";
import { SectionHeading } from "./section-heading";

/** SECTION 5 — Our Approach. */
export function Approach() {
  return (
    <section aria-labelledby="approach-title" className="paper">
      <div className="container-site py-section">
        <SectionHeading id="approach-title" eyebrow={approach.eyebrow} lines={approach.headline} emphasis={approach.headlineEmphasis} intro={approach.intro} />
        <div className="mt-section-sm">
          <ApproachTimeline />
        </div>
      </div>
    </section>
  );
}
