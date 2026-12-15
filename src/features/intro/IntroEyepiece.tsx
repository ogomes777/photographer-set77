/**
 * C1 · Abertura pelo visor (KINORIA study, own implementation — docs/audit/kinoria/animation-blueprints.md).
 * A decorative overlay: the page is seen through a round eyepiece while real work finishes (fonts, the lens
 * chunk, window load), then the eyepiece pulls back past the viewport edges and hands over to chapter 01.
 *
 * Never blocks: pointer-events none, aria-hidden, hard cap of 2.6 s, once per session, skipped on reduced
 * motion and on deep links (#hash). Progress is the share of those three signals actually done — not a fake timer.
 */
import { useEffect, useRef, useState } from 'react';
import { damp } from '../../shared/motion/motion.ts';
import { paintBokeh } from '../story/optics/bokehPlate.ts';
import { useChaptersCopy } from './useChaptersCopy.ts';

const KEY = 'ps-intro-seen';
const MIN_MS = 900;
const MAX_MS = 2600;
const PULL_MS = 1100;

function shouldPlay(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.location.hash) return false;
  const q = new URLSearchParams(window.location.search).get('intro');
  if (q === '1') return true;
  // automation (E2E, audits) sees the page as a returning visitor; ?intro=1 forces the opening for its own test
  if (q === '0' || navigator.webdriver) return false;
  try { return sessionStorage.getItem(KEY) !== '1'; } catch { return false; }
}

export function IntroEyepiece() {
  const t = useChaptersCopy().intro;
  const [play, setPlay] = useState(shouldPlay);
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!play) return;
    try { sessionStorage.setItem(KEY, '1'); } catch { /* private mode: plays again next visit, harmless */ }
    if (plate.current) paintBokeh(plate.current, 23);
    let done = 0;
    const total = 3;
    const mark = () => { done += 1; };
    if (document.fonts) document.fonts.ready.then(mark, mark); else mark();
    import('../story/optics/LensScene.ts').then(mark, mark);
    if (document.readyState === 'complete') mark(); else window.addEventListener('load', mark, { once: true });

    const t0 = performance.now();
    let shown = 0, raf = 0, last = t0, pullAt = 0;
    const frame = (now: number) => {
      const dt = Math.min(64, now - last); last = now;
      const elapsed = now - t0;
      const target = elapsed >= MAX_MS ? 1 : done / total;
      shown = damp(shown, target, dt, 120);
      if (target === 1 && 1 - shown < 0.004) shown = 1;
      if (counter.current) counter.current.textContent = String(Math.round(shown * 100)).padStart(3, '0');
      if (!pullAt && shown === 1 && elapsed >= MIN_MS) pullAt = now;
      if (pullAt) {
        const k = Math.min(1, (now - pullAt) / PULL_MS);
        const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
        // the eyepiece hole grows past the farthest corner; the plate inside fades to reveal the page
        if (ring.current) ring.current.style.transform = `translate(-50%, -50%) scale(${(1 + e * 7.5).toFixed(4)})`;
        if (plate.current) plate.current.style.opacity = String(1 - Math.min(1, k * 1.8));
        if (root.current) root.current.style.opacity = String(k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25);
        if (k >= 1) { setPlay(false); return; }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [play]);

  if (!play) return null;
  return (
    <div ref={root} className="intro-eyepiece" aria-hidden="true" data-testid="intro-eyepiece">
      <div ref={ring} className="intro-eyepiece__hole">
        <canvas ref={plate} className="intro-eyepiece__plate" />
        <svg className="intro-eyepiece__hud" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="49.4" fill="none" stroke="currentColor" strokeWidth="0.35" />
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * Math.PI * 2, r0 = i % 5 === 0 ? 45.5 : 47.2;
            return <line key={i} x1={50 + Math.cos(a) * r0} y1={50 + Math.sin(a) * r0} x2={50 + Math.cos(a) * 48.6} y2={50 + Math.sin(a) * 48.6} stroke="currentColor" strokeWidth="0.3" />;
          })}
          <path d="M47 50 H53 M50 47 V53" stroke="currentColor" strokeWidth="0.3" />
        </svg>
      </div>
      <p className="intro-eyepiece__label">
        <span>PHOTOGRAPHER SET™</span>
        <span>{t.label}</span>
        <span ref={counter} className="tabular-nums">000</span>
      </p>
    </div>
  );
}
