/**
 * Chapter "A câmera" — pure timeline (KINORIA study C3: camera details, rows, inline image, dive into the lens).
 * One progress 0..1 → model pose, camera dolly, copy reveals, fade to black. Reversible by construction.
 */
import { cubicInOut, lerp, range } from '../../shared/motion/motion.ts';

export interface CameraState {
  rotY: number; rotX: number; modelZ: number; camZ: number; camY: number;
  sentence: number; rows: number[]; black: number;
  /** 0..1: how far the frame makes room for the detail rows (model slides aside, then recentres to face). */
  side: number;
}

export function cameraState(p: number, rowCount = 4): CameraState {
  const enter = cubicInOut(range(p, 0, 0.22));
  const turn = cubicInOut(range(p, 0.22, 0.68));
  const face = cubicInOut(range(p, 0.68, 0.84));
  const dive = cubicInOut(range(p, 0.82, 1));
  const rotY = lerp(lerp(lerp(-1.1, -0.45, enter), 0.95, turn), 0, face);
  const rotX = lerp(0.32, 0.12, enter) - 0.12 * face;
  const rows = Array.from({ length: rowCount }, (_, i) => range(p, 0.26 + i * 0.08, 0.32 + i * 0.08) * (1 - range(p, 0.66, 0.74)));
  return {
    rotY, rotX,
    modelZ: lerp(-2.4, 0, enter),
    // the dolly ends inside the front element: the lens becomes the viewfinder of the next chapter
    camZ: lerp(3.1, 0.55, dive),
    camY: lerp(0.15, 0, face),
    sentence: range(p, 0.04, 0.12) * (1 - range(p, 0.24, 0.3)),
    rows,
    black: range(p, 0.9, 1),
    side: cubicInOut(range(p, 0.2, 0.3)) * (1 - cubicInOut(range(p, 0.66, 0.76))),
  };
}
