/**
 * "Tempo próprio" — pure pacing for the guided film (no DOM). Input never moves the page directly: it moves a
 * target a short lead ahead of the playhead, and the playhead walks to it at a capped speed. A hard flick cannot
 * jump a chapter (the lead is capped) and the film keeps its own pace (the speed is capped); stop the input and
 * the film stops a moment later. Reversible: the same rules apply upwards.
 */
export const FILM = {
  /** fastest the playhead runs under scroll/touch, in viewport heights per second */
  maxSpeed: 1.4,
  /** how far input may queue ahead of the playhead, in viewport heights */
  lead: 0.9,
  /** smoothing time constant (ms) */
  tau: 160,
  /** travel (rail / menu links): plays through every chapter, never cuts; at least this fast (vh/s)… */
  travelSpeed: 4,
  /** …and never longer than this (ms) */
  travelMax: 7000,
  touchGain: 1.4,
} as const;

const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** New target after an input of `delta` px: bounded to a lead around the playhead and to [min, max]. */
export function queueTarget(target: number, y: number, delta: number, vh: number, min: number, max: number, lead: number = FILM.lead): number {
  const t = clampN(target + delta, y - lead * vh, y + lead * vh);
  return clampN(t, min, max);
}

/** Playhead step toward target: exponential ease, speed-capped, snaps when within half a pixel. */
export function stepPlayhead(y: number, target: number, dt: number, vh: number, maxSpeed: number = FILM.maxSpeed, tau: number = FILM.tau): number {
  const d = target - y;
  if (Math.abs(d) < 0.5) return target;
  const eased = d * (1 - Math.exp(-Math.max(0, dt) / tau));
  const cap = maxSpeed * vh * (Math.max(0, dt) / 1000);
  const s = Math.sign(eased) * Math.min(Math.abs(eased), cap);
  const next = y + s;
  return Math.abs(target - next) < 0.5 ? target : next;
}

/** Travel speed (vh/s) for a link: never slower than travelSpeed, never longer than travelMax. */
export function travelSpeed(distance: number, vh: number): number {
  const minForDuration = Math.abs(distance) / vh / (FILM.travelMax / 1000);
  return Math.max(FILM.travelSpeed, minForDuration);
}

/** Wheel delta in px, whatever the delta mode (pixel, line, page). */
export function wheelPixels(deltaY: number, deltaMode: number, vh: number): number {
  return deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * vh : deltaY;
}

export type KeyMove = { by: number } | { to: 'start' | 'end' } | null;
/** Scrolling keys → a move in viewport heights, or a travel to either end. */
export function keyMove(key: string, shift: boolean): KeyMove {
  switch (key) {
    case 'ArrowDown': return { by: 0.2 };
    case 'ArrowUp': return { by: -0.2 };
    case 'PageDown': return { by: 0.9 };
    case 'PageUp': return { by: -0.9 };
    case ' ': case 'Spacebar': return { by: shift ? -0.9 : 0.9 };
    case 'Home': return { to: 'start' };
    case 'End': return { to: 'end' };
    default: return null;
  }
}

/** Forward limit while a chapter holds the film (the ritual until its roll is developed). */
export function applyHold(target: number, y: number, hold: number | null): { target: number; held: boolean } {
  if (hold === null || y > hold + 1 || target <= hold) return { target, held: false };
  return { target: hold, held: true };
}
