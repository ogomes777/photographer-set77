/**
 * Mounts the guided film on the landing (FilmDirector) and shows the one message it needs: the ritual holds the
 * film until the roll is developed. Reduced motion: nothing is mounted, the page scrolls natively.
 */
import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../shared/ui/usePrefersReducedMotion.ts';
import { useChaptersCopy } from '../intro/useChaptersCopy.ts';
import { FilmDirector } from './FilmDirector.ts';

function docTop(el: Element) { return el.getBoundingClientRect().top + window.scrollY; }

export function FilmGuide() {
  const t = useChaptersCopy().film;
  const reduced = usePrefersReducedMotion();
  const [hint, setHint] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    if (reduced) return;
    const director = new FilmDirector({
      zoneEnd: () => {
        const wall = document.getElementById('parede');
        return wall ? Math.max(0, docTop(wall) + wall.offsetHeight - window.innerHeight) : 0;
      },
      holdAt: () => {
        const ritual = document.getElementById('ritual');
        if (!ritual) return null;
        const stage = ritual.querySelector<HTMLElement>('.ritual-stage');
        if (stage?.dataset.phase === 'archive') return null;
        const box = stage ?? ritual;
        // the whole stage on screen, a little air below it
        return Math.max(0, docTop(box) + box.offsetHeight - window.innerHeight + 24);
      },
      onHold: () => {
        setHint(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setHint(false), 2600);
      },
      onTravel: (id) => window.dispatchEvent(new CustomEvent('film:travel', { detail: id })),
    });
    director.attach();
    (window as unknown as { __film?: FilmDirector }).__film = director;
    return () => { director.detach(); window.clearTimeout(timer.current); delete (window as unknown as { __film?: FilmDirector }).__film; };
  }, [reduced]);

  if (reduced) return null;
  return (
    <p className="film-hint" data-on={hint ? '' : undefined} role="status" aria-live="polite" data-testid="film-hint">
      {hint ? t.hold : ''}
    </p>
  );
}
