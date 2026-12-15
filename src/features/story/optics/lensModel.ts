/**
 * Procedural lens model — original geometry authored for PHOTOGRAPHER SET (no third-party mesh).
 * Optical layout is a plausible fast-normal design (7 elements / 5 groups + 9-blade iris);
 * it is a visual model, not an optical simulation (see docs/audit/SHADER_RESEARCH.md).
 * Axis: +Z points toward the viewer (front of the lens).
 */
import * as THREE from 'three';

export interface ElementSpec {
  name: string;
  radius: number; // clear aperture radius
  z: number; // assembled axial position (front vertex region)
  t: number; // edge thickness
  front: number; // front sag (+ convex, - concave)
  back: number; // back sag (+ convex toward -Z, - concave)
  group: number;
}
export const ELEMENTS: ElementSpec[] = [
  { name: 'E1', radius: 1.0, z: -0.1, t: 0.06, front: 0.2, back: -0.02, group: 0 },
  { name: 'E2', radius: 0.9, z: -0.48, t: 0.05, front: 0.14, back: 0.06, group: 0 },
  { name: 'E3', radius: 0.8, z: -0.82, t: 0.12, front: -0.08, back: -0.1, group: 1 },
  { name: 'E4', radius: 0.74, z: -1.52, t: 0.1, front: -0.09, back: -0.04, group: 2 },
  { name: 'E5', radius: 0.74, z: -1.78, t: 0.05, front: 0.1, back: 0.1, group: 2 },
  { name: 'E6', radius: 0.7, z: -2.08, t: 0.05, front: 0.05, back: 0.09, group: 3 },
  { name: 'E7', radius: 0.6, z: -2.36, t: 0.05, front: 0.06, back: 0.02, group: 4 },
];
export const IRIS_Z = -1.2;
/** Exploded axial spacing (REF-014 / REF-015 mechanism, own layout). */
export const explodedZ = (z: number) => z * 2.65 + 1.9;
export const IRIS_EXPLODED_Z = explodedZ(IRIS_Z);

/** Lathe profile of a lens with parabolic sags; revolved around Y then turned to the Z axis. */
export function lensGeometry(e: ElementSpec, segments = 128): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const n = 28;
  const a = e.radius;
  for (let i = 0; i <= n; i++) {
    const r = (i / n) * a;
    pts.push(new THREE.Vector2(r, e.t / 2 + e.front * (1 - (r / a) ** 2)));
  }
  for (let i = n; i >= 0; i--) {
    const r = (i / n) * a;
    pts.push(new THREE.Vector2(r, -e.t / 2 - e.back * (1 - (r / a) ** 2)));
  }
  // LatheGeometry needs x>0 except on the axis: nudge the axis points.
  pts[0]!.x = 1e-4;
  pts[pts.length - 1]!.x = 1e-4;
  const g = new THREE.LatheGeometry(pts.reverse(), segments);
  g.rotateX(Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

/** Hollow stepped barrel built from a polyline profile (outer surface then inner surface). */
export function barrelGeometry(profile: [number, number][], segments = 160): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), segments);
  g.rotateX(Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

/** Cylinder with longitudinal knurling (alternating radius) — focus ring grip. */
export function knurledRing(radius: number, depth: number, length: number, ridges = 96): THREE.BufferGeometry {
  const seg = ridges * 4;
  const g = new THREE.CylinderGeometry(radius, radius, length, seg, 1, true);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const k = Math.round(((ang + Math.PI) / (2 * Math.PI)) * seg) % 4;
    const r = radius + (k === 1 || k === 2 ? depth : 0);
    pos.setXYZ(i, Math.cos(ang) * r, pos.getY(i), Math.sin(ang) * r);
  }
  g.rotateX(Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

/** 9-blade iris: an annulus whose hole is a rotated 9-gon; seams drawn as curved lines. */
export function irisGeometry(outer: number, open: number, blades = 9): { plate: THREE.BufferGeometry; seams: THREE.BufferGeometry } {
  const inner = THREE.MathUtils.clamp(open, 0.04, 0.98) * outer * 0.96;
  const twist = (1 - open) * 0.6;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  for (let k = 0; k <= blades; k++) {
    const a = (k / blades) * Math.PI * 2 + twist;
    const x = Math.cos(a) * inner, y = Math.sin(a) * inner;
    if (k === 0) hole.moveTo(x, y); else hole.lineTo(x, y);
  }
  shape.holes.push(hole);
  const plate = new THREE.ShapeGeometry(shape, 64);
  const seamPts: number[] = [];
  for (let k = 0; k < blades; k++) {
    const a0 = (k / blades) * Math.PI * 2 + twist;
    const steps = 14;
    for (let s = 0; s < steps; s++) {
      const f0 = s / steps, f1 = (s + 1) / steps;
      const p = (f: number) => {
        const r = inner + (outer - inner) * f;
        const a = a0 + f * 1.15; // blade edge sweeps tangentially toward the ring
        return [Math.cos(a) * r, Math.sin(a) * r, 0.002];
      };
      seamPts.push(...p(f0), ...p(f1));
    }
  }
  const seams = new THREE.BufferGeometry();
  seams.setAttribute('position', new THREE.Float32BufferAttribute(seamPts, 3));
  return { plate, seams };
}

/** Engraved name ring drawn in polar layout on a square canvas (planar UVs of RingGeometry). */
export function engravingTexture(outer: number, textRadius: number, label: string, size = 1024): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0d0d10';
  ctx.fillRect(0, 0, size, size);
  const cx = size / 2;
  const rPx = (textRadius / outer) * (size / 2);
  ctx.font = `${Math.round(size * 0.022)}px "Archivo Variable", system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const chars = [...label];
  const step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => {
    const a = -Math.PI / 2 + i * step;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * rPx, cx + Math.sin(a) * rPx);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = ch === '●' ? '#b61f2c' : 'rgba(239,237,232,0.62)';
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
