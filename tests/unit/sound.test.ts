import { describe, expect, it } from 'vitest';
import { cue, motion, ratchet, soundOn } from '../../src/shared/sound/cues.ts';

describe('sound cues', () => {
  it('are silent no-ops until the visitor turns sound on (no engine, no AudioContext)', () => {
    expect(soundOn()).toBe(false);
    expect(() => { cue('shutter'); motion(1); }).not.toThrow();
  });

  it('ratchet clicks once per whole step, carrying the remainder, in both directions', () => {
    expect(ratchet(0, 50, 100)).toEqual({ ticks: 0, carry: 50 });
    expect(ratchet(50, 60, 100)).toEqual({ ticks: 1, carry: 10 });
    expect(ratchet(10, -390, 100)).toEqual({ ticks: 4, carry: 0 });
  });
});
