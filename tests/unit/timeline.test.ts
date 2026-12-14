import { describe, expect, test } from 'vitest';
import { opticalState } from '../../src/features/story/optics/timeline.ts';

describe('optical timeline', () => {
  test('endpoints: assembled hero at 0, photograph owns the frame at 1', () => {
    const a = opticalState(0), b = opticalState(1);
    expect(a.explode).toBe(0); expect(a.portal).toBe(0); expect(a.heroCopy).toBe(1); expect(a.canvasOpacity).toBe(1);
    expect(b.explode).toBe(0); expect(b.portal).toBe(1); expect(b.canvasOpacity).toBe(0); expect(b.plateCopy).toBe(1);
  });
  test('lens is fully exploded during the light hold and re-assembled before the portal opens', () => {
    expect(opticalState(0.5).explode).toBeCloseTo(1, 5);
    expect(opticalState(0.74).explode).toBeCloseTo(0, 5);
    expect(opticalState(0.74).azimuth).toBeCloseTo(0, 9); // centred: mask pivot = projected lens centre
  });
  test('portal only between .74 and .90 (storyboard)', () => {
    expect(opticalState(0.739).portal).toBe(0); expect(opticalState(0.9).portal).toBe(1);
  });
  test('deterministic and reversible (forward == backward sampling)', () => {
    const ps = Array.from({ length: 201 }, (_, i) => i / 200);
    const fwd = ps.map(opticalState);
    const bwd = [...ps].reverse().map(opticalState).reverse();
    expect(bwd).toEqual(fwd);
  });
  test('continuity: per-step change shrinks ~10x when sampling 10x finer (no discontinuities)', () => {
    const maxDelta = (steps: number) => {
      const out: Record<string, number> = {};
      let prev = opticalState(0);
      for (let i = 1; i <= steps; i++) {
        const s = opticalState(i / steps);
        for (const k of Object.keys(s) as (keyof typeof s)[]) out[k] = Math.max(out[k] ?? 0, Math.abs(s[k] - prev[k]));
        prev = s;
      }
      return out;
    };
    const coarse = maxDelta(1000), fine = maxDelta(10000);
    for (const k of Object.keys(coarse)) expect(fine[k]!, k).toBeLessThan(coarse[k]! * 0.2 + 1e-9);
  });
  test('NaN / out of range input is clamped', () => {
    expect(opticalState(NaN)).toEqual(opticalState(0));
    expect(opticalState(4)).toEqual(opticalState(1));
  });
});
