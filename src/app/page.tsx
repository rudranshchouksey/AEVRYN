import { brand, taglineParts } from "@/content/brand";

/** Stage 1 holding page — replaced by the cinematic homepage in Stage 3. */
export default function Home() {
  const [made, seen] = taglineParts;
  return (
    <section className="paper container-site flex min-h-dvh flex-col justify-end py-section-sm">
      <p className="eyebrow text-fg-muted">{brand.name} · Creative · Technology · Culture</p>
      <h1 className="mt-6 max-w-[14ch] text-display-xl">
        {made} <span className="emphasis">{seen}</span>
      </h1>
      <p className="mt-8 max-w-prose text-lede text-fg-muted">{brand.descriptor}</p>
    </section>
  );
}
