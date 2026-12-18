import { FrameWiden } from "@/components/motion/frame-widen";
import { Reveal, RevealLines, Stagger, StaggerItem } from "@/components/motion/reveal";
import { ScrollHighlight } from "@/components/motion/scroll-highlight";
import { philosophy } from "@/content/home";
import { pad } from "@/content/navigation";

/** SECTION 2 — The Philosophy. An Ink chapter that opens out of the hero. */
export function Philosophy() {
  const [a, b, c] = philosophy.headline;
  return (
    <FrameWiden aria-labelledby="philosophy-title" className="surface-ink paper bg-band text-fg">
      <div className="container-site py-section">
        <p className="eyebrow text-fg-muted">{philosophy.eyebrow}</p>
        <RevealLines as="h2" id="philosophy-title" className="mt-6 max-w-[16ch] text-display-xl">
          <>{a}</>
          <>{b}</>
          <>
            {c} <span className="emphasis">{philosophy.headlineEmphasis}</span>
          </>
        </RevealLines>

        <div className="mt-section-sm grid gap-14 lg:grid-cols-12 lg:gap-6">
          {/* Four forces, one direction */}
          <aside className="lg:col-span-4" aria-label="What AEVRYN brings together">
            <Stagger as="ol" className="border-t border-line">
              {philosophy.pillars.map((p, i) => (
                <StaggerItem as="li" key={p} className="flex items-baseline gap-5 border-b border-line py-4">
                  <span className="eyebrow tabular-nums text-fg-muted">{pad(i + 1)}</span>
                  <span className="font-display text-display-sm italic">{p}</span>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal delay={0.3}>
              <p className="mt-6 flex items-center gap-3 text-small text-fg-muted">
                <span aria-hidden="true" className="h-px w-8 bg-creative" />
                One conversation, from the first sketch.
              </p>
            </Reveal>
          </aside>

          <div className="lg:col-span-7 lg:col-start-6">
            <ScrollHighlight text={philosophy.lead} className="font-display text-display-sm leading-[1.3]" />
            <div className="mt-12 space-y-6">
              {philosophy.body.map((p, i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <p className="max-w-[60ch] text-lede text-fg-muted">{p}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </FrameWiden>
  );
}
