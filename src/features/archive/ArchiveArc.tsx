/**
 * Chapter 04 — the archive as an arc of frames (Tidewell wheel / Aperture Row ring, reinterpreted).
 * arcPose() keeps a constant chord of 1.05 × card width between neighbours (no clipping).
 * Input: buttons, arrow keys, horizontal drag (pointer) with snap; native vertical scroll untouched.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../../content/projects.ts';
import { arcPose, clamp, damp } from '../../shared/motion/motion.ts';
import { useCopy, useLocale, useLocalePath } from '../../shared/i18n/i18n.tsx';
import { usePrefersReducedMotion } from '../../shared/ui/usePrefersReducedMotion.ts';
import { LensPoster } from '../story/LensPoster.tsx';

export function ArchiveArc() {
  const { ch04: t, shell } = useCopy();
  const locale = useLocale();
  const lp = useLocalePath();
  const reduced = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const offset = useRef(0);
  const target = useRef(0);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const n = PROJECTS.length;

  useEffect(() => { target.current = active; }, [active]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let raf = 0, last = performance.now(), w = stage.clientWidth;
    const layout = () => {
      const cw = cardRefs.current[0]?.offsetWidth ?? 260;
      const ch = cardRefs.current[0]?.offsetHeight ?? cw * 1.35;
      const R = Math.max(w * 1.25, cw * 4);
      // the active frame sits at the top of the stage; the stage is exactly as tall as the arc needs
      // (active card + the drop of the second neighbour), so no empty band opens above or below it
      const top = 24;
      const step = 2 * Math.asin(clamp((1.05 * cw) / (2 * R), 0, 1));
      const stageH = Math.ceil(top + ch + R * (1 - Math.cos(Math.min(2, n - 1) * step)) + 40);
      if (Math.abs(stage.clientHeight - stageH) > 1) stage.style.height = `${stageH}px`;
      const cx = w / 2, cy = top + ch / 2 + R;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const [x, y, rot, , vis] = arcPose(i, n, offset.current - (n - 1) / 2, R, cw, cx, cy);
        const d = Math.abs(i - offset.current);
        el.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px, ${(y - el.offsetHeight / 2).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${(1 - Math.min(d, 2) * 0.06).toFixed(3)})`;
        el.style.opacity = vis ? String(1 - Math.min(d, 2.4) * 0.28) : '0';
        el.style.zIndex = String(100 - Math.round(d * 10));
        // rotated neighbours bring their captions close to the active one: only the frame in focus is captioned
        const cap = el.querySelector<HTMLElement>('[data-arc-caption]');
        if (cap) cap.style.opacity = String(clamp(1 - d * 1.6, 0, 1));
      });
    };
    const tick = (now: number) => {
      const dt = now - last; last = now;
      offset.current = reduced ? target.current : damp(offset.current, target.current, dt, 120);
      layout();
      if (Math.abs(offset.current - target.current) > 1e-3) raf = requestAnimationFrame(tick); else { offset.current = target.current; layout(); raf = 0; }
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const ro = new ResizeObserver(() => { w = stage.clientWidth; layout(); });
    ro.observe(stage);
    stage.addEventListener('arc:kick', kick);
    kick();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); stage.removeEventListener('arc:kick', kick); };
  }, [n, reduced]);

  const go = (i: number) => {
    const next = clamp(Math.round(i), 0, n - 1);
    setActive(next);
    target.current = next;
    stageRef.current?.dispatchEvent(new Event('arc:kick'));
  };

  return (
    <section id="arquivo" aria-labelledby="arquivo-title" className="relative overflow-hidden py-28">
      <div className="gutter flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">{t.n} — {t.label}</p>
          <h2 id="arquivo-title" className="headline mt-4 text-[clamp(2.4rem,6vw,6.5rem)]">{t.title}</h2>
          <p className="mt-5 max-w-[52ch] text-ash">{t.intro}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn btn-ghost w-12 !px-0" onClick={() => go(active - 1)} aria-label={t.prev} disabled={active === 0}>←</button>
          <button type="button" className="btn btn-ghost w-12 !px-0" onClick={() => go(active + 1)} aria-label={t.next} disabled={active === n - 1}>→</button>
        </div>
      </div>

      <div
        ref={stageRef}
        role="region"
        aria-roledescription={shell.carousel}
        aria-label={t.frames}
        tabIndex={0}
        className="relative mt-10 h-[min(60svh,520px)] overflow-hidden touch-pan-y select-none outline-offset-[-6px]"
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); } }}
        onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; drag.current = { x: e.clientX, start: target.current }; }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const cw = cardRefs.current[0]?.offsetWidth ?? 260;
          target.current = clamp(drag.current.start - (e.clientX - drag.current.x) / (cw * 1.05), -0.4, n - 0.6);
          stageRef.current?.dispatchEvent(new Event('arc:kick'));
        }}
        onPointerUp={() => { if (drag.current) { drag.current = null; go(target.current); } }}
        onPointerCancel={() => { if (drag.current) { drag.current = null; go(active); } }}
      >
        {PROJECTS.map((p, i) => {
          const published = p.status === 'published';
          const body = (
            <>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px] bg-charcoal">
                {published ? (
                  <div className="grain absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,#1c0b0e,#070708_70%)]">
                    <LensPoster className="w-[72%]" />
                  </div>
                ) : (
                  <div className="absolute inset-3 grid place-items-center rounded-[6px] border border-dashed border-line text-center">
                    <span className="eyebrow !text-amber">{t.curating}</span>
                  </div>
                )}
              </div>
              <div data-arc-caption className="mt-3 flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{p.title[locale]}</span>
                <span className="text-ash">{published ? p.year : t.curating}</span>
              </div>
            </>
          );
          return (
            <article
              key={p.slug}
              ref={(el) => { cardRefs.current[i] = el; }}
              className="absolute left-0 top-0 w-[min(62vw,260px)] will-change-transform"
              aria-label={`${p.title[locale]}${published ? '' : ` — ${t.curating}`}`}
              aria-current={i === active ? 'true' : undefined}
            >
              {published ? (
                <Link to={lp(`/projetos/${p.slug}`)} viewTransition className="block rounded-[10px]" onFocus={() => go(i)} draggable={false}>
                  <span style={{ viewTransitionName: i === active ? 'project-frame' : undefined }} className="block">{body}</span>
                  <span className="sr-only">{t.open}</span>
                </Link>
              ) : (
                <div aria-disabled="true">{body}</div>
              )}
            </article>
          );
        })}
      </div>
      <ul className="gutter mt-2 flex flex-wrap gap-2" aria-label={shell.categories}>
        {t.filters.map((f) => (
          <li key={f} className="rounded-full border border-line px-3 py-1 text-[13px] text-ash">{f} · {t.curating}</li>
        ))}
      </ul>
    </section>
  );
}
