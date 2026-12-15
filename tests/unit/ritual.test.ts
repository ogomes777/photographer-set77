import { describe, expect, test } from 'vitest';
import { FilmRitual, defocusBlur, exposureFor, phaseProgress, type Shot } from '../../src/features/ritual/ritual.ts';
import { damp } from '../../src/shared/motion/motion.ts';

const shot = (id: string): Shot => ({ id, scene: 'lab-1', x: 0.5, y: 0.5, focus: 0.5, aperture: 4 });

// Cases 1–5 re-run addons/kinoria/tests/ritual.test.mjs against the TS port.
describe('FilmRitual (add-on parity)', () => {
  test('film capacity and locked shutter', () => {
    const r = new FilmRitual(2);
    r.load();
    expect(r.shoot(shot('a'))).toBe(1);
    expect(r.shoot(shot('b'))).toBe(0);
    expect(() => r.shoot(shot('c'))).toThrow();
  });
  test('no premature archive; time gate', () => {
    const r = new FilmRitual(4, 100);
    r.load();
    r.shoot(shot('x'));
    r.develop(10);
    expect(r.archive()).toEqual([]);
    expect(r.tick(109)).toBe('developing');
    expect(r.tick(110)).toBe('archive');
    expect(r.archive()[0]!.id).toBe('x');
  });
  test('duplicates and invalid states', () => {
    const r = new FilmRitual();
    expect(() => r.shoot(shot('a'))).toThrow();
    r.load();
    r.shoot(shot('a'));
    expect(() => r.shoot(shot('a'))).toThrow();
    r.reset();
    expect(r.phase).toBe('load');
  });
  test('damping independent of frame split (add-on damp(rate) ≡ our damp(tau=1000/rate))', () => {
    const tau = 1000 / 12;
    expect(Math.abs(damp(damp(0, 1, 100, tau), 1, 100, tau) - damp(0, 1, 200, tau))).toBeLessThan(1e-12);
  });
  test('reversible normalized phase', () => {
    expect(phaseProgress(0.5, 0, 1)).toBe(0.5);
    expect(phaseProgress(-1, 0, 1)).toBe(0);
    expect(phaseProgress(2, 0, 1)).toBe(1);
  });
});

describe('FilmRitual (PHOTOGRAPHER SET rules)', () => {
  test('default roll is four frames and exhausting it exposes the roll', () => {
    const r = new FilmRitual();
    r.load();
    for (const id of ['1', '2', '3']) r.shoot(shot(id));
    expect(r.phase).toBe('viewfinder');
    expect(r.shoot(shot('4'))).toBe(0);
    expect(r.phase).toBe('exposed');
    expect(() => r.shoot(shot('5'))).toThrow(/locked/);
  });
  test('cannot load twice, develop empty, or develop twice', () => {
    const r = new FilmRitual(4, 50);
    r.load();
    expect(() => r.load()).toThrow();
    expect(() => r.develop(0)).toThrow(/nothing/);
    r.shoot(shot('a'));
    r.develop(0);
    expect(() => r.develop(1)).toThrow();
    expect(r.developUntil).toBe(50);
  });
  test('stored shots are copies (caller mutation does not leak in)', () => {
    const r = new FilmRitual(1, 0);
    r.load();
    const s = shot('a');
    r.shoot(s);
    s.id = 'mutated';
    r.develop(0);
    r.tick(0);
    expect(r.archive().map((x) => x.id)).toEqual(['a']);
    r.archive()[0]!.id = 'again';
    expect(r.archive()[0]!.id).toBe('a');
  });
  test('rejects invalid configuration and ids', () => {
    expect(() => new FilmRitual(0)).toThrow();
    expect(() => new FilmRitual(2.5)).toThrow();
    expect(() => new FilmRitual(4, -1)).toThrow();
    const r = new FilmRitual();
    r.load();
    expect(() => r.shoot({ ...shot('x'), id: '' })).toThrow();
  });
  test('phaseProgress rejects empty ranges and is symmetric', () => {
    expect(() => phaseProgress(0.5, 1, 1)).toThrow();
    expect(phaseProgress(0.25, 0, 1) + phaseProgress(0.75, 0, 1)).toBeCloseTo(1, 12);
  });
  test('optics: in-focus is sharp, wider aperture blurs more, exposure follows stops', () => {
    expect(defocusBlur(0.5, 0.5, 2)).toBe(0);
    expect(defocusBlur(0.2, 0.5, 1.4)).toBeGreaterThan(defocusBlur(0.2, 0.5, 11));
    expect(exposureFor(2)).toBeGreaterThan(exposureFor(4));
    expect(exposureFor(4)).toBeCloseTo(1, 12);
    expect(exposureFor(16)).toBeLessThan(1);
  });
});
