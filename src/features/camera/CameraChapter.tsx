/**
 * 05 · A câmera (KINORIA study C3, own implementation). A real-time PBR camera (Poly Haven "Camera 01", CC0)
 * turns under scroll while its parts are named, then faces the viewer and the shot dives into the lens:
 * black → the ritual's viewfinder. Model and three.js load only near the chapter.
 * Reduced motion or software renderer (lite tier): a still poster rendered from the same model.
 */
import { useEffect, useRef, useState } from 'react';
import { MotionClock } from '../../shared/motion/clock.ts';
import { damp, sceneProgress } from '../../shared/motion/motion.ts';
import { useMedia, usePrefersReducedMotion } from '../../shared/ui/usePrefersReducedMotion.ts';
import { liteTier } from '../../shared/ui/gpuTier.ts';
import { paintBokeh } from '../story/optics/bokehPlate.ts';
import { useChaptersCopy } from '../intro/useChaptersCopy.ts';
import { cameraState } from './cameraTimeline.ts';
import { observeNear } from '../../shared/ui/observeNear.ts';
import { cue } from '../../shared/sound/cues.ts';

const MODEL = '/models/camera-01.glb';
const POSTER = '/models/camera-01-poster.webp';
type Mode = 'idle' | 'loading' | 'webgl' | 'still';

export function CameraChapter() {
  const t = useChaptersCopy().camera;
  const reduced = usePrefersReducedMotion();
  const finePointer = useMedia('(pointer: fine)');
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const sentence = useRef<HTMLParagraphElement>(null);
  const inline = useRef<HTMLCanvasElement>(null);
  const rows = useRef<HTMLOListElement>(null);
  const black = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('idle');
  const [loaded, setLoaded] = useState(0);

  useEffect(() => { if (inline.current) paintBokeh(inline.current, 5); }, [mode]);

  useEffect(() => {
    const el = section.current, cv = canvas.current;
    if (!el) return;
    if (reduced) { setMode('still'); return; }
    let disposed = false, started = false, dived = false;
    let scene: import('./CameraScene.ts').CameraScene | null = null;
    const clock = new MotionClock();
    const cleanups: (() => void)[] = [];
    let top = 0, height = 1, vh = window.innerHeight, target = 0, current = -1, visible = false;
    const measure = () => { const r = el.getBoundingClientRect(); top = r.top + window.scrollY; height = el.offsetHeight; vh = window.innerHeight; };
    const read = () => { target = sceneProgress(window.scrollY, top, height, vh); };
    const apply = (p: number) => {
      const s = cameraState(p, 4);
      scene?.render(s);
      if (sentence.current) { sentence.current.style.opacity = String(s.sentence); sentence.current.style.transform = `translate3d(0, ${(1 - s.sentence) * 24}px, 0)`; }
      if (rows.current) [...rows.current.children].forEach((li, i) => {
        const v = s.rows[i] ?? 0;
        (li as HTMLElement).style.opacity = String(v);
        (li as HTMLElement).style.transform = `translate3d(${(1 - v) * 28}px, 0, 0)`;
      });
      if (black.current) black.current.style.opacity = String(s.black);
      // sound: the dive into the lens, once per pass forwards
      if (s.black > 0.35 && !dived) { dived = true; cue('dive'); } else if (s.black < 0.05) dived = false;
    };
    const start = async () => {
      if (started) return;
      started = true;
      const [{ CameraScene }, { webglAvailable }] = await Promise.all([import('./CameraScene.ts'), import('../story/optics/LensScene.ts')]);
      if (disposed) return;
      if (!cv || liteTier() || !webglAvailable()) { setMode('still'); return; }
      setMode('loading');
      try {
        scene = await CameraScene.load(cv, MODEL, (f) => setLoaded(f));
      } catch { if (!disposed) setMode('still'); return; }
      if (disposed) { scene.dispose(); return; }
      const stage = cv.parentElement!;
      const size = () => { scene!.resize(stage.clientWidth, stage.clientHeight); apply(current < 0 ? target : current); };
      const ro = new ResizeObserver(size);
      ro.observe(stage);
      cleanups.push(() => ro.disconnect());
      size();
      setMode('webgl');
      clock.wake();
    };
    clock.add((dt) => {
      if (!visible) return false;
      const before = current;
      current = finePointer && current >= 0 ? damp(current, target, dt, 100) : target;
      if (Math.abs(current - target) < 1e-4) current = target;
      if (current !== before) apply(current);
      return current !== target;
    });
    const onScroll = () => { read(); clock.wake(); };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !scene || !visible) return;
      scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      apply(current);
    };
    // load when the chapter is a screen away; animate only while it is on screen
    const stopLoad = observeNear(el, 1200, (n) => { if (n) void start(); });
    const stopNear = observeNear(el, 100, (n) => { visible = n; if (visible) { measure(); read(); clock.wake(); } });
    const ro = new ResizeObserver(() => { measure(); read(); clock.wake(); });
    ro.observe(el);
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    measure(); read();
    return () => {
      disposed = true;
      cleanups.forEach((c) => c());
      stopLoad(); stopNear(); ro.disconnect(); clock.dispose();
      window.removeEventListener('scroll', onScroll); window.removeEventListener('pointermove', onPointer);
      scene?.dispose();
    };
  }, [reduced, finePointer]);

  const headline = (
    <h2 id="camera-title" className="headline camera-sentence text-[clamp(2.2rem,5.6vw,6rem)]">
      {t.before} <canvas ref={inline} className="camera-inline" aria-hidden="true" /> {t.after}
    </h2>
  );
  const list = (
    <ol ref={rows} className="camera-rows">
      {t.rows.map(([k, v]) => <li key={k}><span>{k}</span><span>{v}</span></li>)}
    </ol>
  );

  if (mode === 'still') {
    return (
      <section ref={section} id="camera" aria-labelledby="camera-title" className="gutter grid items-center gap-10 py-28 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="eyebrow">{t.eyebrow}</p>
          <div className="mt-6">{headline}</div>
          <div className="mt-10">{list}</div>
        </div>
        <figure className="md:col-span-6">
          <img src={POSTER} alt={t.poster} width={1200} height={900} loading="lazy" className="w-full" data-testid="camera-poster" />
          <figcaption className="gap-label mt-4">{t.lab}</figcaption>
        </figure>
      </section>
    );
  }

  return (
    <section ref={section} id="camera" aria-labelledby="camera-title" className="relative h-[360svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-ink">
        <div className="camera-glow" aria-hidden="true" />
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" data-testid="camera-canvas" />
        <div className="gutter pointer-events-none absolute inset-x-0 top-[15svh] z-10">
          <p className="eyebrow">{t.eyebrow}</p>
          <div ref={sentence} className="mt-6 max-w-[16ch]" style={{ opacity: 0 }}>{headline}</div>
        </div>
        <div className="gutter pointer-events-none absolute inset-x-0 bottom-[14svh] z-10 flex justify-end md:bottom-auto md:top-1/2 md:-translate-y-1/2">
          <div className="w-full max-w-[420px]">{list}</div>
        </div>
        {mode === 'loading' && <p className="camera-loading" role="status">{Math.round(loaded * 100)}%</p>}
        <div className="gutter absolute inset-x-0 bottom-8 z-10 flex justify-end"><p className="gap-label">{t.lab}</p></div>
        <div ref={black} className="absolute inset-0 z-20 bg-ink" style={{ opacity: 0 }} aria-hidden="true" />
      </div>
    </section>
  );
}
