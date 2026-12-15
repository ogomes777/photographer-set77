/**
 * Sound cues — the only API the page uses. Every sound is synthesised in the browser (engine.ts, Web Audio):
 * no audio file is downloaded, nothing is taken from the reference. Off by default; the engine chunk loads and
 * the AudioContext is created only after the visitor turns sound on (a click: browsers require a gesture).
 * Until then, and whenever sound is off, every call here is a no-op.
 */
export type Cue = 'chapter' | 'load' | 'shutter' | 'advance' | 'develop' | 'ready' | 'dive';

interface Engine {
  cue(c: Cue): void;
  motion(speed: number): void;
  scene(kind: 'film' | 'darkroom' | 'quiet'): void;
  setOn(on: boolean): void;
  readonly running: boolean;
}

const KEY = 'ps-sound';
let engine: Engine | null = null;
let on = false;
const listeners = new Set<(on: boolean) => void>();

export function soundOn(): boolean { return on; }
export function soundPreferred(): boolean {
  try { return localStorage.getItem(KEY) === 'on'; } catch { return false; }
}
export function onSoundChange(fn: (on: boolean) => void): () => void { listeners.add(fn); return () => listeners.delete(fn); }

/** Must be called from a user gesture (click / key): creates or resumes the AudioContext. */
export async function setSound(next: boolean): Promise<void> {
  on = next;
  try { localStorage.setItem(KEY, next ? 'on' : 'off'); } catch { /* private mode */ }
  if (next && !engine) {
    const { createEngine } = await import('./engine.ts');
    engine = createEngine();
  }
  engine?.setOn(next);
  listeners.forEach((f) => f(next));
}

export function cue(c: Cue): void { if (on) engine?.cue(c); }
/** playhead speed in viewport heights per second (guided film), drives the film-transport texture */
export function motion(speed: number): void { if (on) engine?.motion(speed); }
export function scene(kind: 'film' | 'darkroom' | 'quiet'): void { if (on) engine?.scene(kind); }

/** Ratchet: whole steps crossed when travelling `distance` px with `carry` px left from before. Pure. */
export function ratchet(carry: number, distance: number, step: number): { ticks: number; carry: number } {
  const total = carry + Math.abs(distance);
  const ticks = Math.floor(total / step);
  return { ticks, carry: total - ticks * step };
}
