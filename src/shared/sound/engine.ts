/**
 * Own sound design, synthesised with Web Audio (no samples, no downloads). Lazy chunk, created on the
 * visitor's click. Everything routes through one master gain with a soft compressor; turning sound off
 * ramps the master to silence and suspends the context.
 *
 *  - room:      a quiet bed of filtered brown noise and a low 55 Hz tone with a slow breath (the darkroom).
 *  - transport: band-passed grain whose level follows the guided film's speed (film moving through a gate).
 *  - advance:   a ratchet click (lever wind) — short high-passed noise tick and a tiny pitched knock.
 *  - shutter:   two-part mechanical shutter (curtain open/close) with a low body thump.
 *  - load:      cassette into the camera: soft knock plus a short wind.
 *  - develop:   darkroom — the bed darkens and a slow liquid wash breathes in.
 *  - ready:     two soft sine tones (prints ready).
 *  - chapter / dive: a filtered noise sweep (air moving through the lens).
 */
import type { Cue } from './cues.ts';

type Scene = 'film' | 'darkroom' | 'quiet';

function noiseBuffer(ctx: AudioContext, seconds: number, brown = false): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0, seed = 0x9e3779b9;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) / 4294967296) * 2 - 1; };
  for (let i = 0; i < len; i++) {
    const w = rnd();
    if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return buf;
}

export function createEngine() {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx({ latencyHint: 'interactive' });
  const master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
  master.connect(comp).connect(ctx.destination);

  const white = noiseBuffer(ctx, 2);
  const brown = noiseBuffer(ctx, 4, true);
  const loop = (buf: AudioBuffer) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };
  const now = () => ctx.currentTime;
  const ramp = (p: AudioParam, v: number, t = 0.4) => { p.cancelScheduledValues(now()); p.setTargetAtTime(v, now(), t / 3); };

  // room bed
  const roomGain = ctx.createGain(); roomGain.gain.value = 0.0;
  const roomLp = ctx.createBiquadFilter(); roomLp.type = 'lowpass'; roomLp.frequency.value = 420;
  loop(brown).connect(roomLp).connect(roomGain).connect(master);
  const hum = ctx.createOscillator(); hum.type = 'sine'; hum.frequency.value = 55;
  const humGain = ctx.createGain(); humGain.gain.value = 0.012;
  const breath = ctx.createOscillator(); breath.frequency.value = 0.07;
  const breathDepth = ctx.createGain(); breathDepth.gain.value = 0.008;
  breath.connect(breathDepth).connect(humGain.gain);
  hum.connect(humGain).connect(roomGain);
  hum.start(); breath.start();

  // transport grain (level follows film speed)
  const tGain = ctx.createGain(); tGain.gain.value = 0;
  const tBp = ctx.createBiquadFilter(); tBp.type = 'bandpass'; tBp.frequency.value = 2400; tBp.Q.value = 0.9;
  loop(white).connect(tBp).connect(tGain).connect(master);

  // darkroom wash
  const washGain = ctx.createGain(); washGain.gain.value = 0;
  const washLp = ctx.createBiquadFilter(); washLp.type = 'lowpass'; washLp.frequency.value = 700;
  const washLfo = ctx.createOscillator(); washLfo.frequency.value = 0.18;
  const washDepth = ctx.createGain(); washDepth.gain.value = 260;
  washLfo.connect(washDepth).connect(washLp.frequency); washLfo.start();
  loop(brown).connect(washLp).connect(washGain).connect(master);

  /** one-shot noise burst through a filter with an envelope */
  const burst = (at: number, dur: number, type: BiquadFilterType, freq: number, gain: number, q = 0.7) => {
    const s = ctx.createBufferSource(); s.buffer = white;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f).connect(g).connect(master);
    s.start(at, Math.random() * 1.5); s.stop(at + dur + 0.02);
  };
  /** one-shot pitched knock */
  const knock = (at: number, freq: number, dur: number, gain: number, type: OscillatorType = 'sine', drop = 0.5) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, at); o.frequency.exponentialRampToValueAtTime(freq * drop, at + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(master); o.start(at); o.stop(at + dur + 0.02);
  };
  const sweep = (up: boolean, dur: number, gain: number) => {
    const at = now();
    const s = ctx.createBufferSource(); s.buffer = white;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.6;
    f.frequency.setValueAtTime(up ? 300 : 3200, at); f.frequency.exponentialRampToValueAtTime(up ? 3200 : 300, at + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + dur * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f).connect(g).connect(master); s.start(at); s.stop(at + dur + 0.05);
  };

  let on = false, lastTick = 0, scn: Scene = 'film';
  const applyScene = () => {
    ramp(roomGain.gain, scn === 'quiet' ? 0.02 : scn === 'darkroom' ? 0.05 : 0.035, 1.2);
    ramp(roomLp.frequency, scn === 'darkroom' ? 260 : 420, 1.2);
    ramp(washGain.gain, scn === 'darkroom' ? 0.05 : 0, 1.6);
  };

  return {
    get running() { return on && ctx.state === 'running'; },
    setOn(next: boolean) {
      on = next;
      if (next) { void ctx.resume(); ramp(master.gain, 0.9, 0.6); applyScene(); }
      else { ramp(master.gain, 0, 0.25); ramp(tGain.gain, 0, 0.1); window.setTimeout(() => { if (!on) void ctx.suspend(); }, 400); }
    },
    scene(kind: Scene) { scn = kind; if (on) applyScene(); },
    motion(speed: number) {
      if (!on) return;
      const v = Math.min(1, Math.abs(speed) / 1.4);
      tGain.gain.setTargetAtTime(0.03 * v * v, now(), 0.05);
      tBp.frequency.setTargetAtTime(1800 + 1400 * v, now(), 0.08);
    },
    cue(c: Cue) {
      if (!on || ctx.state !== 'running') return;
      const at = now() + 0.005;
      switch (c) {
        case 'advance':
          if (at - lastTick < 0.045) return; // a ratchet, not a buzz
          lastTick = at;
          burst(at, 0.025, 'highpass', 3800, 0.16);
          knock(at, 900, 0.03, 0.05, 'triangle', 0.7);
          break;
        case 'shutter':
          burst(at, 0.035, 'highpass', 2600, 0.5);
          knock(at, 140, 0.09, 0.32, 'sine', 0.55);
          burst(at + 0.055, 0.03, 'highpass', 3400, 0.35);
          knock(at + 0.055, 220, 0.05, 0.12, 'triangle', 0.6);
          break;
        case 'load':
          knock(at, 110, 0.12, 0.3, 'sine', 0.6);
          burst(at, 0.05, 'bandpass', 1200, 0.2, 2);
          for (let i = 1; i <= 5; i++) { burst(at + 0.12 + i * 0.06, 0.02, 'highpass', 3600, 0.12); }
          break;
        case 'develop':
          sweep(false, 1.6, 0.12);
          break;
        case 'ready':
          knock(at, 660, 0.9, 0.06, 'sine', 0.999);
          knock(at + 0.16, 990, 1.1, 0.045, 'sine', 0.999);
          break;
        case 'chapter':
          sweep(true, 0.9, 0.07);
          break;
        case 'dive':
          sweep(true, 1.4, 0.1);
          knock(at + 1.1, 70, 0.5, 0.18, 'sine', 0.5);
          break;
      }
    },
  };
}
