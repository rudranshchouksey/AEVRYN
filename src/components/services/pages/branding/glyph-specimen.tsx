/*
 * Branding opening visual: a single Fraunces italic "g" set as a type
 * specimen, with construction guides drawn in (CSS). Deliberately not an
 * "A" — it must never read as the AEVRYN logo. Decorative.
 * The glyph is SVG <text>, so the baseline guide sits exactly on the
 * baseline; x-height/ascender/descender guides follow Fraunces' proportions.
 */
export function GlyphSpecimen() {
  const base = 300; // baseline y in the 400×420 viewBox
  const size = 340; // font-size in user units
  const guides = [
    { y: base - size * 0.72, label: "Ascender", tone: "var(--line-strong)" },
    { y: base - size * 0.47, label: "x-height", tone: "var(--creative)" },
    { y: base, label: "Baseline", tone: "var(--creative)" },
    { y: base + size * 0.25, label: "Descender", tone: "var(--line-strong)" },
  ];
  return (
    <svg viewBox="0 0 400 420" aria-hidden="true" className="w-full overflow-visible">
      <circle cx="205" cy={base - size * 0.235} r={size * 0.26} fill="none" stroke="var(--color-lilac)" strokeWidth="2" className="glyph-guide" style={{ "--len": 560, "--i": 2 } as React.CSSProperties} />
      {guides.map((g, i) => (
        <g key={g.label}>
          <line x1="0" x2="400" y1={g.y} y2={g.y} stroke={g.tone} strokeWidth="1.25" className="glyph-guide" style={{ "--len": 400, "--i": i } as React.CSSProperties} />
          <text x="400" y={g.y - 7} textAnchor="end" className="glyph-label" style={{ "--i": i } as React.CSSProperties}>
            {g.label}
          </text>
        </g>
      ))}
      <text x="205" y={base} textAnchor="middle" className="glyph-g">
        g
      </text>
    </svg>
  );
}
