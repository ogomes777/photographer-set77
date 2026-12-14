import { describe, expect, test } from 'vitest';
import { arcPose, bezier, clamp, coverRadius, cubicInOut, damp, lensMask, range, sceneProgress } from '../../src/shared/motion/motion.ts';
import { createScrubber } from '../../src/shared/media/video-scrub.ts';

// Cases 1–4 are the starter's original tests (starter/tests/engines.test.mjs), re-run against the TS port.
describe('motion (starter parity)', () => {
  test('clamp, range and reverse determinism', () => {
    expect(clamp(NaN)).toBe(0); expect(range(-1, 0, 1)).toBe(0); expect(range(3, 0, 1)).toBe(1);
    expect(cubicInOut(0.5)).toBe(0.5); expect(sceneProgress(500, 0, 1500, 500)).toBe(0.5);
    expect(lensMask(0.74, 100)).toBe(0); expect(lensMask(0.9, 100)).toBe(100);
  });
  test('inertia timestep consistency', () => {
    expect(Math.abs(damp(damp(0, 1, 8), 1, 8) - damp(0, 1, 16))).toBeLessThan(1e-10);
  });
  test('arc spacing keeps 1.05×width chord', () => {
    const a = arcPose(0, 6, 0, 1000, 100, 500, 900), b = arcPose(1, 6, 0, 1000, 100, 500, 900);
    expect(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - 105)).toBeLessThan(1e-8);
  });
});
describe('motion (additions)', () => {
  test('bezier matches endpoints and is monotone for glide', () => {
    const g = bezier(0.25, 0.75, 0.2, 1);
    expect(g(0)).toBeCloseTo(0, 5); expect(g(1)).toBeCloseTo(1, 5);
    let prev = -1; for (let i = 0; i <= 100; i++) { const v = g(i / 100); expect(v).toBeGreaterThanOrEqual(prev - 1e-9); prev = v; }
    expect(bezier(0, 0, 1, 1)(0.3)).toBeCloseTo(0.3, 4);
  });
  test('reverse scrubbing is deterministic (same p → same value)', () => {
    const forward = [0.1, 0.5, 0.8, 0.95].map((p) => lensMask(p, 500));
    const backward = [0.95, 0.8, 0.5, 0.1].map((p) => lensMask(p, 500)).reverse();
    expect(backward).toEqual(forward);
  });
  test('coverRadius covers all corners', () => {
    expect(coverRadius(0, 0, 3, 4)).toBe(5); expect(coverRadius(1.5, 2, 3, 4)).toBe(2.5);
  });
});

class FakeVideo extends EventTarget {
  duration = 10; _t = 0; seeking = false; calls = 0;
  get currentTime() { return this._t; }
  set currentTime(v: number) { this._t = v; this.seeking = true; this.calls++; }
  finish() { this.seeking = false; this.dispatchEvent(new Event('seeked')); }
}
describe('video scrub (starter parity)', () => {
  test('seek serial, latest target, clamp and cleanup', () => {
    const v = new FakeVideo(), s = createScrubber(v);
    s.move(0, 100); s.move(50, 100); s.move(100, 100);
    expect(v.calls).toBe(1); v.finish(); expect(v.calls).toBe(2); expect(v.currentTime).toBe(8); v.finish();
    s.move(1000, 100); expect(v.currentTime).toBe(10); v.finish();
    s.dispose(); s.setProgress(0); expect(v.currentTime).toBe(10);
  });
  test('NaN duration never seeks', () => {
    const v = new FakeVideo(); v.duration = NaN; const s = createScrubber(v);
    s.setProgress(0.5); s.move(0, 100); s.move(80, 100); expect(v.calls).toBe(0);
  });
});
