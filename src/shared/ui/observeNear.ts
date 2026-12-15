/**
 * "Is this element within `margin` px of the viewport?" — IntersectionObserver plus a scroll/resize geometry
 * check. Under a software rasteriser Chromium was measured to drop IO notifications after heavy WebGL pages
 * (rAF kept running, the section sat in view, IO stayed silent: docs/audit/kinoria/performance.md, R-KIN-3);
 * a chapter that only loads or wakes on IO then never starts. The geometry check is cheap (one rect per
 * scroll event) and `cb` fires only when the answer changes.
 */
export function observeNear(el: Element, margin: number, cb: (near: boolean) => void): () => void {
  let last: boolean | null = null;
  const set = (near: boolean) => { if (near !== last) { last = near; cb(near); } };
  const check = () => {
    const r = el.getBoundingClientRect();
    set(r.bottom >= -margin && r.top <= window.innerHeight + margin);
  };
  let io: IntersectionObserver | null = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(([e]) => { if (e) set(e.isIntersecting); }, { rootMargin: `${margin}px 0px` });
    io.observe(el);
  }
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
  check();
  return () => { io?.disconnect(); window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
}
