/**
 * The guided film (user request: "não quero que você rola livre… não quero que pula capítulo… no tempo próprio,
 * dependente do scroll do touch"). From the top of the landing to the end of the wall chapter, wheel, touch and
 * scrolling keys no longer scroll the page: they feed the pacing in filmPace.ts, and this class moves the page
 * with window.scrollTo at the film's own tempo. Every chapter below already scrubs from native scroll position,
 * so they all follow without change, forwards and backwards.
 *
 *  - The ritual holds the film until its roll is developed (data-phase="archive" on .ritual-stage).
 *  - In-page links (chapter rail, header menu) travel: the film plays through every chapter, fast, never cuts.
 *  - After the film (the commercial chapters) scrolling is native again; scrolling back up re-enters the film.
 *  - Off for reduced motion (attach is never called). Interactive targets keep their own keys and gestures.
 *  - Any scroll this class did not make (scrollbar drag, find in page, focus, tests) is adopted, not fought.
 */
import { MotionClock } from '../../shared/motion/clock.ts';
import { FILM, applyHold, keyMove, queueTarget, stepPlayhead, travelSpeed, wheelPixels } from './filmPace.ts';
import { cue, motion, ratchet } from '../../shared/sound/cues.ts';

export interface FilmDirectorOptions {
  /** document scrollY where the film ends (native scroll below) */
  zoneEnd(): number;
  /** forward limit while a chapter holds the film, or null */
  holdAt(): number | null;
  onHold(): void;
  /** a link travel started (lets the shell close its menu) */
  onTravel?(id: string): void;
}

const FREE = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], dialog, [role="slider"], [data-film-free]';
const KEY_OWNERS = `${FREE}, button, summary, a, [role="button"], [tabindex]:not([tabindex="-1"])`;

export class FilmDirector {
  private y = 0;
  private target = 0;
  private lastSet = -1;
  private carry = 0;
  private speed: number = FILM.maxSpeed;
  private travel: { to: number; id: string; el: HTMLElement | null } | null = null;
  private touch: { y: number; t: number; v: number } | null = null;
  private readonly clock = new MotionClock();
  private readonly off: (() => void)[] = [];

  constructor(private readonly o: FilmDirectorOptions) {}

  attach(): void {
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      window.addEventListener(type, fn as EventListener, opts);
      this.off.push(() => window.removeEventListener(type, fn as EventListener, opts));
    };
    on('wheel', this.onWheel, { passive: false });
    on('touchstart', this.onTouchStart, { passive: true });
    on('touchmove', this.onTouchMove, { passive: false });
    on('touchend', this.onTouchEnd, { passive: true });
    on('keydown', this.onKey);
    on('scroll', this.onScroll, { passive: true });
    on('click', this.onClick);
    this.y = this.target = window.scrollY;
    this.off.push(this.clock.add(this.tick));
    document.documentElement.classList.add('film-guided');
    this.off.push(() => document.documentElement.classList.remove('film-guided'));
  }

  detach(): void {
    this.off.splice(0).forEach((f) => f());
    this.clock.dispose();
  }

  /** for tests and debugging: where the playhead is going */
  get state() { return { y: this.y, target: this.target, travelling: !!this.travel }; }

  private vh() { return window.innerHeight || 800; }

  private inZone(delta: number): boolean {
    const end = this.o.zoneEnd(), y = window.scrollY;
    return y < end - 1 || (delta < 0 && y <= end + 1);
  }

  private blocked(target: EventTarget | null): boolean {
    if (document.querySelector('dialog[open]')) return true;
    if (document.documentElement.dataset.menuOpen !== undefined) return true;
    return target instanceof Element && !!target.closest(FREE);
  }

  private push(delta: number): void {
    if (this.travel) { this.travel = null; this.target = this.y; }
    this.adopt();
    this.speed = FILM.maxSpeed;
    const vh = this.vh();
    const next = queueTarget(this.target, this.y, delta, vh, 0, this.o.zoneEnd());
    const { target, held } = applyHold(next, this.y, this.o.holdAt());
    if (held && delta > 0) this.o.onHold();
    this.target = target;
    this.clock.wake();
  }

  /** adopt a position this class did not set (scrollbar, focus, find in page, tests) */
  private adopt(): void {
    if (Math.abs(window.scrollY - this.lastSet) > 2) { this.y = this.target = window.scrollY; this.lastSet = window.scrollY; }
  }

  private readonly onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || this.blocked(e.target)) return; // ctrl+wheel is zoom
    const d = wheelPixels(e.deltaY, e.deltaMode, this.vh());
    if (!d || !this.inZone(d)) return;
    e.preventDefault();
    this.push(d);
  };

  private readonly onTouchStart = (e: TouchEvent) => {
    this.touch = e.touches.length === 1 && !this.blocked(e.target) ? { y: e.touches[0]!.clientY, t: performance.now(), v: 0 } : null;
  };

  private readonly onTouchMove = (e: TouchEvent) => {
    if (!this.touch || e.touches.length !== 1) { this.touch = null; return; }
    const cy = e.touches[0]!.clientY, now = performance.now();
    const d = (this.touch.y - cy) * FILM.touchGain;
    if (!this.inZone(d)) { this.touch.y = cy; return; }
    if (e.cancelable) e.preventDefault();
    const dt = Math.max(1, now - this.touch.t);
    this.touch = { y: cy, t: now, v: 0.8 * (d / dt) + 0.2 * this.touch.v };
    this.push(d);
  };

  private readonly onTouchEnd = () => {
    const t = this.touch;
    this.touch = null;
    // a flick carries a little further, still within the lead: the film never runs away from the hand
    if (t && Math.abs(t.v) > 0.3 && performance.now() - t.t < 120 && this.inZone(t.v)) this.push(t.v * 160);
  };

  private readonly onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const m = keyMove(e.key, e.shiftKey);
    if (!m) return;
    const tgt = e.target instanceof Element ? e.target : null;
    if (this.blocked(tgt) || (tgt && tgt !== document.body && tgt.closest(KEY_OWNERS) && (e.key === ' ' || e.key.startsWith('Arrow')))) return;
    if ('to' in m) {
      if (m.to === 'start' ? !this.inZone(-1) && window.scrollY > this.o.zoneEnd() + 1 : window.scrollY >= this.o.zoneEnd() - 1) return;
      e.preventDefault();
      const to = m.to === 'start' ? 0 : document.documentElement.scrollHeight - this.vh();
      this.startTravel(to, '', null);
      return;
    }
    const d = m.by * this.vh();
    if (!this.inZone(d)) return;
    e.preventDefault();
    this.push(d);
  };

  private readonly onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest('a[href]') as HTMLAnchorElement | null : null;
    if (!a || a.target) return;
    let url: URL;
    try { url = new URL(a.href, location.href); } catch { return; }
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
    const id = decodeURIComponent(url.hash.slice(1));
    const el = document.getElementById(id);
    if (!el) return;
    const to = Math.min(el.getBoundingClientRect().top + window.scrollY, document.documentElement.scrollHeight - this.vh());
    const end = this.o.zoneEnd();
    if (Math.min(window.scrollY, to) >= end - 1) return; // both ends after the film: native
    e.preventDefault();
    this.startTravel(to, id, el);
  }

  /** a chapter above may change height during the travel (a lazy chapter settling): aim at the element, live */
  private travelGoal(): number {
    const t = this.travel!;
    if (!t.el) return t.to;
    const max = document.documentElement.scrollHeight - this.vh();
    return Math.max(0, Math.min(t.el.getBoundingClientRect().top + window.scrollY, max));
  };

  private startTravel(to: number, id: string, el: HTMLElement | null): void {
    this.adopt();
    this.travel = { to: Math.max(0, to), id, el };
    this.target = this.travel.to;
    this.speed = travelSpeed(this.travel.to - this.y, this.vh());
    if (id) this.o.onTravel?.(id);
    this.clock.wake();
  }

  private arrive(): void {
    const t = this.travel;
    this.travel = null;
    if (!t || !t.id) return;
    if (location.hash !== `#${t.id}`) history.pushState(history.state, '', `#${t.id}`);
    if (!t.el) return;
    if (!t.el.hasAttribute('tabindex') && !t.el.matches('a, button, input, select, textarea')) t.el.setAttribute('tabindex', '-1');
    t.el.focus({ preventScroll: true });
  }

  private readonly onScroll = () => {
    if (Math.abs(window.scrollY - this.lastSet) > 2) {
      // someone else moved the page: follow it, drop any queued input or travel
      this.y = this.target = this.lastSet = window.scrollY;
      this.travel = null;
    }
  };

  private readonly tick = (dt: number) => {
    if (this.travel) this.target = this.travel.to = this.travelGoal();
    const next = stepPlayhead(this.y, this.target, dt, this.vh(), this.speed);
    // sound: film transport follows the playhead; a ratchet click every fifth of a screen
    motion(dt > 0 ? (Math.abs(next - this.y) / this.vh()) / (dt / 1000) : 0);
    const r = ratchet(this.carry, next - this.y, this.vh() * 0.2);
    this.carry = r.carry;
    if (r.ticks > 0) cue('advance');
    if (next !== this.y) {
      this.y = next;
      window.scrollTo({ top: next, behavior: 'instant' as ScrollBehavior });
      this.lastSet = window.scrollY;
      // the page may be shorter than asked (end of document): settle where it actually is
      if (Math.abs(this.lastSet - next) > 2) this.y = this.target = this.lastSet;
    }
    if (this.y === this.target) {
      motion(0);
      if (this.travel) this.arrive();
      return false;
    }
    return true;
  };
}
