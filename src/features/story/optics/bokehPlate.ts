/**
 * Procedural bokeh study — an authored generative image (not a photograph, not portfolio).
 * Out-of-focus highlights are drawn as 9-sided polygons, the shape a 9-blade iris projects,
 * so the plate is optically continuous with the lens the visitor just travelled through.
 */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const PALETTE = ['255,196,140', '255,170,96', '182,31,44', '255,236,214', '214,120,64', '120,150,190'];

export function paintBokeh(canvas: HTMLCanvasElement, seed = 77) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  if (!g) return;
  const r = rng(seed);
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#060607');
  bg.addColorStop(0.55, '#140d0b');
  bg.addColorStop(1, '#070708');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter';
  const unit = Math.min(w, h);
  const count = 130;
  for (let i = 0; i < count; i++) {
    const depth = r();
    const size = unit * (0.012 + depth ** 2.2 * 0.11);
    // highlights cluster along a horizon band, like a street at night
    const x = r() * w;
    const y = h * (0.35 + (r() - 0.5) * 0.45 * (0.4 + depth));
    const col = PALETTE[Math.floor(r() ** 1.6 * PALETTE.length)]!;
    const alpha = 0.05 + (1 - depth) * 0.22;
    const rot = 0.21;
    g.beginPath();
    for (let k = 0; k < 9; k++) {
      const a = rot + (k / 9) * Math.PI * 2;
      const px = x + Math.cos(a) * size, py = y + Math.sin(a) * size;
      if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    const grad = g.createRadialGradient(x, y, size * 0.1, x, y, size);
    grad.addColorStop(0, `rgba(${col},${alpha * 0.55})`);
    grad.addColorStop(0.82, `rgba(${col},${alpha})`); // brighter rim: classic bokeh "onion ring"
    grad.addColorStop(1, `rgba(${col},${alpha * 0.2})`);
    g.fillStyle = grad;
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  const vig = g.createRadialGradient(w / 2, h / 2, unit * 0.2, w / 2, h / 2, Math.hypot(w, h) * 0.62);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.72)');
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);
}
