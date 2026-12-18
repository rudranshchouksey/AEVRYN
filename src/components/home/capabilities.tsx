import { capabilities } from "@/content/home";
import { SectionHeading } from "./section-heading";
import { ServiceExplorer } from "./service-explorer";

/** SECTION 3 — The Capabilities. */
export function Capabilities() {
  return (
    <section aria-labelledby="capabilities-title" className="paper">
      <div className="container-site py-section">
        <SectionHeading
          id="capabilities-title"
          eyebrow={capabilities.eyebrow}
          lines={capabilities.headline}
          emphasis={capabilities.headlineEmphasis}
          intro={capabilities.intro}
        />
        <div className="mt-section-sm">
          <ServiceExplorer />
        </div>
      </div>
    </section>
  );
}
