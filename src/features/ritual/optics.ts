/**
 * One draw function for both the live viewfinder and the exposure, so the print is exactly
 * the framed image (same crop, same defocus, same exposure). Pure 2D canvas, no readback.
 */
import { defocusBlur, exposureFor } from './ritual.ts';
import { PLATE_H, PLATE_W } from './scenes.ts';

export interface FinderState {
  /** framing centre on the plate, 0..1 */
  x: number;
  y: number;
  /** focus distance 0 near … 1 far */
  focus: number;
  /** f-number */
  aperture: number;
}

/** Side of the square plate region the circular finder sees (plate px). */
export const FINDER_SPAN = Math.round(PLATE_H * 0.78);

/** Clamp a framing centre so the finder never sees past the plate edge. */
export function clampFraming(x: number, y: number): [number, number] {
  const hx = FINDER_SPAN / 2 / PLATE_W, hy = FINDER_SPAN / 2 / PLATE_H;
  return [Math.min(1 - hx, Math.max(hx, x)), Math.min(1 - hy, Math.max(hy, y))];
}

let filterSupport: boolean | null = null;
function supportsFilter(g: CanvasRenderingContext2D): boolean {
  if (filterSupport === null) filterSupport = typeof (g as { filter?: unknown }).filter === 'string';
  return filterSupport;
}

let scratch: HTMLCanvasElement | null = null;

export function drawFinder(g: CanvasRenderingContext2D, W: number, H: number, plate: CanvasImageSource, subject: number, s: FinderState): void {
  const [cx, cy] = clampFraming(s.x, s.y);
  const span = FINDER_SPAN;
  const sx = cx * PLATE_W - span / 2, sy = cy * PLATE_H - span / 2;
  const blur = (defocusBlur(s.focus, subject, s.aperture) * W) / 1000;
  const exposure = exposureFor(s.aperture);
  g.save();
  g.clearRect(0, 0, W, H);
  if (supportsFilter(g)) {
    // over-draw by the blur radius so edges sample image, not transparency
    const m = Math.ceil(blur * 2);
    const k = span / W;
    g.filter = `blur(${blur.toFixed(2)}px) brightness(${exposure.toFixed(3)})`;
    g.drawImage(plate, sx - m * k, sy - m * k, span + 2 * m * k, span + 2 * m * k, -m, -m, W + 2 * m, H + 2 * m);
    g.filter = 'none';
  } else {
    // fallback: defocus by down/up-sampling, exposure by a light or dark veil
    const down = Math.max(1, 1 + blur / 2);
    scratch ??= document.createElement('canvas');
    scratch.width = Math.max(1, Math.round(W / down));
    scratch.height = Math.max(1, Math.round(H / down));
    const sg = scratch.getContext('2d');
    if (sg) {
      sg.imageSmoothingQuality = 'high';
      sg.drawImage(plate, sx, sy, span, span, 0, 0, scratch.width, scratch.height);
      g.imageSmoothingQuality = 'high';
      g.drawImage(scratch, 0, 0, W, H);
    }
    g.globalCompositeOperation = exposure >= 1 ? 'lighter' : 'source-over';
    g.fillStyle = exposure >= 1 ? `rgba(255,240,225,${Math.min(0.35, (exposure - 1) * 0.4)})` : `rgba(0,0,0,${Math.min(0.6, 1 - exposure)})`;
    g.fillRect(0, 0, W, H);
  }
  g.restore();
}

/** Overscan of the live canvas beyond the finder circle, so the CSS blur never samples past the image edge. */
export const OVERSCAN = 1.12;

/**
 * Live finder: the canvas holds the sharp crop (redrawn only when framing or scene change) and the optics
 * (defocus, exposure) are a CSS filter, applied by the compositor. The exposure uses drawFinder with the
 * same numbers, so the print matches what the circle shows.
 */
export function drawFinderCrop(g: CanvasRenderingContext2D, W: number, plate: CanvasImageSource, s: Pick<FinderState, 'x' | 'y'>): void {
  const [cx, cy] = clampFraming(s.x, s.y);
  const span = FINDER_SPAN * OVERSCAN;
  g.clearRect(0, 0, W, W);
  g.drawImage(plate, cx * PLATE_W - span / 2, cy * PLATE_H - span / 2, span, span, 0, 0, W, W);
}

/** CSS filter for the live finder; `cssSide` is the finder circle's on-screen side in CSS px. */
export function finderFilter(subject: number, s: FinderState, cssSide: number): string {
  const blur = (defocusBlur(s.focus, subject, s.aperture) * cssSide) / 1000;
  return `blur(${blur.toFixed(2)}px) brightness(${exposureFor(s.aperture).toFixed(3)})`;
}

/** Expose the current framing to an in-memory print. Returns a data URL (never uploaded). */
export function exposePrint(plate: CanvasImageSource, subject: number, s: FinderState, size = 720): { url: string; canvas: HTMLCanvasElement } {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  // CPU-backed: toDataURL reads the pixels back; avoid a GPU readback stall on every exposure
  const g = c.getContext('2d', { willReadFrequently: true });
  if (g) drawFinder(g, size, size, plate, subject, s);
  return { url: c.toDataURL('image/jpeg', 0.9), canvas: c };
}
