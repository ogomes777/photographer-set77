/**
 * C7 · A parede (KINORIA study: a wall of frames converging into one curved panorama, four scene dots, then
 * disintegration — own implementation, own procedural plates). Native scroll scrubs a pure timeline
 * (wallTimeline.ts); the three.js chunk loads only when the visitor approaches. Reduced motion or no WebGL:
 * the four plates as a still grid. Software renderer (lite tier, gpuTier.ts): the same still grid.
 */
import { useEffect, useRef, useState } from 'react';
import { MotionClock } from '../../shared/motion/clock.ts';
import { damp, range, sceneProgress } from '../../shared/motion/motion.ts';
import { useMedia, usePrefersReducedMotion } from '../../shared/ui/usePrefersReducedMotion.ts';
import { liteTier } from '../../shared/ui/gpuTier.ts';
import { useRitualCopy } from '../ritual/useRitualCopy.ts';
import { useChaptersCopy } from '../intro/useChaptersCopy.ts';
import { wallState } from './wallTimeline.ts';

type Mode = 'idle' | 'webgl' | 'static';

export function WallChapter() {
  const t = useChaptersCopy().wall;
  const names = useRitualCopy().finder.scenes;
  const reduced = usePrefersReducedMotion();
  const finePointer = useMedia('(pointer: fine)');
  const wide = useMedia('(min-width: 768px)');
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('idle');
  const [plates, setPlates] = useState<HTMLCanvasElement[]>([]);
  const [dot, setDot] = useState(0);
  // scene ids in plate order (scenes.ts LAB_SCENES; asserted equal in tests/unit/chapters.test.ts).
  // The painting code itself stays in a lazy chunk: imported only when the visitor nears the chapter.
  const ids = Object.keys(names);
  const n = ids.length;

  // load plates (and, unless reduced, the WebGL chunk) only near the chapter
  useEffect(() => {
    const el = section.current;
    if (!el || plates.length) return;
    let alive = true;
    const go = () => import('../ritual/scenes.ts').then((m) => m.preparePlates(() => {})).then((p) => { if (alive) setPlates(p); }, () => {});
    if (!('IntersectionObserver' in window)) { go(); return () => { alive = false; }; }
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '900px 0px' });
    io.observe(el);
    return () => { alive = false; io.disconnect(); };
  }, [plates.length]);

  useEffect(() => {
    const el = section.current, cv = canvas.current;
    if (!plates.length || !el) return;
    if (reduced || !cv) { setMode('static'); return; }
    let disposed = false;
    let scene: import('./WallScene.ts').WallScene | null = null;
    const clock = new MotionClock();
    const cleanups: (() => void)[] = [];
    (async () => {
      const [{ WallScene }, { webglAvailable }] = await Promise.all([import('./WallScene.ts'), import('../story/optics/LensScene.ts')]);
      if (disposed) return;
      if (!webglAvailable() || liteTier()) { setMode('static'); return; }
      try { scene = wide ? new WallScene(cv, plates, 24, 14) : new WallScene(cv, plates, 14, 9); } catch { setMode('static'); return; }
      const stage = cv.parentElement!;
      let top = 0, height = 1, vh = window.innerHeight, target = 0, current = 0, visible = true, lastDot = -1;
      const measure = () => { const r = el.getBoundingClientRect(); top = r.top + window.scrollY; height = el.offsetHeight; vh = window.innerHeight; scene!.resize(stage.clientWidth, stage.clientHeight); };
      const read = () => { target = sceneProgress(window.scrollY, top, height, vh); };
      const draw = () => {
        const s = wallState(current, n);
        scene!.render(s);
        if (head.current) head.current.style.opacity = String(1 - range(current, 0.12, 0.22) * 0.85);
        if (s.dot !== lastDot) { lastDot = s.dot; setDot(s.dot); }
      };
      clock.add((dt) => {
        if (!visible) return false;
        const before = current;
        current = finePointer ? damp(current, target, dt, 110) : target;
        if (Math.abs(current - target) < 1e-4) current = target;
        if (current !== before) draw();
        return current !== target;
      });
      const onScroll = () => { read(); clock.wake(); };
      const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) { measure(); read(); clock.wake(); } }, { rootMargin: '100px 0px' });
      io.observe(el);
      const ro = new ResizeObserver(() => { measure(); read(); draw(); });
      ro.observe(stage);
      ro.observe(document.body); // a height change above moves this chapter's top
      window.addEventListener('scroll', onScroll, { passive: true });
      cleanups.push(() => { io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', onScroll); });
      measure(); read(); current = target; draw();
      setMode('webgl');
    })();
    return () => { disposed = true; cleanups.forEach((c) => c()); clock.dispose(); scene?.dispose(); };
  }, [plates, reduced, finePointer, wide, n]);

  const sceneName = (i: number) => names[ids[i]!] ?? ids[i]!;
  const heading = (
    <>
      <p className="eyebrow">{t.eyebrow}</p>
      <h2 id="parede-title" className="headline mt-4 max-w-[14ch] text-[clamp(2.2rem,5.4vw,5.6rem)]">{t.title}</h2>
    </>
  );

  if (reduced || mode === 'static') {
    return (
      <section ref={section} id="parede" aria-labelledby="parede-title" className="gutter py-28">
        {heading}
        <ul className="wall-static mt-10" data-testid="wall-static" aria-label={t.fallback}>
          {(plates.length ? plates : ids.map(() => null)).map((pl, i) => (
            <li key={ids[i]}>
              <StillPlate plate={pl} />
              <p className="mt-2 text-[13px] text-ash">{t.scene(i + 1, n, sceneName(i))}</p>
            </li>
          ))}
        </ul>
        <p className="gap-label mt-6">{t.lab}</p>
      </section>
    );
  }

  return (
    <section ref={section} id="parede" aria-labelledby="parede-title" className="relative h-[420svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-ink">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" data-testid="wall-canvas" />
        <div ref={head} className="gutter pointer-events-none absolute inset-x-0 top-[16svh] z-10">{heading}</div>
        <div className="gutter absolute inset-x-0 bottom-10 z-10 flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <ol className="statement-dots" aria-hidden="true">{ids.map((id, i) => <li key={id} data-on={i === dot ? '' : undefined} />)}</ol>
            <p className="text-[13px] text-ash" data-testid="wall-scene">{t.scene(dot + 1, n, sceneName(dot))}</p>
          </div>
          <p className="gap-label">{t.lab}</p>
        </div>
      </div>
    </section>
  );
}

function StillPlate({ plate }: { plate: HTMLCanvasElement | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !plate) return;
    c.width = 640; c.height = 400;
    c.getContext('2d')?.drawImage(plate, 0, 0, 640, 400);
  }, [plate]);
  return <canvas ref={ref} width={640} height={400} className="aspect-[16/10] w-full rounded-[2px] bg-charcoal" aria-hidden="true" />;
}
