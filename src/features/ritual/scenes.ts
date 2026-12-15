/**
 * Lab scenes for the ritual's viewfinder: authored procedural plates, painted at runtime.
 * They are NOT photographs and NOT portfolio (CLAUDE.md: no invented work). Every scene carries
 * `source: 'procedural'`; once Pedro Masson delivers own, authorised photographs, a scene can
 * switch to `{ source: 'photo', src }` without touching the viewfinder (see docs/audit/kinoria/).
 */
export interface LabScene {
  id: string;
  /** focus distance (0 near … 1 far) at which the plate's subject is sharp */
  subject: number;
  source: 'procedural';
  paint(g: CanvasRenderingContext2D, w: number, h: number): void;
}

export const PLATE_W = 1800;
export const PLATE_H = 1125;

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function polygon(g: CanvasRenderingContext2D, x: number, y: number, r: number, sides = 9, rot = 0.21) {
  g.beginPath();
  for (let k = 0; k < sides; k++) {
    const a = rot + (k / sides) * Math.PI * 2;
    if (k === 0) g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
}

function glow(g: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

function vignette(g: CanvasRenderingContext2D, w: number, h: number, a = 0.7) {
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.6);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, `rgba(0,0,0,${a})`);
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
}

/** Film grain: deterministic luminance noise, applied once per plate. */
function grain(g: CanvasRenderingContext2D, w: number, h: number, seed: number, amount = 14) {
  const r = rng(seed);
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * amount;
    d[i] = d[i]! + n; d[i + 1] = d[i + 1]! + n; d[i + 2] = d[i + 2]! + n;
  }
  g.putImageData(img, 0, 0);
}

/** 01 · Window light on a plaster wall, a chair and a plant: hard light, long shadows. */
const windowLight: LabScene = {
  id: 'janela', subject: 0.38, source: 'procedural',
  paint(g, w, h) {
    const wall = g.createLinearGradient(0, 0, w, h);
    wall.addColorStop(0, '#2a211b'); wall.addColorStop(0.6, '#1a1411'); wall.addColorStop(1, '#0d0a09');
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    // floor
    const floor = g.createLinearGradient(0, h * 0.72, 0, h);
    floor.addColorStop(0, '#1d1512'); floor.addColorStop(1, '#0a0807');
    g.fillStyle = floor; g.fillRect(0, h * 0.72, w, h * 0.28);
    // window shafts: four panes projected diagonally
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const x0 = w * (0.18 + (i % 2) * 0.13), y0 = h * (0.12 + Math.floor(i / 2) * 0.24);
      g.beginPath();
      g.moveTo(x0, y0); g.lineTo(x0 + w * 0.11, y0 + h * 0.02); g.lineTo(x0 + w * 0.17, y0 + h * 0.22); g.lineTo(x0 + w * 0.05, y0 + h * 0.2);
      g.closePath();
      const sh = g.createLinearGradient(x0, y0, x0 + w * 0.17, y0 + h * 0.22);
      sh.addColorStop(0, 'rgba(255,214,160,0.55)'); sh.addColorStop(1, 'rgba(255,170,100,0.28)');
      g.fillStyle = sh; g.fill();
    }
    // floor patch of the same light
    g.beginPath();
    g.moveTo(w * 0.4, h * 0.78); g.lineTo(w * 0.72, h * 0.8); g.lineTo(w * 0.86, h * 0.98); g.lineTo(w * 0.46, h * 0.96); g.closePath();
    g.fillStyle = 'rgba(255,190,120,0.22)'; g.fill();
    glow(g, w * 0.3, h * 0.3, w * 0.4, '255,180,110', 0.12);
    g.restore();
    // chair (subject) silhouette, rim-lit
    g.fillStyle = '#060505';
    const cx = w * 0.6, cy = h * 0.5;
    g.fillRect(cx, cy, w * 0.012, h * 0.4);
    g.fillRect(cx + w * 0.11, cy + h * 0.16, w * 0.012, h * 0.24);
    g.fillRect(cx, cy + h * 0.2, w * 0.125, h * 0.03);
    g.fillRect(cx - w * 0.004, cy, w * 0.02, h * 0.22);
    g.fillStyle = 'rgba(255,200,140,0.5)';
    g.fillRect(cx - w * 0.004, cy, w * 0.003, h * 0.22);
    g.fillRect(cx, cy + h * 0.2, w * 0.125, h * 0.004);
    // plant: leaves as ellipses
    const r = rng(11);
    for (let i = 0; i < 26; i++) {
      g.save();
      g.translate(w * 0.84 + (r() - 0.5) * w * 0.08, h * 0.42 + r() * h * 0.22);
      g.rotate((r() - 0.5) * 2.4);
      g.fillStyle = `rgba(${20 + r() * 25},${28 + r() * 30},${16 + r() * 10},1)`;
      g.beginPath(); g.ellipse(0, 0, w * 0.03, h * 0.012, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.fillStyle = '#120d0b'; g.fillRect(w * 0.81, h * 0.64, w * 0.06, h * 0.1);
    vignette(g, w, h, 0.66);
    grain(g, w, h, 101);
  },
};

/** 02 · Night street: wet asphalt, lamp heads and 9-blade bokeh (same iris as chapter 02). */
const street: LabScene = {
  id: 'rua', subject: 0.72, source: 'procedural',
  paint(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#05060a'); sky.addColorStop(0.5, '#0d0b10'); sky.addColorStop(0.62, '#140d0b'); sky.addColorStop(1, '#050505');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // building blocks
    const r = rng(23);
    for (let i = 0; i < 14; i++) {
      const bx = (i / 14) * w + (r() - 0.5) * 40, bw = w * (0.05 + r() * 0.06), bh = h * (0.2 + r() * 0.3);
      g.fillStyle = `rgb(${8 + r() * 8},${8 + r() * 8},${12 + r() * 10})`;
      g.fillRect(bx, h * 0.58 - bh, bw, bh);
      for (let k = 0; k < 10; k++) {
        if (r() < 0.6) continue;
        g.fillStyle = `rgba(255,${170 + r() * 60},${90 + r() * 60},${0.25 + r() * 0.5})`;
        g.fillRect(bx + r() * (bw - 8), h * 0.58 - bh + r() * (bh - 10), 6, 8);
      }
    }
    // road with reflections
    g.fillStyle = '#07070a'; g.fillRect(0, h * 0.58, w, h * 0.42);
    g.save();
    g.globalCompositeOperation = 'lighter';
    const palette = ['255,196,140', '255,170,96', '182,31,44', '255,236,214', '120,150,190'];
    for (let i = 0; i < 110; i++) {
      const depth = r();
      const x = r() * w, y = h * (0.5 + (r() - 0.5) * 0.18);
      const size = Math.min(w, h) * (0.01 + depth ** 2.2 * 0.08);
      const col = palette[Math.floor(r() ** 1.5 * palette.length)]!;
      const a = 0.06 + (1 - depth) * 0.22;
      polygon(g, x, y, size);
      const gr = g.createRadialGradient(x, y, size * 0.1, x, y, size);
      gr.addColorStop(0, `rgba(${col},${a * 0.5})`); gr.addColorStop(0.82, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},${a * 0.2})`);
      g.fillStyle = gr; g.fill();
      // vertical streak reflection on the wet road
      const st = g.createLinearGradient(x, h * 0.6, x, h * 0.98);
      st.addColorStop(0, `rgba(${col},${a * 0.5})`); st.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = st; g.fillRect(x - size * 0.18, h * 0.6, size * 0.36, h * 0.38);
    }
    // the subject: a lamp post, sharp at its distance
    g.restore();
    g.fillStyle = '#030303'; g.fillRect(w * 0.31, h * 0.18, w * 0.008, h * 0.6);
    g.fillRect(w * 0.31, h * 0.18, w * 0.05, h * 0.01);
    g.save(); g.globalCompositeOperation = 'lighter';
    glow(g, w * 0.355, h * 0.2, w * 0.09, '255,190,120', 0.55);
    glow(g, w * 0.355, h * 0.2, w * 0.018, '255,240,220', 0.9);
    g.restore();
    vignette(g, w, h, 0.75);
    grain(g, w, h, 202, 16);
  },
};

/** 03 · Studio: seamless paper, a softbox, a stool under a single key light. */
const studio: LabScene = {
  id: 'estudio', subject: 0.5, source: 'procedural',
  paint(g, w, h) {
    g.fillStyle = '#0b0a0a'; g.fillRect(0, 0, w, h);
    // seamless sweep
    const sweep = g.createRadialGradient(w * 0.52, h * 0.55, 10, w * 0.52, h * 0.55, w * 0.55);
    sweep.addColorStop(0, '#4a4440'); sweep.addColorStop(0.5, '#231f1d'); sweep.addColorStop(1, '#0b0a0a');
    g.fillStyle = sweep; g.fillRect(w * 0.12, 0, w * 0.76, h);
    // floor curve shading
    const cyc = g.createLinearGradient(0, h * 0.6, 0, h);
    cyc.addColorStop(0, 'rgba(0,0,0,0)'); cyc.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = cyc; g.fillRect(w * 0.12, h * 0.6, w * 0.76, h * 0.4);
    // softbox, upper left, with stand
    g.save();
    g.translate(w * 0.17, h * 0.26); g.rotate(0.32);
    const sb = g.createLinearGradient(-w * 0.07, 0, w * 0.07, 0);
    sb.addColorStop(0, '#d9d4cc'); sb.addColorStop(0.5, '#fffaf1'); sb.addColorStop(1, '#cfc8be');
    g.fillStyle = sb; g.fillRect(-w * 0.07, -h * 0.13, w * 0.14, h * 0.26);
    g.strokeStyle = '#1a1716'; g.lineWidth = 10; g.strokeRect(-w * 0.07, -h * 0.13, w * 0.14, h * 0.26);
    g.restore();
    g.fillStyle = '#0a0909'; g.fillRect(w * 0.165, h * 0.38, 8, h * 0.55);
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, w * 0.24, h * 0.32, w * 0.32, '255,244,228', 0.2); g.restore();
    // stool (subject)
    const sx = w * 0.55, sy = h * 0.62;
    g.fillStyle = '#16110e';
    g.beginPath(); g.ellipse(sx, sy, w * 0.06, h * 0.022, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,230,200,0.35)';
    g.beginPath(); g.ellipse(sx - w * 0.01, sy - h * 0.004, w * 0.05, h * 0.012, 0, Math.PI, Math.PI * 2); g.fill();
    g.strokeStyle = '#0d0a09'; g.lineWidth = 9;
    for (const dx of [-0.045, 0.045, -0.015]) { g.beginPath(); g.moveTo(sx + w * dx * 0.8, sy); g.lineTo(sx + w * dx, sy + h * 0.25); g.stroke(); }
    // stool shadow away from the key
    g.fillStyle = 'rgba(0,0,0,0.4)';
    g.beginPath(); g.ellipse(sx + w * 0.07, sy + h * 0.26, w * 0.09, h * 0.02, 0, 0, Math.PI * 2); g.fill();
    vignette(g, w, h, 0.6);
    grain(g, w, h, 303, 12);
  },
};

/** 04 · The photographer's table: dark wood, white-bordered prints, a loupe. Closes the circle. */
const table: LabScene = {
  id: 'mesa', subject: 0.2, source: 'procedural',
  paint(g, w, h) {
    const r = rng(47);
    g.fillStyle = '#1b0f09'; g.fillRect(0, 0, w, h);
    // wood grain: long warped strokes
    for (let i = 0; i < 260; i++) {
      const y = r() * h, amp = 6 + r() * 18, a = 0.04 + r() * 0.08;
      g.strokeStyle = r() < 0.5 ? `rgba(90,48,24,${a})` : `rgba(10,5,3,${a * 1.4})`;
      g.lineWidth = 1 + r() * 4;
      g.beginPath();
      for (let x = 0; x <= w; x += 40) g.lineTo(x, y + Math.sin(x / (120 + i) + i) * amp);
      g.stroke();
    }
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, w * 0.42, h * 0.35, w * 0.55, '255,170,90', 0.16); g.restore();
    // prints (subject): white borders, dark images, soft shadows
    const prints = [[0.3, 0.34, -0.12], [0.52, 0.5, 0.06], [0.7, 0.3, 0.18], [0.42, 0.7, -0.04]] as const;
    for (const [px, py, rot] of prints) {
      g.save();
      g.translate(w * px, h * py); g.rotate(rot);
      g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(-w * 0.085 + 10, -h * 0.1 + 14, w * 0.17, h * 0.2);
      g.fillStyle = '#ece6da'; g.fillRect(-w * 0.085, -h * 0.1, w * 0.17, h * 0.2);
      const im = g.createLinearGradient(0, -h * 0.085, 0, h * 0.085);
      im.addColorStop(0, `rgb(${40 + r() * 40},${30 + r() * 30},${26 + r() * 20})`); im.addColorStop(1, '#0d0b0a');
      g.fillStyle = im; g.fillRect(-w * 0.075, -h * 0.085, w * 0.15, h * 0.17);
      g.restore();
    }
    // loupe
    g.save();
    g.translate(w * 0.8, h * 0.68);
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(12, 16, w * 0.06, w * 0.06, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8a8178'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, w * 0.055, 0, Math.PI * 2); g.stroke();
    const lens = g.createRadialGradient(-w * 0.02, -w * 0.02, 4, 0, 0, w * 0.05);
    lens.addColorStop(0, 'rgba(255,240,220,0.35)'); lens.addColorStop(1, 'rgba(255,240,220,0.04)');
    g.fillStyle = lens; g.beginPath(); g.arc(0, 0, w * 0.05, 0, Math.PI * 2); g.fill();
    g.restore();
    vignette(g, w, h, 0.62);
    grain(g, w, h, 404, 14);
  },
};

export const LAB_SCENES: readonly LabScene[] = [windowLight, street, studio, table];

/** Paint every plate, yielding between scenes so the loader reports real progress. */
let painted: HTMLCanvasElement[] | null = null;

export async function preparePlates(onProgress: (done: number, total: number) => void, signal?: AbortSignal): Promise<HTMLCanvasElement[]> {
  // plates are read-only once painted: the ritual and the wall share one set per page
  if (painted) { onProgress(painted.length, painted.length); return painted; }
  const out: HTMLCanvasElement[] = [];
  for (const scene of LAB_SCENES) {
    if (signal?.aborted) throw new DOMException('aborted', 'AbortError');
    const c = document.createElement('canvas');
    c.width = PLATE_W; c.height = PLATE_H;
    // CPU-backed: the grain pass reads pixels back; on a GPU canvas that stalls the shared GPU process
    const g = c.getContext('2d', { willReadFrequently: true });
    if (g) scene.paint(g, PLATE_W, PLATE_H);
    out.push(c);
    onProgress(out.length, LAB_SCENES.length);
    await new Promise((r) => setTimeout(r, 0));
  }
  painted = out;
  return out;
}
