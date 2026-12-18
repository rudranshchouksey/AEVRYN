/**
 * Deterministic "torn paper" clip-paths — the collage language of the brand
 * board, rendered in CSS. Seeded so server and client produce identical
 * output (no hydration mismatch) and every surface tears the same way on
 * every visit.
 */

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Jagged run of points between two corners, in percent. */
function edge(rand: () => number, from: [number, number], to: [number, number], steps: number, amp: number, axis: "x" | "y", inward: 1 | -1) {
  const pts: string[] = [];
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = from[0] + (to[0] - from[0]) * t;
    const y = from[1] + (to[1] - from[1]) * t;
    const j = rand() * amp * inward;
    pts.push(axis === "y" ? `${r2(x)}% ${r2(y + j)}%` : `${r2(x + j)}% ${r2(y)}%`);
  }
  return pts;
}

type Edges = { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean };

/**
 * clip-path polygon with torn edges where requested.
 * `amp` is the tear depth in percent of the element's size.
 */
export function tornPolygon({ seed, edges = { top: true, right: true, bottom: true, left: true }, steps = 22, amp = 2.4 }: { seed: number; edges?: Edges; steps?: number; amp?: number }) {
  const rand = rng(seed);
  const p: string[] = ["0% 0%"];
  if (edges.top) p.push(...edge(rand, [0, 0], [100, 0], steps, amp, "y", 1));
  p.push("100% 0%");
  if (edges.right) p.push(...edge(rand, [100, 0], [100, 100], steps, amp, "x", -1));
  p.push("100% 100%");
  if (edges.bottom) p.push(...edge(rand, [100, 100], [0, 100], steps, amp, "y", -1));
  p.push("0% 100%");
  if (edges.left) p.push(...edge(rand, [0, 100], [0, 0], steps, amp, "x", 1));
  return `polygon(${p.join(", ")})`;
}
