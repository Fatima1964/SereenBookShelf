// Selected geometry and timing primitives from alexgreensh/anidoodle at 4ae27d2.
// Copyright 2026 Alex Greenshpun, licensed under Apache-2.0.
// Excerpted from canvas-core/core.ts and three-core/time.ts for this reader.
// License and upstream NOTICE are in public/licenses/anidoodle/.
export type P = [number, number];
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

export const sample = (pts: P[], closed = false, per = 10): P[] => {
  if (pts.length < 2) return pts;
  const n = pts.length, at = (i: number): P => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]), out: P[] = [], segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) { const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  out.push(closed ? out[0] : pts[n - 1]);
  return out;
};
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** progress of frame f through [a, b]: 0 before, 1 after */
export const seg = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : clamp01((f - a) / (b - a)));

export type Ease = (t: number) => number;
const back = 1.70158;
export const ease = {
  outCubic: ((t) => 1 - (1 - t) ** 3) as Ease,
  inOutCubic: ((t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)) as Ease,
  inOutSine: ((t) => -(Math.cos(Math.PI * t) - 1) / 2) as Ease,
  /** overshoots then lands: pops, drops, arrivals */
  outBack: ((t) => 1 + (back + 1) * (t - 1) ** 3 + back * (t - 1) ** 2) as Ease,
};
/** eased progress of frame f through [a, b] */
export const tween = (f: number, a: number, b: number, e: Ease = ease.inOutCubic) => e(seg(f, a, b));

/**
 * A damped spring kicked at frame `at`: returns the displacement (starting at 1, ringing down to 0)
 * at frame f. Multiply by an amplitude for follow-through (an antenna after a stop, a jar swinging
 * after a turn). Closed form, so frame 300 never needs frames 0-299. freq in Hz, damping 0-1.
 */
export const spring = (f: number, at: number, fps: number, freq = 2.2, damping = 0.28) => {
  // a 0 fps or a 0 Hz spring has no time to ring in: it would return NaN, and a NaN position draws nothing
  if (!(fps > 0) || !Number.isFinite(fps)) throw new Error(`spring: fps must be a positive number of frames per second (got ${fps})`);
  if (!(freq > 0) || !Number.isFinite(freq)) throw new Error(`spring: freq must be a positive number of Hz (got ${freq})`);
  if (f < at) return 0;
  const t = (f - at) / fps, w = 2 * Math.PI * freq, z = Math.min(0.999, Math.max(0, damping)), wd = w * Math.sqrt(1 - z * z);
  return Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
