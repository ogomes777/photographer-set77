/**
 * The ritual ("Quatro quadros"): viewfinder loader → roll → functional viewfinder → darkroom → spatial archive → close.
 * Independent implementation of the mechanisms studied in docs/audit/kinoria/animation-blueprints.md (C1, C4–C8).
 * Privacy: no camera, no network, no storage. Prints live in memory (data URLs) until reset or unmount.
 * Accessibility: every action has a button; the finder also takes keys; reduced motion skips every animation.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { FilmRitual, phaseProgress, type RitualPhase } from './ritual.ts';
import { LAB_SCENES, preparePlates } from './scenes.ts';
import { clampFraming, drawFinderCrop, exposePrint, finderFilter, type FinderState } from './optics.ts';
import { useRitualCopy } from './useRitualCopy.ts';
import { clamp, damp } from '../../shared/motion/motion.ts';
import { useCopy, useLocalePath } from '../../shared/i18n/i18n.tsx';
import { usePrefersReducedMotion } from '../../shared/ui/usePrefersReducedMotion.ts';
import { cue, scene as soundScene } from '../../shared/sound/cues.ts';

const CAPACITY = 4;
const DEVELOP_MS = 4200;
const F_STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16] as const;

type StagePhase = 'boot' | RitualPhase;
interface Print { id: string; scene: string; aperture: number; url: string }

export default function RitualStage() {
  const t = useRitualCopy();
  const lp = useLocalePath();
  const reduced = usePrefersReducedMotion();

  const ritual = useRef(new FilmRitual(CAPACITY, DEVELOP_MS));
  const [phase, setPhase] = useState<StagePhase>('boot');
  const [prep, setPrep] = useState({ done: 0, total: LAB_SCENES.length });
  const plates = useRef<HTMLCanvasElement[]>([]);
  const [prints, setPrints] = useState<Print[]>([]);
  const [announce, setAnnounce] = useState('');

  // finder: React state drives the controls; refs drive the render loop
  const [sceneIdx, setSceneIdx] = useState(0);
  const [focus, setFocus] = useState(0.5);
  const [fIdx, setFIdx] = useState(3); // f/4
  const target = useRef<FinderState>({ x: 0.5, y: 0.5, focus: 0.5, aperture: 4 });
  const current = useRef<FinderState>({ x: 0.5, y: 0.5, focus: 0.5, aperture: 4 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finderRef = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const [flash, setFlash] = useState(0);

  const loadBtn = useRef<HTMLButtonElement>(null);
  const developBtn = useRef<HTMLButtonElement>(null);
  const archiveHead = useRef<HTMLHeadingElement>(null);

  const sceneIdxRef = useRef(sceneIdx);
  sceneIdxRef.current = sceneIdx;
  const fIdxRef = useRef(fIdx);
  fIdxRef.current = fIdx;
  const scene = LAB_SCENES[sceneIdx]!;
  const aperture = F_STOPS[fIdx]!;
  const inFocus = Math.abs(focus - scene.subject) < 0.04;

  // ── boot: paint the lab plates (real progress) ───────────────────────────────
  useEffect(() => {
    const ac = new AbortController();
    preparePlates((done, total) => setPrep({ done, total }), ac.signal)
      .then((p) => { plates.current = p; setPhase('load'); })
      .catch(() => {});
    return () => ac.abort();
  }, []);

  useEffect(() => { target.current.focus = focus; wake.current(); }, [focus]);
  useEffect(() => { target.current.aperture = aperture; wake.current(); }, [aperture]);
  useEffect(() => { wake.current(); }, [sceneIdx]);

  // ── finder render loop: damped framing/focus/aperture, idles when settled ───
  const live = phase === 'viewfinder' || phase === 'exposed';
  useEffect(() => {
    if (!live) return;
    const canvas = canvasRef.current, finder = finderRef.current;
    if (!canvas || !finder) return;
    const g = canvas.getContext('2d');
    if (!g) return;
    let raf = 0, last = performance.now(), W = 0, side = 0;
    let drawn = { x: NaN, y: NaN, scene: -1, W: 0 };
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      side = finder.clientWidth;
      W = Math.max(1, Math.round(canvas.clientWidth * dpr));
      if (canvas.width !== W) { canvas.width = W; canvas.height = W; }
    };
    const render = () => {
      const c = current.current, si = sceneIdxRef.current;
      // the sharp crop is redrawn only when it changes; focus and exposure are a compositor filter
      if (c.x !== drawn.x || c.y !== drawn.y || si !== drawn.scene || W !== drawn.W) {
        drawFinderCrop(g, W, plates.current[si]!, c);
        drawn = { x: c.x, y: c.y, scene: si, W };
      }
      canvas.style.filter = finderFilter(LAB_SCENES[si]!.subject, c, side);
    };
    const frame = (now: number) => {
      const dt = now - last; last = now;
      const c = current.current, tg = target.current;
      if (reduced) Object.assign(c, tg);
      else {
        c.x = damp(c.x, tg.x, dt, 90); c.y = damp(c.y, tg.y, dt, 90);
        c.focus = damp(c.focus, tg.focus, dt, 110); c.aperture = damp(c.aperture, tg.aperture, dt, 110);
      }
      const moving = Math.abs(c.x - tg.x) + Math.abs(c.y - tg.y) + Math.abs(c.focus - tg.focus) + Math.abs(c.aperture - tg.aperture) / 16 > 1e-4;
      if (!moving) Object.assign(c, tg);
      render();
      raf = moving ? requestAnimationFrame(frame) : 0;
    };
    wake.current = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const ro = new ResizeObserver(() => { size(); render(); });
    ro.observe(finder);
    size();
    wake.current();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); wake.current = () => {}; };
  }, [live, reduced]);

  // ── actions ─────────────────────────────────────────────────────────────────
  const loadFilm = () => {
    ritual.current.load();
    cue('load');
    setPhase('viewfinder');
    requestAnimationFrame(() => finderRef.current?.focus());
  };

  const frameBy = (dx: number, dy: number) => {
    const [x, y] = clampFraming(target.current.x + dx, target.current.y + dy);
    target.current.x = x; target.current.y = y;
    wake.current();
  };
  const frameAt = (nx: number, ny: number) => {
    const [x, y] = clampFraming(nx, ny);
    target.current.x = x; target.current.y = y;
    wake.current();
  };
  const stepScene = (d: number) => setSceneIdx((i) => (i + d + LAB_SCENES.length) % LAB_SCENES.length);
  const stepFocus = (d: number) => setFocus((v) => Math.round(clamp(v + d) * 100) / 100);

  const shoot = useCallback(() => {
    const r = ritual.current;
    if (r.phase !== 'viewfinder') return;
    const plate = plates.current[sceneIdxRef.current];
    if (!plate) return;
    const sc = LAB_SCENES[sceneIdxRef.current]!;
    // expose exactly what the finder shows right now
    const state = { ...current.current };
    const id = `${r.count + 1}-${sc.id}-${Date.now().toString(36)}`;
    const { url } = exposePrint(plate, sc.subject, state);
    const left = r.shoot({ id, scene: sc.id, x: state.x, y: state.y, focus: state.focus, aperture: state.aperture });
    const full = left === 0;
    setPrints((p) => [...p, { id, scene: sc.id, aperture: F_STOPS[fIdxRef.current]!, url }]);
    setFlash((n) => n + 1);
    cue('shutter');
    setAnnounce(t.finder.exposed(r.count, r.capacity) + (full ? ` ${t.finder.done}` : ''));
    if (full) {
      setPhase('exposed');
      requestAnimationFrame(() => developBtn.current?.focus());
    }
  }, [t]);

  // ── darkroom ────────────────────────────────────────────────────────────────
  const paperRefs = useRef<(HTMLImageElement | null)[]>([]);
  const [devPct, setDevPct] = useState(0);
  const develop = () => {
    const r = ritual.current;
    const now = performance.now();
    r.develop(now);
    if (reduced) {
      r.tick(now + r.developMs);
      setPhase('archive');
      setAnnounce(t.darkroom.ready);
      return;
    }
    setPhase('developing');
  };
  useEffect(() => {
    if (phase !== 'developing') return;
    const r = ritual.current;
    const n = prints.length, stagger = 420, dur = r.developMs - (n - 1) * stagger;
    const start = (r.developUntil ?? performance.now()) - r.developMs;
    let raf = 0, lastPct = -1;
    const frame = (now: number) => {
      const el = now - start;
      paperRefs.current.forEach((img, i) => {
        if (!img) return;
        const p = phaseProgress(el, i * stagger, i * stagger + dur);
        // paper density curve: blank and flat → full tone and contrast
        img.style.opacity = String(0.04 + p * 0.96);
        img.style.filter = `brightness(${(2.1 - p * 1.1).toFixed(3)}) contrast(${(0.35 + p * 0.65).toFixed(3)}) sepia(${(0.55 - p * 0.45).toFixed(3)})`;
      });
      const pct = Math.floor(clamp(el / r.developMs) * 100);
      if (pct !== lastPct && pct % 5 === 0) { lastPct = pct; setDevPct(pct); }
      if (r.tick(now) === 'archive') { setPhase('archive'); setAnnounce(t.darkroom.ready); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase, prints.length, t]);

  useEffect(() => { if (phase === 'archive') archiveHead.current?.focus(); }, [phase]);
  // sound (off unless the visitor turned it on): the darkroom darkens the room, the prints ring when ready
  useEffect(() => {
    if (phase === 'developing') { soundScene('darkroom'); cue('develop'); }
    else if (phase === 'archive') { soundScene('film'); cue('ready'); }
  }, [phase]);

  const newRoll = () => {
    ritual.current.reset();
    setPrints([]);
    setDevPct(0);
    setSceneIdx(0);
    setPhase('load');
    setAnnounce('');
    requestAnimationFrame(() => loadBtn.current?.focus());
  };

  // ── finder input ────────────────────────────────────────────────────────────
  const drag = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    drag.current = { x: e.clientX, y: e.clientY, fx: target.current.x, fy: target.current.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      // the finder is a window over a larger plate: the pointer points the camera
      frameAt(0.5 + ((e.clientX - rect.left) / rect.width - 0.5) * 0.7, 0.5 + ((e.clientY - rect.top) / rect.height - 0.5) * 0.5);
      return;
    }
    const d = drag.current;
    if (!d) return;
    // dragging moves the scene under the finder, like panning a print under a loupe
    frameAt(d.fx - ((e.clientX - d.x) / rect.width) * 0.45, d.fy - ((e.clientY - d.y) / rect.height) * 0.35);
  };
  const onPointerUp = () => { drag.current = null; };
  const onFinderKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const k = e.key;
    if (k === 'ArrowLeft') frameBy(-0.04, 0);
    else if (k === 'ArrowRight') frameBy(0.04, 0);
    else if (k === 'ArrowUp') frameBy(0, -0.04);
    else if (k === 'ArrowDown') frameBy(0, 0.04);
    else if (k === '+' || k === '=') stepFocus(0.05);
    else if (k === '-' || k === '_') stepFocus(-0.05);
    else if (k === '[') stepScene(-1);
    else if (k === ']') stepScene(1);
    else if (k === ' ' || k === 'Enter') shoot();
    else return;
    e.preventDefault();
  };

  // ── render ──────────────────────────────────────────────────────────────────
  const r = ritual.current;
  const remaining = r.remaining;
  const sceneName = (id: string) => t.finder.scenes[id] ?? id;

  return (
    <div className="ritual-stage" data-phase={phase}>
      <p className="sr-only" role="status" aria-live="polite">{announce}</p>

      {phase === 'boot' && (
        <div className="ritual-loader" role="progressbar" aria-label={t.loader.label} aria-valuemin={0} aria-valuemax={prep.total} aria-valuenow={prep.done} aria-valuetext={t.loader.scenes(prep.done, prep.total)}>
          <FinderHud />
          <div className="ritual-loader__read">
            <span>f/4</span><span>1/125</span>
            <span className="ritual-loader__pct">{Math.round((prep.done / prep.total) * 100)}%</span>
          </div>
          <p className="ritual-loader__label eyebrow">{t.loader.label} · {t.loader.scenes(prep.done, prep.total)}</p>
        </div>
      )}

      {phase === 'load' && (
        <div className="ritual-card ritual-eyepiece">
          <FinderHud bracket={false} />
          <div className="ritual-card__body">
            <h3 className="text-[clamp(1.8rem,3.6vw,3.2rem)] font-[560] leading-[1.02] tracking-[-0.03em]">{t.roll.title}</h3>
            <p className="mt-4 max-w-[40ch] text-ash">{t.roll.body}</p>
            <div className="ritual-dots mt-6" aria-hidden="true">{Array.from({ length: CAPACITY }, (_, i) => <i key={i} />)}</div>
            <button ref={loadBtn} type="button" className="btn btn-primary mt-8" onClick={loadFilm}>{t.roll.load}</button>
          </div>
        </div>
      )}

      {live && (
        <div className="ritual-finder-layout">
          <div
            ref={finderRef}
            data-film-free=""
            className={`ritual-finder${inFocus ? ' is-focus' : ''}`}
            tabIndex={0}
            role="group"
            aria-label={t.finder.region}
            aria-describedby="ritual-finder-hint"
            onKeyDown={onFinderKey}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            data-scene={scene.id}
          >
            <canvas ref={canvasRef} className="ritual-finder__plate" aria-hidden="true" />
            <div className="ritual-finder__ring" aria-hidden="true" />
            <div className="ritual-finder__bracket" aria-hidden="true" />
            {flash > 0 && <div key={flash} className="ritual-finder__shutter" aria-hidden="true" />}
          </div>
          <div className="ritual-panel">
            <p className="eyebrow">{t.finder.scene}</p>
            <div className="mt-2 flex items-center gap-2">
              <button type="button" className="ritual-icon" onClick={() => stepScene(-1)} aria-label={t.finder.prevScene}>‹</button>
              <p className="min-w-0 flex-1 text-center text-[15px]" aria-live="polite">{sceneName(scene.id)}</p>
              <button type="button" className="ritual-icon" onClick={() => stepScene(1)} aria-label={t.finder.nextScene}>›</button>
            </div>
            <label className="ritual-slider mt-6">
              <span className="eyebrow flex justify-between"><span>{t.finder.focus}</span><span className={inFocus ? 'text-amber' : ''}>{inFocus ? t.finder.inFocus : `${Math.round(focus * 100)}`}</span></span>
              <input type="range" min={0} max={1} step={0.01} value={focus} onChange={(e) => setFocus(Number(e.target.value))} aria-valuetext={`${Math.round(focus * 100)} (${t.finder.near} 0 – ${t.finder.far} 100)${inFocus ? `, ${t.finder.inFocus}` : ''}`} />
            </label>
            <label className="ritual-slider mt-5">
              <span className="eyebrow flex justify-between"><span>{t.finder.aperture}</span><span>f/{aperture}</span></span>
              <input type="range" min={0} max={F_STOPS.length - 1} step={1} value={fIdx} onChange={(e) => setFIdx(Number(e.target.value))} aria-valuetext={`f/${aperture}`} />
            </label>
            <div className="mt-6 flex items-center justify-between">
              <div className="ritual-dots" aria-hidden="true">{Array.from({ length: CAPACITY }, (_, i) => <i key={i} className={i < r.count ? 'is-used' : ''} />)}</div>
              <span className="text-[13px] text-ash" data-testid="ritual-left">{phase === 'exposed' ? t.finder.done : t.finder.left(remaining)}</span>
            </div>
            <button type="button" className="btn btn-ruby mt-5 w-full" onClick={shoot} aria-disabled={phase !== 'viewfinder'} data-testid="ritual-shutter">{t.finder.shutter}</button>
            {phase === 'exposed'
              ? <button ref={developBtn} type="button" className="btn btn-primary mt-3 w-full" onClick={develop}>{t.finder.develop}</button>
              : r.count > 0 && <button type="button" className="btn btn-ghost mt-3 w-full" onClick={develop}>{t.finder.developEarly(r.count)}</button>}
            <p id="ritual-finder-hint" className="mt-4 text-[12px] leading-snug text-ash">{t.finder.hint}</p>
          </div>
        </div>
      )}

      {phase === 'developing' && (
        <div className="ritual-darkroom">
          <div className="ritual-darkroom__copy">
            <h3 className="text-[clamp(1.6rem,3vw,2.6rem)] font-[560] tracking-[-0.03em]">{t.darkroom.title}</h3>
            <p className="mt-2 text-ash">{t.darkroom.body}</p>
            <p className="mt-3 eyebrow" role="progressbar" aria-label={t.darkroom.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={devPct}>{t.darkroom.status(devPct)}</p>
          </div>
          <div className="ritual-papers">
            {prints.map((p, i) => (
              <figure key={p.id} className="ritual-paper"><img ref={(el) => { paperRefs.current[i] = el; }} src={p.url} alt="" style={{ opacity: 0.04 }} /></figure>
            ))}
          </div>
        </div>
      )}

      {phase === 'archive' && (
        <RitualArchive prints={prints} sceneName={sceneName} headRef={archiveHead}>
          <div className="ritual-close">
            <h3 className="text-[clamp(1.6rem,3vw,2.6rem)] font-[560] tracking-[-0.03em]">{t.close.title}</h3>
            <p className="mt-2 max-w-[48ch] text-ash">{t.close.body}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn btn-primary" href="#arquivo">{t.close.work}</a>
              <a className="btn btn-ghost" href="#orcamento">{t.close.quote}</a>
              <Link className="btn btn-ghost" to={lp('/resgatar')}>{t.close.redeem}</Link>
              <button type="button" className="btn btn-ghost" onClick={newRoll}>{t.close.again}</button>
            </div>
            <p className="mt-4 max-w-[60ch] text-[13px] text-ash">{t.close.privateNote}</p>
          </div>
        </RitualArchive>
      )}
    </div>
  );
}

/** Diegetic HUD: frame corners, focus bracket and meter scale (own drawing, SVG). */
function FinderHud({ bracket = true }: { bracket?: boolean }) {
  return (
    <svg className="ritual-hud" viewBox="0 0 100 62.5" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="0.25" vectorEffect="non-scaling-stroke">
        <path d="M6 10 V6 H12 M88 6 H94 V10 M94 52.5 V56.5 H88 M12 56.5 H6 V52.5" />
        {bracket && <path d="M46 28 V26 H48 M52 26 H54 V28 M54 34.5 V36.5 H52 M48 36.5 H46 V34.5" />}
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${40 + i * 2} 52 V${i % 5 === 0 ? 50.4 : 51.1}`} />)}
      </g>
    </svg>
  );
}

/** Spatial archive: prints on an arc in depth (x = R·sin θ, z = R·cos θ − R). Detail in a <dialog>; return keeps the index. */
function RitualArchive({ prints, sceneName, headRef, children }: { prints: Print[]; sceneName: (id: string) => string; headRef: RefObject<HTMLHeadingElement | null>; children: ReactNode }) {
  const t = useRitualCopy().archive;
  const shell = useCopy().shell;
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const offset = useRef(0);
  const n = prints.length;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let raf = 0, last = performance.now();
    const layout = () => {
      const w = el.clientWidth;
      const R = Math.max(320, w * 0.62);
      const step = 0.42; // rad between frames
      cards.current.forEach((c, i) => {
        if (!c) return;
        const th = (i - offset.current) * step;
        const d = Math.abs(i - offset.current);
        c.style.transform = `translate(-50%, -50%) translate3d(${(R * Math.sin(th)).toFixed(1)}px, 0, ${(R * Math.cos(th) - R).toFixed(1)}px) rotateY(${(-th).toFixed(4)}rad)`;
        c.style.opacity = String(clamp(1 - d * 0.32, 0.18, 1));
        c.style.zIndex = String(100 - Math.round(d * 10));
      });
    };
    const frame = (now: number) => {
      const dt = now - last; last = now;
      offset.current = reduced ? active : damp(offset.current, active, dt, 140);
      layout();
      if (Math.abs(offset.current - active) > 1e-3) raf = requestAnimationFrame(frame);
      else { offset.current = active; layout(); raf = 0; }
    };
    raf = requestAnimationFrame(frame);
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [active, reduced, n]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  const go = (d: number) => setActive((a) => clamp(a + d, 0, n - 1));
  const onKey = (e: ReactKeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  };
  useEffect(() => { if (!open) return; cards.current[active]?.scrollIntoView?.({ block: 'nearest' }); }, [active, open]);
  const closeDetail = () => {
    setOpen(false);
    requestAnimationFrame(() => cards.current[active]?.focus());
  };
  const p = prints[active];

  return (
    <div className="ritual-archive">
      <div className="ritual-archive__head">
        <h3 ref={headRef} tabIndex={-1} className="text-[clamp(1.6rem,3vw,2.6rem)] font-[560] tracking-[-0.03em]">{t.title}</h3>
        <p className="mt-2 max-w-[52ch] text-ash">{t.body}</p>
      </div>
      <div ref={stage} className={`ritual-arc${reduced ? ' is-flat' : ''}`} role="group" aria-roledescription={shell.carousel} aria-label={t.title} onKeyDown={onKey}>
        {prints.map((pr, i) => (
          <button
            key={pr.id}
            ref={(el) => { cards.current[i] = el; }}
            type="button"
            className={`ritual-arc__card${i === active ? ' is-active' : ''}`}
            aria-current={i === active ? 'true' : undefined}
            aria-label={`${t.frame(i + 1, n)} — ${t.meta(sceneName(pr.scene), pr.aperture)}${i === active ? ` — ${t.open}` : ''}`}
            onClick={() => { if (i === active) setOpen(true); else setActive(i); }}
            data-testid="ritual-card"
          >
            <img src={pr.url} alt="" draggable={false} />
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <button type="button" className="ritual-icon" onClick={() => go(-1)} aria-label={t.prev} aria-disabled={active === 0}>‹</button>
        <span className="text-[13px] text-ash" aria-live="polite" data-testid="ritual-index">{t.frame(active + 1, n)}</span>
        <button type="button" className="ritual-icon" onClick={() => go(1)} aria-label={t.next} aria-disabled={active === n - 1}>›</button>
      </div>
      <dialog ref={dialog} className="ritual-detail" aria-label={t.frame(active + 1, n)} onCancel={(e) => { e.preventDefault(); closeDetail(); }} onClose={() => open && closeDetail()} onKeyDown={onKey} onClick={(e) => { if (e.target === e.currentTarget) closeDetail(); }}>
        {p && (
          <figure>
            <img src={p.url} alt={`${t.frame(active + 1, n)} — ${t.meta(sceneName(p.scene), p.aperture)}`} />
            <figcaption className="mt-3 flex items-center justify-between gap-4 text-[13px] text-ash">
              <span>{t.meta(sceneName(p.scene), p.aperture)}</span>
              <span className="flex items-center gap-2">
                <button type="button" className="ritual-icon" onClick={() => go(-1)} aria-label={t.prev} aria-disabled={active === 0}>‹</button>
                <span aria-live="polite">{active + 1} / {n}</span>
                <button type="button" className="ritual-icon" onClick={() => go(1)} aria-label={t.next} aria-disabled={active === n - 1}>›</button>
              </span>
            </figcaption>
          </figure>
        )}
        <button type="button" className="btn btn-ghost mt-4" onClick={closeDetail} autoFocus>{t.close}</button>
      </dialog>
      {children}
    </div>
  );
}
