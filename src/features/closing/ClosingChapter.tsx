/**
 * C8 · Créditos (KINORIA study: credits over a table, a giant wordmark, film canisters falling with physics —
 * own implementation: own vector canisters, own 2D integrator in canisters.ts, no physics library).
 * The canisters drop once when the chapter enters; pointer nudges them; the loop stops when they settle.
 * Reduced motion: drawn once at rest. Purely decorative (aria-hidden canvas); the credits are real text.
 */
import { useEffect, useRef } from 'react';
import { MotionClock } from '../../shared/motion/clock.ts';
import { usePrefersReducedMotion } from '../../shared/ui/usePrefersReducedMotion.ts';
import { useCopy } from '../../shared/i18n/i18n.tsx';
import { useChaptersCopy } from '../intro/useChaptersCopy.ts';
import { nudge, spawn, step, type Body } from './canisters.ts';

function drawCanister(g: CanvasRenderingContext2D, b: Body) {
  const r = b.r;
  g.save();
  g.translate(b.x, b.y);
  g.rotate(b.a);
  // body seen from the side: a short cylinder (own drawing: no reference artwork)
  const w = r * 1.55, h = r * 1.9;
  const body = g.createLinearGradient(-w / 2, 0, w / 2, 0);
  body.addColorStop(0, '#2a2a2c'); body.addColorStop(0.35, '#77767a'); body.addColorStop(0.55, '#d8d6d0'); body.addColorStop(0.8, '#55545a'); body.addColorStop(1, '#1c1c1e');
  g.fillStyle = body;
  g.beginPath(); g.roundRect(-w / 2, -h / 2 + r * 0.16, w, h - r * 0.32, r * 0.12); g.fill();
  // caps
  g.fillStyle = '#111113';
  g.beginPath(); g.roundRect(-w / 2 - r * 0.06, -h / 2, w + r * 0.12, r * 0.24, r * 0.06); g.fill();
  g.beginPath(); g.roundRect(-w / 2 - r * 0.06, h / 2 - r * 0.24, w + r * 0.12, r * 0.24, r * 0.06); g.fill();
  // label band: ruby with the brand initials
  g.fillStyle = '#b61f2c';
  g.fillRect(-w / 2, -r * 0.34, w, r * 0.68);
  g.fillStyle = '#efede8';
  g.font = `600 ${Math.round(r * 0.36)}px "Archivo Variable", system-ui, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('PS·36', 0, r * 0.02);
  g.restore();
}

export function ClosingChapter() {
  const t = useChaptersCopy().credits;
  const site = useCopy();
  const reduced = usePrefersReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLParagraphElement>(null);

  // the wordmark spans the full width exactly: measured, not guessed (fonts differ per platform)
  useEffect(() => {
    const el = mark.current;
    if (!el) return;
    const fit = () => {
      const pad = parseFloat(getComputedStyle(el).paddingLeft) * 2;
      const avail = el.clientWidth - pad;
      el.style.fontSize = '100px';
      const inner = el.firstElementChild as HTMLElement;
      el.style.fontSize = `${Math.floor((avail / Math.max(1, inner.scrollWidth)) * 1000) / 10}px`;
    };
    fit();
    document.fonts?.ready.then(fit, () => {});
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const st = stage.current, cv = canvas.current;
    if (!st || !cv) return;
    const g = cv.getContext('2d');
    if (!g) return;
    let w = 1, h = 1, bodies: Body[] = [], started = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const paint = () => { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); for (const b of bodies) drawCanister(g, b); };
    const size = () => { w = st.clientWidth; h = st.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); };
    const settle = () => { bodies = spawn(w < 640 ? 6 : 9, w); for (let i = 0; i < 900; i++) step(bodies, 16, w, h); };
    const clock = new MotionClock();
    clock.add((dt) => { if (!started) return false; const e = step(bodies, dt, w, h); paint(); return e > 1e-5; });
    size();
    if (reduced) { settle(); paint(); }
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting || started || reduced) return;
      started = true; bodies = spawn(w < 640 ? 6 : 9, w); clock.wake();
    }, { threshold: 0.35 });
    io.observe(st);
    const ro = new ResizeObserver(() => { size(); if (reduced) settle(); paint(); clock.wake(); });
    ro.observe(st);
    const onMove = (e: PointerEvent) => {
      if (reduced || !started) return;
      const r = cv.getBoundingClientRect();
      if (nudge(bodies, e.clientX - r.left, e.clientY - r.top)) clock.wake();
    };
    st.addEventListener('pointermove', onMove, { passive: true });
    st.addEventListener('pointerdown', onMove, { passive: true });
    return () => { clock.dispose(); io.disconnect(); ro.disconnect(); st.removeEventListener('pointermove', onMove); st.removeEventListener('pointerdown', onMove); };
  }, [reduced]);

  return (
    <section id="creditos" aria-labelledby="creditos-title" className="relative overflow-hidden border-t border-line pt-24">
      <div className="gutter grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 id="creditos-title" className="headline mt-4 max-w-[12ch] text-[clamp(2.2rem,4.6vw,4.8rem)]">{t.title}</h2>
          <p className="mt-6 max-w-[40ch] text-ash">{site.ch08.manifesto}</p>
        </div>
        <dl className="credits md:col-span-6 md:col-start-7">
          {t.rows.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
      <div ref={stage} className="closing-stage" data-testid="closing-stage">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        <p className="closing-hint">{t.play}</p>
      </div>
      <p ref={mark} className="closing-wordmark" aria-hidden="true"><span>PHOTOGRAPHER SET<sup>™</sup></span></p>
      <p className="gutter pb-8 text-right"><a href="#conteudo" className="text-[13px] text-ash underline decoration-ruby underline-offset-4 hover:text-paper">{t.top}</a></p>
    </section>
  );
}
