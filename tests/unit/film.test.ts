import { describe, expect, it } from 'vitest';
import { FILM, applyHold, keyMove, queueTarget, stepPlayhead, travelSpeed, wheelPixels } from '../../src/features/film/filmPace.ts';

const vh = 800;
/** run the playhead for `ms` at 60 fps */
function play(y: number, target: number, ms: number, speed: number = FILM.maxSpeed) {
  for (let t = 0; t < ms; t += 16) y = stepPlayhead(y, target, 16, vh, speed);
  return y;
}

describe('guided film pacing', () => {
  it('a huge flick only queues a short lead: no chapter is skipped', () => {
    expect(queueTarget(0, 0, 50_000, vh, 0, 30_000)).toBe(FILM.lead * vh);
    expect(queueTarget(5000, 5000, -50_000, vh, 0, 30_000)).toBe(5000 - FILM.lead * vh);
    expect(queueTarget(0, 0, 50_000, vh, 0, 300)).toBe(300); // clamped to the end of the film
  });

  it('the film keeps its own tempo: speed is capped, motion is smooth and lands exactly', () => {
    const after1s = play(0, 10 * vh, 1000); // 63 frames of 16 ms = 1.008 s
    expect(after1s).toBeLessThanOrEqual(FILM.maxSpeed * vh * 1.008 + 1e-6);
    expect(after1s).toBeGreaterThan(FILM.maxSpeed * vh * 0.9);
    expect(play(0, 120, 3000)).toBe(120);
    let y = 0, last = 0;
    for (let i = 0; i < 60; i++) { y = stepPlayhead(y, 400, 16, vh); expect(y - last).toBeGreaterThanOrEqual(0); last = y; }
  });

  it('is reversible: the same input back returns to the same place', () => {
    const fwd = play(1000, queueTarget(1000, 1000, 300, vh, 0, 1e5), 4000);
    const back = play(fwd, queueTarget(fwd, fwd, -300, vh, 0, 1e5), 4000);
    expect(back).toBe(1000);
  });

  it('the ritual holds forward motion only, and only before it is passed', () => {
    expect(applyHold(5000, 4000, 4200)).toEqual({ target: 4200, held: true });
    expect(applyHold(3000, 4000, 4200)).toEqual({ target: 3000, held: false }); // going back is free
    expect(applyHold(9000, 6000, 4200)).toEqual({ target: 9000, held: false }); // already past (a link travelled)
    expect(applyHold(9000, 6000, null).held).toBe(false);
  });

  it('links travel through every chapter: at least travelSpeed, at most travelMax', () => {
    expect(travelSpeed(2 * vh, vh)).toBe(FILM.travelSpeed);
    const far = 100 * vh;
    expect(far / vh / travelSpeed(far, vh) * 1000).toBeCloseTo(FILM.travelMax, 0);
  });

  it('normalises wheel modes and maps scrolling keys', () => {
    expect(wheelPixels(3, 1, vh)).toBe(48);
    expect(wheelPixels(1, 2, vh)).toBe(vh);
    expect(wheelPixels(120, 0, vh)).toBe(120);
    expect(keyMove('PageDown', false)).toEqual({ by: 0.9 });
    expect(keyMove(' ', true)).toEqual({ by: -0.9 });
    expect(keyMove('End', false)).toEqual({ to: 'end' });
    expect(keyMove('a', false)).toBeNull();
  });
});
