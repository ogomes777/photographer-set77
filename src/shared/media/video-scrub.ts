import { clamp } from '../motion/motion.ts';

/**
 * Serialised video scrubber — ported from starter/engines/video-scrub.mjs.
 * Only one seek in flight; the last requested target wins; no frame reads, no autoplay.
 * Mechanism studied in the Mainframe briefing (REF-002): deltaX/width × sensitivity × duration.
 */
export interface ScrubbableVideo extends EventTarget {
  duration: number;
  currentTime: number;
  readonly seeking: boolean;
}
export interface Scrubber {
  move(x: number, width: number): void;
  setProgress(p: number): void;
  resetPointer(): void;
  getTarget(): number;
  dispose(): void;
}
export function createScrubber(video: ScrubbableVideo, { sensitivity = 0.8, epsilon = 0.035, onError = (_e: unknown) => {} } = {}): Scrubber {
  let target = 0, previousX: number | null = null, pending = false, disposed = false;
  const valid = () => !disposed && Number.isFinite(video.duration) && video.duration > 0;
  function pump() {
    if (!valid() || pending || video.seeking || Math.abs(video.currentTime - target) < epsilon) return;
    pending = true;
    try { video.currentTime = target; } catch (e) { pending = false; onError(e); }
  }
  function seeked() { pending = false; pump(); }
  function metadata() { target = valid() ? clamp(video.currentTime, 0, video.duration) : 0; previousX = null; pump(); }
  function error() { pending = false; onError(new Error('Video seek/media error')); }
  video.addEventListener('seeked', seeked);
  video.addEventListener('loadedmetadata', metadata);
  video.addEventListener('error', error);
  metadata();
  return {
    move(x, width) {
      if (!valid() || !Number.isFinite(x) || width <= 0) return;
      if (previousX !== null) { target = clamp(target + ((x - previousX) / width) * sensitivity * video.duration, 0, video.duration); pump(); }
      previousX = x;
    },
    setProgress(p) { if (valid()) { target = clamp(p) * video.duration; pump(); } },
    resetPointer() { previousX = null; },
    getTarget() { return target; },
    dispose() {
      disposed = true;
      video.removeEventListener('seeked', seeked);
      video.removeEventListener('loadedmetadata', metadata);
      video.removeEventListener('error', error);
    },
  };
}
