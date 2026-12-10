// The recursive square motifs used around the homepage.

import { u } from "./units.js";

const CREAM = "#f1e6c8";
const GOLD = "#c8b48c";

// The Vortex mark, in a 100×100 box: square i is 78% of the one before and turned 11° further.
// Lines keep the same on-screen width at any icon size; inner squares get lighter and fainter so
// the centre stays readable instead of turning into a bright knot.
function vortex(depth, { outer = 1.2, inner = 0.75, fade = 0.45 } = {}) {
  return Array.from({ length: depth }, (_, i) => {
    const s = 88 * 0.78 ** i;
    const p = depth > 1 ? i / (depth - 1) : 0;          // 0 outermost → 1 innermost
    return (
      <rect key={i} x={50 - s / 2} y={50 - s / 2} width={s} height={s}
        transform={`rotate(${-8 + i * 11} 50 50)`} vectorEffect="non-scaling-stroke"
        strokeWidth={outer + (inner - outer) * p} strokeOpacity={1 - (1 - fade) * p} />
    );
  });
}

// Small icon (topics list, FAQ): the first `depth` squares of the Vortex.
export function Glyph({ size = 26, depth = 4, color = GOLD }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color}
      aria-hidden="true" style={{ flex: "none", overflow: "visible", width: u(size), height: u(size) }}>
      {vortex(depth, { fade: 0.6 })}
    </svg>
  );
}

// Header logo: the Vortex at seven squares (the two smallest were too small to read at 32px).
export function Logo({ size = 32, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={CREAM}
      aria-hidden="true" style={{ flex: "none", overflow: "visible", width: u(size), height: u(size) }}>
      {vortex(7, { outer: 1.2, inner: 0.7, fade: 0.4 })}
    </svg>
  );
}

// Section backdrop: squares that each shrink by `r`, turn `rot`° and fade by `decay`,
// starting at opacity `a0`. The wrapper is sized and placed by the caller.
export function Spiral({ n = 26, rot = 7, r = 0.88, a0 = 0.5, decay = 0.9, w = 1.4 }) {
  const levels = [];
  for (let k = 0; k < n; k++) {
    const a = a0 * decay ** k;
    if (a < 0.02) break;
    levels.push(
      <div key={k} style={{
        position: "absolute", inset: 0,
        border: `${u(w)} solid rgba(241,230,200,${a.toFixed(3)})`,
        transform: `rotate(${k * rot}deg) scale(${(r ** k).toFixed(4)})`,
      }} />
    );
  }
  return levels;
}
