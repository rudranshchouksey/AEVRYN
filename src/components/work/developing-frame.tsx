/**
 * Work empty-state visual: an empty frame in the darkroom, where something is
 * slowly developing. Purely decorative and deliberately imageless — it must
 * never read as a portfolio item. Static under reduced motion.
 */
export function DevelopingFrame() {
  return (
    <div aria-hidden="true" className="relative aspect-[4/5] w-full max-w-[26rem]">
      <div className="absolute inset-0 overflow-hidden rounded-sm border border-line-strong">
        <div className="developing absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,var(--color-lilac),transparent)] blur-2xl" />
      </div>
      {["top-3 left-3 border-t border-l", "top-3 right-3 border-t border-r", "bottom-3 left-3 border-b border-l", "right-3 bottom-3 border-r border-b"].map((c) => (
        <span key={c} className={`absolute size-4 border-fg ${c}`} />
      ))}
      <span className="eyebrow absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-fg-muted">In development</span>
    </div>
  );
}
