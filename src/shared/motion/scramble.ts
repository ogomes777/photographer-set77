/**
 * Deterministic text scramble between two strings, driven by a progress value (scroll-scrubbed, reversible).
 * Each character resolves inside its own window; inside the window it shows a glyph picked from a seeded
 * hash of (seed, index, step), so the same progress always renders the same text (no Math.random).
 */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+';

function hash(a: number, b: number, c: number): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Window [start, end] in which character i is scrambled; windows are spread over 0..1 and overlap. */
export function charWindow(i: number, n: number, seed: number): [number, number] {
  const jitter = hash(seed, i, 7) * 0.25;
  const start = Math.min(0.7, (n <= 1 ? 0 : (i / (n - 1)) * 0.45) + jitter);
  return [start, start + 0.3];
}

export function scrambleText(from: string, to: string, t: number, seed = 1): string {
  if (!(t > 0)) return from;
  if (t >= 1) return to;
  const n = Math.max(from.length, to.length);
  const step = Math.floor(t * 24);
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = from[i] ?? ' ', b = to[i] ?? ' ';
    const [s, e] = charWindow(i, n, seed);
    if (t <= s) out += a;
    else if (t >= e) out += b;
    else if (a === ' ' && b === ' ') out += ' ';
    else out += GLYPHS[Math.floor(hash(seed, i, step) * GLYPHS.length)];
  }
  return t >= 1 ? to : out.replace(/\s+$/, '');
}

/**
 * Phrase sequence over a progress 0..1: holds each phrase, scrambles between neighbours.
 * Returns the rendered text and the index of the phrase currently held (or being reached).
 */
export function phraseAt(phrases: readonly string[], p: number, hold = 0.55, seed = 1): { text: string; index: number } {
  const n = phrases.length;
  if (n === 0) return { text: '', index: 0 };
  if (n === 1) return { text: phrases[0]!, index: 0 };
  const x = Math.min(Math.max(p, 0), 1) * (n - 1);
  const i = Math.min(n - 2, Math.floor(x));
  const f = x - i;
  // f in [0, hold/2] holds phrase i, [1 - hold/2, 1] holds phrase i+1, between scrambles
  const t = Math.min(1, Math.max(0, (f - hold / 2) / (1 - hold)));
  return { text: scrambleText(phrases[i]!, phrases[i + 1]!, t, seed + i), index: t < 0.5 ? i : i + 1 };
}
