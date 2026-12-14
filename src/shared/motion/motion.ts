/**
 * Motion primitives — ported from starter/engines/motion.mjs (SET77 kit v0.1) to TypeScript.
 * Semantics are preserved 1:1 (see tests/unit/motion.test.ts, which re-runs the starter cases).
 * Inputs: p normalised 0..1, dt in milliseconds.
 */
export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, Number.isFinite(v) ? v : a));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * clamp(t);
/** Normalised sub-range of a progress value: 0 before a, 1 after b. */
export const range = (p: number, a: number, b: number): number => (b > a ? clamp((p - a) / (b - a)) : p >= b ? 1 : 0);
export const cubicInOut = (p: number): number => {
  p = clamp(p);
  return p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
};
export const cubicOut = (p: number): number => 1 - (1 - clamp(p)) ** 3;
export const cubicIn = (p: number): number => clamp(p) ** 3;
export const quintOut = (p: number): number => 1 - (1 - clamp(p)) ** 5;
/** Cubic bezier easing (CSS semantics), solved by Newton + bisection. */
export function bezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    x = clamp(x);
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-6) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 30; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-6) break;
      if (v < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
/** Signature glide used by the optical timeline (smooth start, long settle). */
export const glide = bezier(0.25, 0.75, 0.2, 1);
export const ioCurve = bezier(0.77, 0, 0.18, 1);

/** Frame-rate independent exponential smoothing: `1-exp(-dt/tau)`. dt clamped to 250ms. */
export const damp = (current: number, target: number, dt: number, tau = 140): number =>
  lerp(current, target, 1 - Math.exp(-clamp(dt, 0, 250) / Math.max(1, tau)));

export function poseMix(a: readonly number[], b: readonly number[], t: number): number[] {
  return a.map((v, i) => lerp(v, b[i] ?? v, t));
}

/** Pose on an arc so neighbouring cards keep a chord of 1.05 × width. Returns [x, y, rotDeg, scale, visible]. */
export function arcPose(index: number, count: number, offset: number, radius: number, width: number, cx: number, cy: number): [number, number, number, number, number] {
  if (count < 1 || radius <= 0 || width <= 0) throw Error('Invalid geometry');
  const step = 2 * Math.asin(clamp((1.05 * width) / (2 * radius), 0, 1));
  const theta = (index - (count - 1) / 2 - offset) * step;
  return [cx + radius * Math.sin(theta), cy - radius * Math.cos(theta), (theta * 180) / Math.PI, 1, Math.abs(theta) < Math.PI * 0.45 ? 1 : 0];
}

export function sceneProgress(y: number, top: number, height: number, viewport: number): number {
  return range(y, top, top + Math.max(1, height - viewport));
}
/** Storyboard: the lens mask opens between p=.74 and p=.90 (docs/01-STORYBOARD.md). */
export function lensMask(p: number, maxRadius: number): number {
  return lerp(0, maxRadius, cubicInOut(range(p, 0.74, 0.9)));
}
/** Radius needed for a circle centred at (x,y) to cover a w×h rectangle completely. */
export function coverRadius(x: number, y: number, w: number, h: number): number {
  return Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
}
