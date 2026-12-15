/**
 * FilmRitual: TypeScript port of addons/kinoria/engine/ritual.mjs (KINORIA ADD-ON, supplied by the operator).
 * load → viewfinder → exposed → developing → archive. Capture states are irreversible by design;
 * page navigation stays free (the ritual never owns the scroll). Pure: no DOM, no network, no timers.
 */
export type RitualPhase = 'load' | 'viewfinder' | 'exposed' | 'developing' | 'archive';

export interface Shot {
  /** unique within a roll */
  id: string;
  /** which lab scene was framed */
  scene: string;
  /** framing centre, normalised 0..1 on the scene plate */
  x: number;
  y: number;
  focus: number;
  aperture: number;
}

export class FilmRitual {
  readonly capacity: number;
  readonly developMs: number;
  private phaseValue: RitualPhase = 'load';
  private shots: Shot[] = [];
  private readyAt: number | null = null;

  constructor(capacity = 4, developMs = 1500) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new Error('capacity must be a positive integer');
    if (!Number.isFinite(developMs) || developMs < 0) throw new Error('developMs must be a non-negative number');
    this.capacity = capacity;
    this.developMs = developMs;
  }

  get phase(): RitualPhase {
    return this.phaseValue;
  }
  get remaining(): number {
    return this.capacity - this.shots.length;
  }
  get count(): number {
    return this.shots.length;
  }
  /** When development finishes (ms on the caller's clock), or null outside `developing`. */
  get developUntil(): number | null {
    return this.readyAt;
  }

  reset(): void {
    this.phaseValue = 'load';
    this.shots = [];
    this.readyAt = null;
  }

  load(): void {
    if (this.phaseValue !== 'load') throw new Error(`cannot load in phase ${this.phaseValue}`);
    this.phaseValue = 'viewfinder';
  }

  /** Expose one frame. Returns the frames left on the roll. */
  shoot(shot: Shot): number {
    if (this.phaseValue !== 'viewfinder') throw new Error(`shutter locked in phase ${this.phaseValue}`);
    if (this.shots.length >= this.capacity) throw new Error('roll exhausted');
    if (typeof shot?.id !== 'string' || shot.id.length === 0) throw new Error('shot id must be a non-empty string');
    if (this.shots.some((s) => s.id === shot.id)) throw new Error(`duplicate shot id ${shot.id}`);
    this.shots.push({ ...shot });
    if (this.shots.length === this.capacity) this.phaseValue = 'exposed';
    return this.remaining;
  }

  /** Start development. Allowed with a partial roll (the visitor may stop early). */
  develop(now: number): void {
    if (this.phaseValue !== 'viewfinder' && this.phaseValue !== 'exposed') throw new Error(`cannot develop in phase ${this.phaseValue}`);
    if (this.shots.length === 0) throw new Error('nothing to develop');
    this.phaseValue = 'developing';
    this.readyAt = now + this.developMs;
  }

  /** Advance time. Development completes once `now` reaches the deadline. */
  tick(now: number): RitualPhase {
    if (this.phaseValue === 'developing' && this.readyAt !== null && now >= this.readyAt) {
      this.phaseValue = 'archive';
      this.readyAt = null;
    }
    return this.phaseValue;
  }

  /** Copies of the developed frames; empty until the archive phase. */
  archive(): Shot[] {
    return this.phaseValue === 'archive' ? this.shots.map((s) => ({ ...s })) : [];
  }

  /** Frames exposed so far (copies), for the darkroom and the HUD. */
  exposed(): Shot[] {
    return this.shots.map((s) => ({ ...s }));
  }
}

/** Smoothstep progress of p inside [start, end]. Throws when the range is empty. */
export function phaseProgress(p: number, start: number, end: number): number {
  if (!(end > start)) throw new Error('end must be greater than start');
  const t = Math.min(1, Math.max(0, (p - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

/** Optical blur (px on a 1000 px plate) for a focus error and an f-number: wider aperture, shallower depth of field. */
export function defocusBlur(focus: number, subject: number, fNumber: number): number {
  const err = Math.abs(focus - subject);
  const n = Math.min(16, Math.max(1.4, fNumber));
  return Math.min(24, (err * 60) / n);
}

/** Relative exposure for an f-number against f/4 (one stop per √2), clamped to a printable range. */
export function exposureFor(fNumber: number): number {
  const n = Math.min(16, Math.max(1.4, fNumber));
  return Math.min(1.6, Math.max(0.45, (4 / n) ** 2 * 0.5 + 0.5));
}
