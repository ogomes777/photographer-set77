import { describe, expect, it } from 'vitest';
import { phraseAt, scrambleText } from '../../src/shared/motion/scramble.ts';
import { tileMix, wallState } from '../../src/features/wall/wallTimeline.ts';
import { nudge, spawn, step } from '../../src/features/closing/canisters.ts';
import { cameraState } from '../../src/features/camera/cameraTimeline.ts';
import { chaptersCopy } from '../../src/content/chapters-copy.ts';
import { ritualCopy } from '../../src/content/ritual-copy.ts';
import { copy } from '../../src/content/copy.ts';
import { LAB_SCENES } from '../../src/features/ritual/scenes.ts';

describe('scrambleText', () => {
  it('returns the endpoints exactly and is deterministic in between', () => {
    expect(scrambleText('LUZ REAL.', 'TEMPO REAL.', 0)).toBe('LUZ REAL.');
    expect(scrambleText('LUZ REAL.', 'TEMPO REAL.', 1)).toBe('TEMPO REAL.');
    const mid = scrambleText('LUZ REAL.', 'TEMPO REAL.', 0.5, 3);
    expect(mid).toBe(scrambleText('LUZ REAL.', 'TEMPO REAL.', 0.5, 3));
    expect(mid.length).toBeLessThanOrEqual(11);
  });
  it('keeps spaces that both strings share', () => {
    for (const t of [0.2, 0.4, 0.6, 0.8]) expect(scrambleText('AB CD', 'EF GH', t)[2]).toBe(' ');
  });
  it('is reversible: the same t renders the same text whichever way it was reached', () => {
    const forward = [0.1, 0.3, 0.5].map((t) => scrambleText('A', 'BCDEF', t, 9));
    const back = [0.5, 0.3, 0.1].map((t) => scrambleText('A', 'BCDEF', t, 9)).reverse();
    expect(forward).toEqual(back);
  });
});

describe('phraseAt', () => {
  const ph = chaptersCopy.pt.statement.phrases;
  it('holds the first and last phrase at the ends and walks every phrase in order', () => {
    expect(phraseAt(ph, 0)).toEqual({ text: ph[0], index: 0 });
    expect(phraseAt(ph, 1)).toEqual({ text: ph[ph.length - 1], index: ph.length - 1 });
    const seen = new Set<number>();
    for (let p = 0; p <= 1; p += 0.01) seen.add(phraseAt(ph, p).index);
    expect([...seen].sort()).toEqual(ph.map((_, i) => i));
  });
  it('shows each phrase intact somewhere in its hold window', () => {
    ph.forEach((text, i) => expect(phraseAt(ph, i / (ph.length - 1)).text).toBe(text));
  });
});

describe('wallState', () => {
  it('assembles, walks four scenes and breaks up in order', () => {
    expect(wallState(0, 4)).toMatchObject({ assemble: 0, scene: 0, breakup: 0, dot: 0 });
    expect(wallState(0.24, 4).assemble).toBe(1);
    expect(wallState(0.5, 4).scene).toBeGreaterThan(0);
    expect(wallState(0.85, 4)).toMatchObject({ scene: 3, breakup: 0, dot: 3 });
    expect(wallState(1, 4)).toMatchObject({ assemble: 1, scene: 3, breakup: 1 });
    let prev = -1;
    for (let p = 0; p <= 1; p += 0.005) { const s = wallState(p, 4).scene; expect(s).toBeGreaterThanOrEqual(prev); prev = s; }
  });
  it('holds every scene for a while (dots are readable)', () => {
    const dots = new Map<number, number>();
    for (let p = 0.24; p <= 0.84; p += 0.001) { const s = wallState(p, 4); if (Number.isInteger(s.scene)) dots.set(s.scene, (dots.get(s.scene) ?? 0) + 1); }
    expect([...dots.keys()].sort()).toEqual([0, 1, 2, 3]);
    for (const c of dots.values()) expect(c).toBeGreaterThan(60);
  });
  it('tileMix staggers tiles but every tile finishes by 1', () => {
    expect(tileMix(0.3, 0)).toBeGreaterThan(tileMix(0.3, 0.9));
    for (const s of [0, 0.5, 1]) expect(tileMix(1, s)).toBe(1);
  });
});

describe('cameraState', () => {
  it('enters, names the parts in order, faces the viewer and dives into the lens', () => {
    const a = cameraState(0), mid = cameraState(0.6), face = cameraState(0.84), end = cameraState(1);
    expect(a.modelZ).toBeLessThan(-2);
    expect(mid.modelZ).toBe(0);
    expect(mid.rows.every((r) => r > 0.9)).toBe(true);
    expect(mid.side).toBeGreaterThan(0.99); // frame makes room for the rows
    expect(cameraState(0.1).side).toBe(0);
    expect(face.side).toBeLessThan(0.01); // and gives the centre back to face the viewer
    expect(cameraState(0.3).rows[0]).toBeGreaterThan(cameraState(0.3).rows[3]!);
    expect(face.rotY).toBeCloseTo(0, 5);
    expect(end.camZ).toBeLessThan(1);
    expect(end.black).toBe(1);
    expect(cameraState(0.4)).toEqual(cameraState(0.4));
  });
});

describe('canister physics', () => {
  it('drops, settles on the floor and stays inside the stage', () => {
    const b = spawn(9, 1000);
    let e = 1;
    for (let i = 0; i < 1200 && e > 1e-6; i++) e = step(b, 16, 1000, 400);
    expect(e).toBeLessThan(1e-3);
    for (const c of b) {
      expect(c.x - c.r).toBeGreaterThanOrEqual(-0.5);
      expect(c.x + c.r).toBeLessThanOrEqual(1000.5);
      expect(c.y + c.r).toBeLessThanOrEqual(400.5);
    }
  });
  it('is deterministic for a seed and responds to a nudge', () => {
    const a = spawn(5, 600, 3), b = spawn(5, 600, 3);
    for (let i = 0; i < 200; i++) { step(a, 16, 600, 300); step(b, 16, 600, 300); }
    expect(a).toEqual(b);
    const c = a[0]!;
    expect(nudge(a, c.x + 10, c.y)).toBe(true);
    expect(a[0]!.vx).toBeLessThan(0);
  });
});

describe('chapters copy', () => {
  it('the wall reads scene ids from the ritual copy in plate order', () => {
    for (const l of ['pt', 'en'] as const) expect(Object.keys(ritualCopy[l].finder.scenes)).toEqual(LAB_SCENES.map((s) => s.id));
  });
  it('numbers follow page order everywhere (rail = eyebrows)', () => {
    const ns = chaptersCopy.pt.rail.items.map(([, n]) => Number(n));
    expect(ns).toEqual([...ns].sort((a, b) => a - b));
    expect(new Set(ns).size).toBe(ns.length);
    const pt = copy.pt, r = Object.fromEntries(chaptersCopy.pt.rail.items.map(([id, n]) => [id, n]));
    expect([r.filme, r.arquivo, r.historia, r.fotografo, r.registro, r.orcamento]).toEqual([pt.ch01.n, pt.ch04.n, pt.ch05.n, pt.ch06.n, pt.ch07.n, pt.ch08.n]);
    expect(ritualCopy.pt.eyebrow.startsWith(r.ritual!)).toBe(true);
    for (const [k, id] of [['statement', 'manifesto'], ['camera', 'camera'], ['wall', 'parede'], ['credits', 'creditos']] as const) expect(chaptersCopy.pt[k].eyebrow.startsWith(r[id]!)).toBe(true);
  });
  it('pt and en have the same shape and rail ids', () => {
    expect(chaptersCopy.en.rail.items.map(([id, n]) => id + n)).toEqual(chaptersCopy.pt.rail.items.map(([id, n]) => id + n));
    expect(chaptersCopy.en.statement.phrases).toHaveLength(chaptersCopy.pt.statement.phrases.length);
    expect(chaptersCopy.en.credits.rows).toHaveLength(chaptersCopy.pt.credits.rows.length);
  });
});
