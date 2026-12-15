/**
 * Chapter 03 · O ritual. The section and its copy ship with the landing; the interactive stage is a
 * lazy chunk mounted only when the visitor approaches it (no cost for those who never scroll here).
 * The ritual is optional and isolated from the commercial flow: it never touches session, API or storage.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useRitualCopy } from './useRitualCopy.ts';

const RitualStage = lazy(() => import('./RitualStage.tsx'));

export function RitualChapter() {
  const t = useRitualCopy();
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (!('IntersectionObserver' in window)) { setNear(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <section ref={ref} id="ritual" aria-labelledby="ritual-title" className="gutter py-24 md:py-28">
      <div className="grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 id="ritual-title" className="headline mt-4 max-w-[14ch] text-[clamp(2.4rem,6vw,6rem)]">{t.title}</h2>
        </div>
        <div className="md:col-span-5">
          <p className="max-w-[46ch] text-ash">{t.lead}</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
            <span className="gap-label">{t.lab}</span>
            <a className="underline decoration-ruby underline-offset-4 hover:text-white" href="#arquivo">{t.skip}</a>
          </p>
        </div>
      </div>
      <div className="mt-10">
        {near ? (
          <Suspense fallback={<div className="ritual-stage" aria-busy="true" />}>
            <RitualStage />
          </Suspense>
        ) : (
          <div className="ritual-stage" aria-hidden="true" />
        )}
      </div>
    </section>
  );
}
