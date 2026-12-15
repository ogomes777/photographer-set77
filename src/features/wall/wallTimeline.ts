/**
 * Chapter "A parede" — pure timeline. One progress 0..1 (scroll) maps to:
 *   assemble 0→1   scattered tiles converge into a curved panorama (per-tile stagger in the shader)
 *   scene    0→N-1 which plate the panorama shows (fractional = tiles flipping between plates)
 *   breakup  0→1   the panorama disintegrates toward the viewer
 * Same input → same state, in both scroll directions (docs/03: reversible).
 */
import { range } from '../../shared/motion/motion.ts';

export const WALL_SEGMENTS = { assemble: [0, 0.24] as const, scenes: [0.24, 0.84] as const, breakup: [0.86, 1] as const };

export interface WallState { assemble: number; scene: number; breakup: number; dot: number }

export function wallState(p: number, scenes: number): WallState {
  const [a0, a1] = WALL_SEGMENTS.assemble;
  const [s0, s1] = WALL_SEGMENTS.scenes;
  const [b0, b1] = WALL_SEGMENTS.breakup;
  const n = Math.max(1, scenes);
  // each scene holds for 60% of its slot and flips during the last 40%
  const x = range(p, s0, s1) * n;
  const k = Math.min(n - 1, Math.floor(x));
  const f = x - k;
  const flip = k >= n - 1 ? 0 : range(f, 0.6, 1);
  const scene = Math.min(n - 1, k + flip);
  return { assemble: range(p, a0, a1), scene, breakup: range(p, b0, b1), dot: Math.round(scene) };
}

/** Per-tile stagger used by the shader (mirrored here for tests): tile starts at seed·spread. */
export function tileMix(global: number, seed: number, spread = 0.6): number {
  return range(global, seed * spread, seed * spread + (1 - spread));
}
