/**
 * Vertical chapter rail (KINORIA study: chapters are always located; own design). Desktop only.
 * Real links (keyboard reachable), aria-current on the chapter that owns the middle of the viewport.
 */
import { useEffect, useState } from 'react';
import { useChaptersCopy } from './useChaptersCopy.ts';

export function ChapterRail() {
  const t = useChaptersCopy().rail;
  const [active, setActive] = useState('filme');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
    }, { rootMargin: '-50% 0px -50% 0px' });
    for (const [id] of t.items) { const el = document.getElementById(id); if (el) io.observe(el); }
    return () => io.disconnect();
  }, [t.items]);

  return (
    <nav aria-label={t.nav} className="chapter-rail" data-testid="chapter-rail">
      <ol>
        {t.items.map(([id, label], i) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? 'true' : undefined}>
              <span className="chapter-rail__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="chapter-rail__label">{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
