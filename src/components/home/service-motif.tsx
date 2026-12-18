import type { CSSProperties } from "react";
import type { Motif } from "@/content/services";
import { cn } from "@/lib/cn";

/*
 * Eight distinct visual treatments — one per division — drawn as quiet
 * editorial diagrams in the approved palette. Purely decorative (aria-hidden).
 * Each settles into place when `active`; only "signal" and "frames" keep a
 * slow loop while active. All motion lives in CSS (.motif rules in
 * globals.css) and collapses under reduced motion.
 */

const iv = (i: number) => ({ "--i": i }) as CSSProperties;

function Signal() {
  const cols = 14;
  const rows = 9;
  const dots = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      // A diagonal band of "lit" nodes — a signal travelling through a grid.
      const lit = Math.abs(x - y * 1.4 - 2) < 1.6 || (x + y) % 11 === 0;
      dots.push(
        <circle key={`${x}-${y}`} cx={34 + x * 25.5} cy={48 + y * 25.5} r={lit ? 4 : 2.5} className={lit ? "m-lit" : "m-dot"} style={lit ? iv(x + y) : undefined} />,
      );
    }
  }
  return <g>{dots}</g>;
}

function Wireframe() {
  return (
    <g>
      <rect x="50" y="40" width="300" height="220" rx="10" className="m-stroke" />
      <line x1="50" y1="66" x2="350" y2="66" className="m-stroke" />
      <circle cx="66" cy="53" r="3.5" className="m-fill-muted" />
      <circle cx="78" cy="53" r="3.5" className="m-fill-muted" />
      <rect x="70" y="84" width="140" height="14" rx="3" className="m-fill-fg m-slide" style={iv(0)} />
      <rect x="70" y="106" width="100" height="8" rx="3" className="m-fill-muted m-slide" style={iv(1)} />
      <rect x="230" y="84" width="100" height="74" rx="6" className="m-fill-lilac m-slide" style={iv(2)} />
      <rect x="70" y="128" width="70" height="24" rx="12" className="m-fill-accent m-slide" style={iv(3)} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={70 + i * 90} y="176" width="80" height="64" rx="6" className="m-stroke m-slide" style={iv(4 + i)} />
      ))}
    </g>
  );
}

function Letterform() {
  return (
    <g>
      <circle cx="200" cy="150" r="104" className="m-stroke-lilac m-draw" style={{ "--len": 660 } as CSSProperties} />
      <line x1="40" y1="206" x2="360" y2="206" className="m-stroke-creative m-draw" style={{ "--len": 320 } as CSSProperties} />
      <line x1="40" y1="128" x2="360" y2="128" className="m-stroke-creative m-draw" style={{ "--len": 320, "--i": 2 } as CSSProperties} />
      <line x1="200" y1="30" x2="200" y2="270" className="m-stroke-muted m-draw" style={{ "--len": 240, "--i": 3 } as CSSProperties} />
      <text x="200" y="206" textAnchor="middle" className="m-letter">
        Aa
      </text>
    </g>
  );
}

function Billboard() {
  return (
    <g>
      <g className="m-tilt">
        <rect x="58" y="56" width="284" height="188" className="m-fill-creative" />
        <text x="84" y="140" className="m-bill">
          Look
        </text>
        <text x="84" y="210" className="m-bill m-bill-italic">
          twice.
        </text>
      </g>
      <path d="M40 40h26M40 40v26M360 260h-26M360 260v-26" className="m-stroke" />
    </g>
  );
}

function Momentum() {
  const d = "M50 236 C 110 230, 140 200, 180 180 S 250 150, 280 108 S 330 64, 352 52";
  return (
    <g>
      <line x1="50" y1="250" x2="352" y2="250" className="m-stroke-muted" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={110 + i * 70} y1="246" x2={110 + i * 70} y2="254" className="m-stroke-muted" />
      ))}
      <path d={d} className="m-stroke-emph m-draw" style={{ "--len": 420 } as CSSProperties} />
      {[
        [50, 236],
        [180, 180],
        [280, 108],
        [352, 52],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" className="m-fill-creative m-pop" style={iv(i * 2 + 2)} />
      ))}
    </g>
  );
}

function Frames() {
  return (
    <g>
      <rect x="20" y="70" width="360" height="160" className="m-fill-ink" />
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={i}>
          <rect x={30 + i * 29.5} y="80" width="14" height="9" rx="2" className="m-fill-paper" />
          <rect x={30 + i * 29.5} y="211" width="14" height="9" rx="2" className="m-fill-paper" />
        </g>
      ))}
      <g className="m-reel">
        {["m-fill-lilac", "m-fill-paper", "m-fill-creative", "m-fill-lilac", "m-fill-paper"].map((c, i) => (
          <rect key={i} x={34 + i * 70} y="100" width="60" height="100" className={c} />
        ))}
      </g>
      <line x1="60" y1="60" x2="60" y2="240" className="m-playhead" />
    </g>
  );
}

function Voices() {
  return (
    <g>
      <circle cx="150" cy="150" r="78" className="m-fill-lilac m-drift-a" />
      <circle cx="250" cy="150" r="78" className="m-fill-creative m-multiply m-drift-b" />
      <circle cx="200" cy="98" r="62" className="m-stroke-emph m-drift-c" />
    </g>
  );
}

function Steps() {
  return (
    <g>
      <line x1="40" y1="250" x2="360" y2="250" className="m-stroke-muted" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={52 + i * 60} y={250 - (i + 1) * 36} width="52" height={(i + 1) * 36} className={cn("m-rise", i === 4 ? "m-fill-fg" : "m-fill-lilac")} style={iv(i)} />
      ))}
      <g className="m-pop" style={iv(7)}>
        <line x1="304" y1="70" x2="304" y2="34" className="m-stroke" />
        <path d="M304 34 h28 l-8 8 l8 8 h-28z" className="m-fill-creative" />
      </g>
    </g>
  );
}

const motifs: Record<Motif, () => React.JSX.Element> = {
  signal: Signal,
  wireframe: Wireframe,
  letterform: Letterform,
  billboard: Billboard,
  momentum: Momentum,
  frames: Frames,
  voices: Voices,
  steps: Steps,
};

export function ServiceMotif({ motif, active, className }: { motif: Motif; active: boolean; className?: string }) {
  const Drawing = motifs[motif];
  return (
    <div data-active={active} className={cn("motif bg-surface", className)} aria-hidden="true">
      <svg viewBox="0 0 400 300" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
        <Drawing />
      </svg>
    </div>
  );
}
