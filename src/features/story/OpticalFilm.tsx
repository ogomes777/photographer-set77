/**
 * Chapters 01–03 as one continuous optical timeline (docs/01-STORYBOARD.md).
 * Native scroll drives a single normalised progress; nothing hijacks wheel or touch.
 * Three.js loads lazily; SVG poster shows first; static sequence for reduced motion / no WebGL.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionClock } from '../../shared/motion/clock.ts';
import { clamp, coverRadius, damp, sceneProgress } from '../../shared/motion/motion.ts';
import { useCopy, useLocalePath } from '../../shared/i18n/i18n.tsx';
import { useMedia, usePrefersReducedMotion } from '../../shared/ui/usePrefersReducedMotion.ts';
import { LensPoster } from './LensPoster.tsx';
import { opticalState, type OpticalState } from './optics/timeline.ts';
import { paintBokeh } from './optics/bokehPlate.ts';
import type { LensScene } from './optics/LensScene.ts';

type Mode = 'loading' | 'webgl' | 'fallback';

export function OpticalFilm() {
  const t = useCopy();
  const lp = useLocalePath();
  const reduced = usePrefersReducedMotion();
  const finePointer = useMedia('(pointer: fine)');
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const bokehRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const plateCopyRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<SVGSVGElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('loading');
  const [stills, setStills] = useState<string[]>([]);

  // procedural plate behind the portal
  useEffect(() => {
    const c = bokehRef.current;
    if (!c) return;
    paintBokeh(c);
    const ro = new ResizeObserver(() => paintBokeh(c));
    ro.observe(c);
    return () => ro.disconnect();
  }, [reduced]);

  useEffect(() => {
    const section = sectionRef.current, canvas = canvasRef.current;
    if (!section || !canvas) return;
    let disposed = false;
    let scene: LensScene | null = null;
    let clock: MotionClock | null = null;
    const cleanups: (() => void)[] = [];

    (async () => {
      const mod = await import('./optics/LensScene.ts');
      if (disposed) return;
      if (!mod.webglAvailable()) { setMode('fallback'); return; }
      try {
        scene = new mod.LensScene(canvas);
      } catch {
        setMode('fallback');
        return;
      }
      const stage = canvas.parentElement!;
      const size = () => { scene!.resize(stage.clientWidth, stage.clientHeight); };
      size();

      if (reduced) {
        // Static sequence: render three key states once, keep them as images, free the GPU.
        const shots = [0.03, 0.5, 0.95].map((p) => {
          scene!.setState(opticalState(p));
          scene!.render();
          return canvas.toDataURL('image/webp', 0.86);
        });
        setStills(shots);
        scene.dispose();
        scene = null;
        setMode('webgl');
        return;
      }

      // layout cache — measured outside the frame loop (docs/03: no layout reads during animation)
      let top = 0, height = 1, vh = window.innerHeight;
      const measure = () => {
        const r = section.getBoundingClientRect();
        top = r.top + window.scrollY;
        height = section.offsetHeight;
        vh = window.innerHeight;
        size();
        render(true);
      };
      let target = 0, current = 0, visible = true;
      const readTarget = () => { target = sceneProgress(window.scrollY, top, height, vh); };

      const applyDom = (s: OpticalState) => {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (heroRef.current) {
          heroRef.current.style.opacity = String(s.heroCopy);
          heroRef.current.style.transform = `translate3d(0, ${(1 - s.heroCopy) * -36}px, 0)`;
          heroRef.current.style.visibility = s.heroCopy < 0.01 ? 'hidden' : 'visible';
        }
        if (lightRef.current) {
          lightRef.current.style.opacity = String(s.lightCopy);
          lightRef.current.style.transform = `translate3d(0, ${(1 - s.lightCopy) * 24}px, 0)`;
          lightRef.current.style.visibility = s.lightCopy < 0.01 ? 'hidden' : 'visible';
        }
        if (plateRef.current) {
          const ap = scene!.projectAperture();
          // mask pivot = projected optical centre, never the arbitrary viewport middle
          const r = s.portal <= 0 ? 0 : ap.r * (1 - s.portal) + coverRadius(ap.x, ap.y, w, h) * s.portal;
          plateRef.current.style.clipPath = `circle(${r.toFixed(1)}px at ${ap.x.toFixed(1)}px ${ap.y.toFixed(1)}px)`;
          plateRef.current.style.visibility = s.portal > 0 ? 'visible' : 'hidden';
        }
        if (plateCopyRef.current) {
          plateCopyRef.current.style.opacity = String(s.plateCopy);
          plateCopyRef.current.style.transform = `translate3d(0, ${(1 - s.plateCopy) * 28}px, 0)`;
        }
        canvas.style.opacity = String(s.canvasOpacity);
        const svg = calloutRef.current;
        if (svg) {
          svg.style.opacity = String(Math.min(s.lightCopy, s.explode));
          if (s.lightCopy > 0.01) {
            const placed: [number, number, number][] = [];
            (['front', 'iris', 'rear'] as const).forEach((k, i) => {
              const pt = scene!.projectGroup(k);
              const g = svg.children[i] as SVGGElement | undefined;
              if (!g) return;
              const label = g.lastElementChild as SVGTextElement;
              const tw = label.getComputedTextLength() + 12;
              const lx = clamp(pt.x, 24, w - 24);
              const [x0, x1] = i === 2 ? [lx - tw, lx] : [lx - 4, lx + tw];
              // stack a label above any earlier one it would collide with (labels never overlap)
              let ly = clamp(pt.y - 70, 120, h - 40);
              for (let guard = 0; guard < 4; guard++) {
                const hit = placed.find(([a, b, y]) => x0 < b && x1 > a && Math.abs(y - ly) < 20);
                if (!hit) break;
                ly = hit[2] - 24;
              }
              placed.push([x0, x1, ly]);
              g.setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)})`);
              (g.firstElementChild as SVGLineElement).setAttribute('y2', String(Math.max(0, pt.y - ly)));
            });
          }
        }
        if (railRef.current) railRef.current.style.transform = `scaleY(${current})`;
      };

      const render = (_force = false) => {
        const s = opticalState(current);
        scene!.setState(s);
        scene!.render();
        applyDom(s);
      };

      clock = new MotionClock();
      const smooth = finePointer;
      cleanups.push(clock.add((dt) => {
        if (!visible) return false;
        const before = current;
        current = smooth ? damp(current, target, dt, 90) : target;
        if (Math.abs(current - target) < 1e-4) current = target;
        const animating = scene!.tick(dt);
        if (current !== before || animating) render();
        return current !== target || animating;
      }));

      const onScroll = () => { readTarget(); clock!.wake(); };
      const onPointer = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        scene!.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
        clock!.wake();
      };
      const io = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; if (visible) clock!.wake(); }, { rootMargin: '200px 0px' });
      io.observe(section);
      const ro = new ResizeObserver(measure);
      ro.observe(section);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('resize', measure);
      cleanups.push(() => { io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('pointermove', onPointer); window.removeEventListener('resize', measure); });
      measure();
      readTarget();
      current = target;
      render(true);
      setMode('webgl');
      clock.wake();
    })();

    return () => {
      disposed = true;
      cleanups.forEach((c) => c());
      clock?.dispose();
      scene?.dispose();
    };
  }, [reduced, finePointer]);

  const heroBlock = (
    <>
      <p className="eyebrow mb-6">PHOTOGRAPHER SET™ · {t.brand.by}</p>
      <h1 className="headline max-w-[11ch]">
        {t.ch01.title.split(' ').reduce<string[][]>((acc, w, i) => { (acc[i < 2 ? 0 : 1] ??= []).push(w); return acc; }, []).map((line, i) => (
          <span key={i} className="mask-line"><span>{line.join(' ')}</span></span>
        ))}
      </h1>
      <div className="mt-9 flex flex-wrap gap-3">
        <a className="btn btn-primary" href="#arquivo">{t.ch01.explore}</a>
        <Link className="btn btn-ghost" to={lp('/resgatar')}>{t.ch01.find}</Link>
      </div>
    </>
  );

  if (reduced) {
    // docs/02: prefers-reduced-motion removes pins, parallax and scrub — same story, static frames.
    return (
      <section ref={sectionRef} id="filme" aria-label={`${t.ch01.label}, ${t.ch02.label}, ${t.ch03.label}`} className="relative">
        <canvas ref={canvasRef} className="absolute left-0 top-0 h-[100svh] w-full opacity-0" aria-hidden="true" />
        <div className="gutter relative grid min-h-[100svh] items-center gap-10 pt-28 md:grid-cols-2">
          <div>{heroBlock}</div>
          {stills[0] ? <img src={stills[0]} alt="" className="w-full rounded-sm" /> : <LensPoster className="mx-auto w-3/4" />}
        </div>
        <div className="gutter grid items-center gap-10 py-24 md:grid-cols-2">
          <div>
            <p className="eyebrow">{t.ch02.n} — {t.ch02.label}</p>
            <h2 className="headline mt-4 text-[clamp(2.2rem,5vw,5rem)]">{t.ch02.title}</h2>
            <p className="mt-6 max-w-[46ch] text-ash">{t.ch02.body}</p>
          </div>
          {stills[1] && <img src={stills[1]} alt="" className="w-full rounded-sm" />}
        </div>
        <div className="relative grain min-h-[80svh] overflow-hidden">
          <canvas ref={bokehRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          <div className="gutter relative flex min-h-[80svh] flex-col justify-end pb-16">
            <p className="eyebrow">{t.ch03.n} — {t.ch03.label}</p>
            <h2 className="headline mt-4 max-w-[12ch]">{t.ch03.title}</h2>
            <p className="gap-label mt-6 self-start">{t.gaps.photo}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="filme" aria-label={`${t.ch01.label}, ${t.ch02.label}, ${t.ch03.label}`} className="relative h-[380svh] md:h-[520svh]">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-ink">
        <LensPoster className={`pointer-events-none absolute left-1/2 top-1/2 w-[min(72vw,62vh)] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 md:left-[62%] ${mode === 'webgl' ? 'opacity-0' : 'opacity-100'}`} />
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

        {/* 03 — the photograph owns the frame (portal plate) */}
        <div ref={plateRef} className="grain absolute inset-0 z-10" style={{ visibility: 'hidden', clipPath: 'circle(0px at 50% 50%)' }}>
          <canvas ref={bokehRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          <div ref={plateCopyRef} className="gutter absolute inset-x-0 bottom-0 pb-[12svh] opacity-0">
            <p className="eyebrow">{t.ch03.n} — {t.ch03.label}</p>
            <h2 className="headline mt-4 max-w-[12ch]">{t.ch03.title}</h2>
            <p className="gap-label mt-6">{t.gaps.photo}</p>
          </div>
        </div>

        {/* 01 — hero copy */}
        <div ref={heroRef} className="gutter absolute inset-x-0 bottom-[12svh] z-20 md:bottom-auto md:top-1/2 md:-translate-y-1/2">
          <div className="max-w-[720px]">{heroBlock}</div>
        </div>

        {/* 02 — light copy + callouts */}
        <div ref={lightRef} className="gutter absolute inset-x-0 top-[16svh] z-20 md:top-[18svh] md:max-w-[46vw]" style={{ visibility: 'hidden' }}>
          <p className="eyebrow">{t.ch02.n} — {t.ch02.label}</p>
          <h2 className="headline mt-4 max-w-[13ch] text-[clamp(2.1rem,4.2vw,4.6rem)]">{t.ch02.title}</h2>
          <p className="mt-5 max-w-[44ch] text-[0.95em] text-ash">{t.ch02.body}</p>
          <a className="mt-6 inline-block text-sm underline decoration-ruby underline-offset-4 hover:text-white" href="#arquivo">{t.ch02.skip}</a>
        </div>
        <svg ref={calloutRef} className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full opacity-0 md:block" aria-hidden="true">
          {([t.ch02.callouts.front, t.ch02.callouts.iris, t.ch02.callouts.rear] as const).map((label, i) => (
            <g key={label}>
              <line x1="0" y1="10" x2="0" y2="40" stroke="#efede8" strokeOpacity="0.45" strokeWidth="1" />
              <circle cx="0" cy="0" r="2.5" fill="#b61f2c" />
              {/* the rear group sits at the right edge of the frame: its label reads leftwards so it never clips */}
              <text x={i === 2 ? -8 : 8} y="4" textAnchor={i === 2 ? 'end' : 'start'} fill="#efede8" fontSize="12" letterSpacing="1.6">{label.toUpperCase()}</text>
            </g>
          ))}
        </svg>

        <div className="pointer-events-none absolute right-[var(--gutter)] top-24 z-30 flex flex-col items-end gap-2">
          <span className="gap-label">{t.gaps.footage}</span>
          {mode === 'fallback' && <span className="gap-label">WebGL indisponível — poster estático</span>}
        </div>
        <div className="absolute bottom-8 left-[calc(var(--gutter)/2)] top-28 z-30 hidden w-px bg-line md:block" aria-hidden="true">
          <div ref={railRef} className="h-full w-full origin-top bg-ruby" style={{ transform: 'scaleY(0)' }} />
        </div>
      </div>
    </section>
  );
}
