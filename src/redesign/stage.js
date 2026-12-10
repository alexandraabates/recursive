// The landing spiral's motion, as plain functions of time. The zoom intro is a one-to-one port
// of the design's CSS animation (the Site board of the design canvas): the same keyframes, easing
// curves and formulas. The build intro is draft C of the same canvas. LandingStage.jsx draws it.

export const LEVELS = 80;

// CSS cubic-bezier(x1, y1, x2, y2): the eased value for progress x (0–1), solved the way
// browsers do (Newton's method, with bisection as a fallback).
export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t;
  const Y = (t) => ((ay * t + by) * t + cy) * t;
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = X(t) - x;
      if (Math.abs(err) < 1e-7) return Y(t);
      const d = dX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0, hi = 1;
    t = x;
    while (hi - lo > 1e-7) {
      const v = X(t);
      if (Math.abs(v - x) < 1e-7) break;
      if (v < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return Y(t);
  };
}

const RUSH = cubicBezier(0.22, 0.6, 0.3, 1);
const MORPH = cubicBezier(0.45, 0, 0.25, 1);
const EASE_IN_OUT = cubicBezier(0.42, 0, 0.58, 1);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, p) => a + (b - a) * p;
export const smoothstep = (a, b, x) => {
  const p = clamp01((x - a) / (b - a));
  return p * p * (3 - 2 * p);
};

// How many squares the loop has moved `time` seconds in. The design moves one square outward
// every --dl, forever. After the intro (2.6·k s) this speed eases from 1 to --drift squares per
// --dl over --drift-turn seconds: -1 keeps the pace but turns it inward, so squares shrink into
// the centre and fade there; 0 brings the spiral to rest; 1 is the design.
function drift(time, s) {
  const x = time - 2.6 * s.k, L = Math.max(0, s.driftTurn);
  // Seconds since the intro, each counted by how far the turn had got then (∫ smoothstep).
  let turned = 0;
  if (x > 0) turned = x < L ? L * ((x / L) ** 3 - (x / L) ** 4 / 2) : x - L / 2;
  return (time + (s.drift - 1) * turned) / s.dl;
}

// The "build" intro (draft C on the design canvas): how many squares the spiral has moved inward
// `time` seconds in. --build-speed is its speed at the start, as a share of the drift's pace (one
// square every --dl). The speed changes until BUILD_SQUARES have come in, when it is the drift's
// pace, and --build-curve says how: "even" at a steady rate; "out" quickly at first, then levelling
// off into the drift's pace. Below 1 the build starts slow and speeds up (.342 with "out": the
// squares take about 2.3s, 1.9s, 1.7s, 1.5s, 1.4s… and the spiral is full at 30s); 1 keeps the
// drift's pace; 2 or 4 start fast and slow down.
const BUILD_SQUARES = 26;
function built(time, s) {
  const k = Math.max(0.05, s.buildSpeed ?? 1);
  const out = s.buildCurve === "out";
  // The speed's share of the drift's pace p of the way through is k + (1 - k)·p ("even") or
  // k + (1 - k)·(2p - p²) ("out"). Its average sets how long the build takes.
  const end = (BUILD_SQUARES * s.dl) / (out ? (2 + k) / 3 : (1 + k) / 2);
  if (time >= end) return BUILD_SQUARES + (time - end) / s.dl;
  const p = time / end;
  return (end / s.dl) * (k * p + (1 - k) * (out ? p * p - (p * p * p) / 3 : (p * p) / 2));
}

// The spiral's animated numbers `time` seconds after the landing appeared. `s` holds the
// settings from CSS (.r27 .pg in redesign.css).
//
// With --intro: build, the spiral looks settled from the first frame (no zoom, morph or twist)
// and starts as a single full-size square: the first square sits at depth `born`, and squares
// further in don't exist yet. As the drift carries it inward, each new square fades in at the
// edge, until the spiral is full and the build no longer shows.
//
// With --intro: zoom, each line is one of the design's keyframe animations:
//   t    rush (0 → --rush, 26 in the design; fast, then easing off) plus loop (0 → 1 every --dl, forever): how far the
//        zoom has gone, in steps of one square. The picture repeats every square, so only the
//        loop's fraction is used; with --drift it runs backwards after the intro (see drift()).
//   r    size of each square relative to the one outside it   (morph, .92 → --rEnd)
//   rot  degrees each square turns relative to the one outside (morph, 4 → --rotEnd)
//   edge how far out squares stay visible; the intro starts 12 steps further out (morph)
//   tw   twist: rocks rot by ±--twa every 6s. With --twist-settle > 0 it plays during the
//        intro, then comes to rest over that many seconds instead of rocking forever.
export function motion(time, s) {
  if (s.intro === "build") {
    const D = built(time, s);
    // t puts a square at depth D exactly (the first one): u = i - 12 - t = i - 24 + frac(D).
    return { t: 12 - (D - Math.floor(D)), r: s.rEnd, rot: s.rotEnd, edge: 0, tw: 0, born: D };
  }
  const t1 = (s.rush ?? 26) * RUSH(clamp01(time / (2.6 * s.k)));
  const d = drift(time, s), t2 = d - Math.floor(d);
  const m = MORPH(clamp01((time - s.k) / (1.6 * s.k)));
  const turn = Math.floor(time / 6), q = (time % 6) / 6;
  let tw = mix(-s.twa, s.twa, EASE_IN_OUT(turn % 2 ? 1 - q : q));
  if (s.twistSettle > 0) tw *= 1 - smoothstep(2.6 * s.k, 2.6 * s.k + s.twistSettle, time);
  return { t: t1 + t2, r: mix(0.92, s.rEnd, m), rot: mix(4, s.rotEnd, m), edge: mix(-12, 0, m), tw };
}

// The spiral at rest at the end of the intro (used when the visitor asks for reduced motion).
export const settled = (s) => ({ t: 26, r: s.rEnd, rot: s.rotEnd, edge: 0, tw: 0 });

// Square i (0 = outermost) in frame f: u is how many steps it sits inside the outermost fully
// visible square, angle its turn in degrees, scale its size relative to --S, alpha its opacity.
// Squares deeper than f.born (the build intro's first square) aren't there yet.
export function square(i, f) {
  const u = i - 12 - f.t;
  const born = u <= (f.born ?? Infinity) + 1e-6;
  return {
    u,
    angle: u * (f.rot + f.tw),
    scale: Math.min(f.r ** u, 4),
    alpha: born ? Math.min(0.955 ** u, 1) * clamp01(u - f.edge + 1) : 0,
  };
}
