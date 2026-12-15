/**
 * C2 · Manifesto (KINORIA study: "the print becomes an object" + scrubbed counter words; own implementation).
 * The procedural plate that closes chapter 01 continues here as a print: full bleed → a bordered print that
 * shrinks and tilts aside, while large words scramble from one manifesto line to the next. Native scroll only;
 * the same progress renders the same frame in both directions. Reduced motion: the lines as plain text.
 */
import { useEffect, useRef } from 'react';
import { MotionClock } from '../../shared/motion/clock.ts';
import { cubicInOut, damp, range, sceneProgress } from '../../shared/motion/motion.ts';
import { phraseAt } from '../../shared/motion/scramble.ts';
import { useMedia, usePrefersReducedMotion } from '../../shared/ui/usePrefersReducedMotion.ts';
import { paintBokeh } from '../story/optics/bokehPlate.ts';
import { useChaptersCopy } from '../intro/useChaptersCopy.ts';

export function StatementChapter() {
  const t = useChaptersCopy().statement;
  const reduced = usePrefersReducedMotion();
  const finePointer = useMedia('(pointer: fine)');
  const section = useRef<HTMLElement>(null);
  const print = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLCanvasElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const leak = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const c = plate.current;
    if (!c) return;
    paintBokeh(c, 41);
    const ro = new ResizeObserver(() => paintBokeh(c, 41));
    ro.observe(c);
    return () => ro.disconnect();
  }, [reduced]);

  useEffect(() => {
    const el = section.current;
    if (reduced || !el) return;
    let top = 0, height = 1, vh = window.innerHeight, target = 0, current = -1, visible = true;
    const clock = new MotionClock();
    const measure = () => { const r = el.getBoundingClientRect(); top = r.top + window.scrollY; height = el.offsetHeight; vh = window.innerHeight; };
    const read = () => { target = sceneProgress(window.scrollY, top, height, vh); };
    const apply = (p: number) => {
      // 0–0.18: the plate leaves full bleed and becomes a print; then it drifts while the words run
      const become = cubicInOut(range(p, 0.02, 0.2));
      const drift = range(p, 0.2, 1);
      if (print.current) {
        const s = 1 - become * 0.58;
        const x = become * 22 + drift * 4, y = become * 4 - drift * 6;
        const rot = become * -5.5 + drift * 3;
        print.current.style.transform = `translate3d(${x.toFixed(2)}vw, ${y.toFixed(2)}vh, 0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)})`;
        print.current.style.setProperty('--border', `${(become * 14).toFixed(2)}px`);
      }
      const words = range(p, 0.16, 0.94);
      const { text, index } = phraseAt(t.phrases, words, 0.5, 7);
      if (word.current) {
        word.current.textContent = text;
        word.current.style.opacity = String(range(p, 0.12, 0.2) * (1 - range(p, 0.96, 1)));
      }
      if (leak.current) {
        // a light leak flares on every phrase change (distance to the nearest scramble midpoint)
        const x = words * (t.phrases.length - 1);
        const f = x - Math.floor(x);
        const near = Math.max(0, 1 - Math.abs(f - 0.5) * 4);
        leak.current.style.opacity = String((near * 0.55 * range(p, 0.16, 0.22)).toFixed(3));
      }
      if (dots.current) [...dots.current.children].forEach((d, i) => d.toggleAttribute('data-on', i <= index && words > 0));
    };
    clock.add((dt) => {
      if (!visible) return false;
      const before = current;
      current = finePointer && current >= 0 ? damp(current, target, dt, 90) : target;
      if (Math.abs(current - target) < 1e-4) current = target;
      if (current !== before) apply(current);
      return current !== target;
    });
    const onScroll = () => { read(); clock.wake(); };
    // re-measure on entry too: content above may have changed height since the last measure
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) { measure(); read(); clock.wake(); } }, { rootMargin: '100px 0px' });
    io.observe(el);
    const ro = new ResizeObserver(() => { measure(); read(); clock.wake(); });
    ro.observe(el);
    ro.observe(document.body); // any height change above moves this chapter's top
    window.addEventListener('scroll', onScroll, { passive: true });
    measure(); read(); clock.wake();
    return () => { clock.dispose(); io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, [reduced, finePointer, t.phrases]);

  if (reduced) {
    return (
      <section id="manifesto" aria-labelledby="manifesto-title" className="gutter grid items-center gap-12 py-28 md:grid-cols-2">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 id="manifesto-title" className="sr-only">{t.eyebrow}</h2>
          <ul className="mt-6 grid gap-2">
            {t.phrases.map((ph) => <li key={ph} className="headline text-[clamp(2.2rem,5.5vw,5.5rem)]">{ph}</li>)}
          </ul>
          <p className="mt-8 text-ash">{t.lead}</p>
        </div>
        <figure className="statement-print is-static">
          <canvas ref={plate} className="h-full w-full" aria-hidden="true" />
          <figcaption className="gap-label mt-4">{t.print}</figcaption>
        </figure>
      </section>
    );
  }

  return (
    <section ref={section} id="manifesto" aria-labelledby="manifesto-title" className="relative h-[300svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-ink">
        <div ref={print} className="statement-print" style={{ transform: 'none' }}>
          <canvas ref={plate} className="h-full w-full" aria-hidden="true" />
        </div>
        <div ref={leak} className="statement-leak" aria-hidden="true" />
        <div className="gutter absolute inset-x-0 top-[18svh] z-10">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 id="manifesto-title" className="sr-only">{t.eyebrow}: {t.phrases.join(' ')}</h2>
          <p ref={word} className="statement-word headline mt-6" aria-hidden="true" style={{ opacity: 0 }}>{t.phrases[0]}</p>
        </div>
        <div className="gutter absolute inset-x-0 bottom-10 z-10 flex flex-wrap items-end justify-between gap-4">
          <ol ref={dots} className="statement-dots" aria-hidden="true">{t.phrases.map((ph) => <li key={ph} />)}</ol>
          <p className="gap-label">{t.print}</p>
        </div>
      </div>
    </section>
  );
}
