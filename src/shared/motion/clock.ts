/**
 * MotionClock — one rAF scheduler per experience (docs/03-TECH-ARCHITECTURE.md).
 * Stops when the tab is hidden or when no adapter is active; dt is clamped so a
 * resumed tab never jumps.
 */
export interface SceneAdapter {
  /** p: normalised progress of the owning experience, dt: ms since last frame. Return true while still animating. */
  update(p: number, dt: number): boolean | void;
  resize?(width: number, height: number): void;
  dispose(): void;
}

type Tick = (dt: number, now: number) => boolean | void;

export class MotionClock {
  private ticks = new Set<Tick>();
  private raf = 0;
  private last = 0;
  private running = false;
  private readonly onVisibility = () => (document.hidden ? this.pause() : this.wake());

  constructor() {
    document.addEventListener('visibilitychange', this.onVisibility);
  }
  add(tick: Tick): () => void {
    this.ticks.add(tick);
    this.wake();
    return () => this.ticks.delete(tick);
  }
  /** Request frames again (e.g. after scroll input). Idempotent. */
  wake(): void {
    if (this.running || document.hidden || this.ticks.size === 0) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }
  pause(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }
  private frame = (now: number) => {
    if (!this.running) return;
    const dt = Math.min(64, Math.max(0, now - this.last));
    this.last = now;
    let busy = false;
    for (const t of this.ticks) if (t(dt, now) !== false) busy = true;
    if (busy) this.raf = requestAnimationFrame(this.frame);
    else this.running = false;
  };
  dispose(): void {
    this.pause();
    this.ticks.clear();
    document.removeEventListener('visibilitychange', this.onVisibility);
  }
}
