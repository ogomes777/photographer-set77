/**
 * Tiny 2D physics for the closing chapter: film canisters (drawn as own vector shapes) fall, collide as
 * circles, and settle on the floor. Fixed-step integration, deterministic for a given seed. No library.
 */
export interface Body { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number }

export function spawn(count: number, width: number, seed = 77): Body[] {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const r = Math.max(22, Math.min(42, width / 16));
  return Array.from({ length: count }, (_, i) => ({
    x: r + rnd() * Math.max(1, width - 2 * r),
    y: -r - i * r * 2.4 - rnd() * r * 2,
    vx: (rnd() - 0.5) * 0.3,
    vy: 0,
    r: r * (0.85 + rnd() * 0.3),
    a: rnd() * Math.PI * 2,
    va: 0,
  }));
}

const G = 0.0024; // px/ms²
const STEP = 1000 / 120;

/** Advance by dt ms (fixed internal step). Returns kinetic energy so the caller can stop the loop when settled. */
export function step(bodies: Body[], dt: number, width: number, floor: number): number {
  let energy = 0;
  for (let t = 0; t < dt; t += STEP) {
    const h = Math.min(STEP, dt - t);
    for (const b of bodies) {
      b.vy += G * h;
      b.x += b.vx * h; b.y += b.vy * h; b.a += b.va * h;
      if (b.y + b.r > floor) { b.y = floor - b.r; b.vy *= -0.32; b.vx *= 0.9; b.va = b.vx / b.r; if (Math.abs(b.vy) < 0.02) b.vy = 0; }
      if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.5; }
      if (b.x + b.r > width) { b.x = width - b.r; b.vx = -Math.abs(b.vx) * 0.5; }
    }
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i]!, b = bodies[j]!;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
      if (d === 0 || d >= min) continue;
      const nx = dx / d, ny = dy / d, push = (min - d) / 2;
      a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) {
        const j2 = -rel * 0.6;
        a.vx -= j2 * nx; a.vy -= j2 * ny; b.vx += j2 * nx; b.vy += j2 * ny;
        a.va = a.vx / a.r; b.va = b.vx / b.r;
      }
    }
  }
  for (const b of bodies) energy += b.vx * b.vx + b.vy * b.vy;
  return energy;
}

/** Push bodies near (x, y) away — pointer nudge, bounded so nothing leaves the stage. */
export function nudge(bodies: Body[], x: number, y: number, radius = 90): boolean {
  let hit = false;
  for (const b of bodies) {
    const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy);
    if (d > radius || d === 0) continue;
    const f = (1 - d / radius) * 0.6;
    b.vx += (dx / d) * f; b.vy += (dy / d) * f - 0.25 * f;
    hit = true;
  }
  return hit;
}
