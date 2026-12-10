import { useEffect, useRef } from "react";
import { LEVELS, motion, settled, smoothstep, square } from "./stage.js";

// The landing spiral, drawn on a single canvas that is cleared and redrawn every frame. The
// motion itself is in stage.js (the intro is chosen by --intro in CSS). It used to be 80 animated page elements:
// browsers had to restyle and repaint each one every frame, which made the motion stutter, and
// some browsers left pieces of the big intro squares painted at the sides after they were gone.
// A canvas that is wiped every frame can't leave anything behind.
export default function LandingStage() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    // The canvas's CSS fade-in starts at the same moment as the hero text animations; timing
    // the spiral from it keeps the two in step. (Its start time is known once it's ready.)
    let origin = performance.now();
    const fadeIn = canvas.getAnimations?.()[0];
    if (fadeIn?.startTime != null) origin = fadeIn.startTime;
    else fadeIn?.ready.then((a) => { if (a.startTime != null) origin = a.startTime; }, () => {});
    let s, W, H, dpr, raf = 0, onScreen = true;

    // Settings come from CSS (.r27 .pg in redesign.css), so phones can override them there.
    const measure = () => {
      const css = getComputedStyle(canvas);
      const n = (name, fallback) => {
        const v = parseFloat(css.getPropertyValue(name));
        return Number.isFinite(v) ? v : fallback;
      };
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      s = {
        k: n("--k", 0.65), rush: n("--rush", 26), dl: n("--dl", 0.9), twa: n("--twa", 2.5), rEnd: n("--rEnd", 0.87), rotEnd: n("--rotEnd", 8),
        twistSettle: n("--twist-settle", 0), fadeFrom: n("--fade-from", 1e3), fadeTo: n("--fade-to", 2e3),
        minLine: n("--min-line", 0), drift: n("--drift", 1), driftTurn: n("--drift-turn", 1.5),
        intro: css.getPropertyValue("--intro").trim() || "zoom", buildSpeed: n("--build-speed", 1),
        buildCurve: css.getPropertyValue("--build-curve").trim() || "even",
        size: Math.min(n("--size-h", 0.76) * H, n("--size-w", 0.64) * W),
        cy: n("--cy", 0.51) * H,
        color: css.getPropertyValue("--cream").trim() || "#f1e6c8",
      };
    };

    const draw = (f) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = s.color;
      // The design's line: a border of S × 0.0026, which browsers round down to whole CSS
      // pixels (at least 1). On every landing size we use that comes to 1px.
      const border = Math.max(1, Math.floor(s.size * 0.0026));
      const half = (s.size - border) / 2; // lines run along the inside edge of each square
      for (let i = 0; i < LEVELS; i++) {
        const q = square(i, f);
        let alpha = q.alpha * (1 - smoothstep(s.fadeFrom, s.fadeTo, q.u));
        if (alpha < 0.003) continue;
        const z = q.scale * dpr; // square's own units → device pixels
        let width = border;
        if (border * z < s.minLine) {
          // Thinner than --min-line device pixels: draw it that wide but fainter. Same amount
          // of light, but a steady line instead of one that flickers between pixels.
          alpha *= (border * z) / s.minLine;
          width = s.minLine / z;
        }
        const a = (q.angle * Math.PI) / 180;
        const c = Math.cos(a) * z, sn = Math.sin(a) * z;
        ctx.setTransform(c, sn, -sn, c, (W / 2) * dpr, s.cy * dpr);
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width;
        ctx.strokeRect(-half, -half, 2 * half, 2 * half);
      }
    };

    const current = () => (reduce.matches ? settled(s) : motion((performance.now() - origin) / 1000, s));
    const tick = (now) => {
      if (window.devicePixelRatio !== dpr) measure(); // zoomed, or moved to another screen
      draw(motion((now - origin) / 1000, s));
      raf = requestAnimationFrame(tick);
    };
    // Animate only while the landing is on screen and the visitor hasn't asked for less motion.
    const update = () => {
      const run = onScreen && !reduce.matches;
      if (run && !raf) raf = requestAnimationFrame(tick);
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (reduce.matches) draw(settled(s));
    };

    measure();
    draw(current());
    update();
    const resize = new ResizeObserver(() => { measure(); draw(current()); });
    resize.observe(canvas);
    const visibility = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); });
    visibility.observe(canvas);
    reduce.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      visibility.disconnect();
      reduce.removeEventListener("change", update);
    };
  }, []);

  return <canvas ref={ref} className="stage" aria-hidden="true" />;
}
