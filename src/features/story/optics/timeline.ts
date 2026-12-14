/**
 * Optical film timeline — single normalised progress p (0..1) → deterministic scene state.
 * Segment boundaries follow docs/01-STORYBOARD.md ("Timeline técnica do primeiro arco").
 * Pure function: the same p always yields the same state, so reverse scrubbing never
 * duplicates or skips states (QA: "continuidade ao scroll reverso").
 */
import { clamp, cubicInOut, glide, lerp, range } from '../../../shared/motion/motion.ts';

export interface OpticalState {
  /** 0 assembled → 1 fully exploded along the optical axis */
  explode: number;
  /** 0..1 how far the light beam has travelled through the elements */
  beam: number;
  /** beam intensity envelope */
  beamGain: number;
  /** iris opening 0 (closed) .. 1 (wide open) */
  iris: number;
  /** camera orbit (radians) around Y, 0 = front view */
  azimuth: number;
  elevation: number;
  /** camera distance in lens-radius units, before aspect correction */
  distance: number;
  /** barrel shell visibility 1 solid → 0 ghosted */
  barrel: number;
  /** DOM copy envelopes */
  heroCopy: number;
  lightCopy: number;
  /** lens portal mask 0 → 1 (storyboard .74–.90) */
  portal: number;
  /** canvas fade-out once the photograph owns the frame */
  canvasOpacity: number;
  plateCopy: number;
}

export const SEGMENTS = {
  entry: [0, 0.1],
  approach: [0.1, 0.24],
  reveal: [0.24, 0.46],
  light: [0.46, 0.6],
  return: [0.6, 0.74],
  portal: [0.74, 0.9],
  handoff: [0.9, 1],
} as const;

export function opticalState(pIn: number): OpticalState {
  const p = clamp(pIn);
  const approach = cubicInOut(range(p, 0.1, 0.24));
  const reveal = glide(range(p, 0.24, 0.46));
  const back = cubicInOut(range(p, 0.6, 0.74));
  const explode = clamp(reveal - back);
  const beamRun = range(p, 0.44, 0.58);
  const beamFade = 1 - range(p, 0.6, 0.66);
  // iris breathes during the light hold: wide → f/8 → back to wide (REF-016 mechanism, own timing)
  const irisClose = Math.sin(Math.PI * range(p, 0.47, 0.6));
  const portal = cubicInOut(range(p, 0.74, 0.9));
  // orbit: -0.22 → +0.28 (approach) → +1.0 (side 3/4, exploded) → 0 (front, centred for the portal)
  const azimuth = lerp(-0.22, 0.28, approach) + lerp(0, 0.72, reveal) - lerp(0, 1.0, back);
  return {
    explode,
    beam: beamRun,
    beamGain: Math.min(range(p, 0.44, 0.47), beamFade),
    iris: lerp(0.92, 0.32, irisClose),
    azimuth,
    elevation: lerp(0.1, 0.18, approach) - lerp(0, 0.18, back),
    distance: lerp(8.6, 6.4, approach) + lerp(0, 3.4, explode) - lerp(0, 1.6, back) - lerp(0, 2.3, portal),
    barrel: 1 - 0.86 * explode,
    heroCopy: 1 - range(p, 0.08, 0.2),
    lightCopy: Math.min(range(p, 0.27, 0.32), 1 - range(p, 0.58, 0.64)),
    portal,
    canvasOpacity: 1 - range(p, 0.88, 0.94),
    plateCopy: range(p, 0.86, 0.93),
  };
}
