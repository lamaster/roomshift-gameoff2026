import * as T from 'three';
import { vec } from './geometry';
import { random } from './materials';
export type PostalSound =
  | 'grip'
  | 'ratchet'
  | 'seat'
  | 'seal'
  | 'break'
  | 'charge'
  | 'launch'
  | 'collar'
  | 'arrival';
type PartialTone = readonly [number, number, number, number, number, OscillatorType?];
type AirStrike = readonly [number, number, number, number, number, number];
type PostalVoice = { modes: readonly PartialTone[]; air?: AirStrike };
const postalVoices: Record<PostalSound, PostalVoice> = {
  grip: {
    modes: [
      [245, 192, 0.061, 0.086, 0, 'triangle'],
      [1170, 1104, 0.043, 0.043, 0.012]
    ],
    air: [1200, 780, 0.067, 0.085, 0, 1]
  },
  ratchet: {
    modes: [
      [847, 488, 0.03, 0.092, 0, 'triangle'],
      [2112, 1690, 0.034, 0.047, 0.014]
    ],
    air: [2700, 1830, 0.039, 0.15, 0, 1.2]
  },
  seat: {
    modes: [
      [156, 98, 0.135, 0.2, 0, 'triangle'],
      [658, 618, 0.107, 0.073, 0.008],
      [1290, 1156, 0.064, 0.039, 0.022]
    ],
    air: [2120, 620, 0.11, 0.21, 0, 1.1]
  },
  seal: {
    modes: [
      [119, 138, 0.21, 0.2, 0],
      [398, 355, 0.17, 0.12, 0.012],
      [802, 753, 0.096, 0.048, 0.031]
    ],
    air: [630, 1510, 0.2, 0.19, 0.014, 1.4]
  },
  break: {
    modes: [
      [176, 97, 0.1, 0.16, 0, 'triangle'],
      [512, 355, 0.085, 0.075, 0.016]
    ],
    air: [2600, 1240, 0.19, 0.26, 0.016, 1.05]
  },
  charge: {
    modes: [
      [73, 114, 0.36, 0.13, 0],
      [249, 396, 0.24, 0.037, 0.055]
    ],
    air: [390, 1410, 0.32, 0.19, 0, 1.8]
  },
  launch: {
    modes: [
      [112, 47, 0.31, 0.36, 0],
      [225, 135, 0.17, 0.12, 0.013, 'triangle'],
      [462, 291, 0.16, 0.073, 0.026]
    ],
    air: [2010, 550, 0.47, 0.39, 0, 0.85]
  },
  collar: {
    modes: [
      [385, 281, 0.091, 0.11, 0, 'triangle'],
      [894, 781, 0.073, 0.047, 0.02]
    ],
    air: [1630, 900, 0.075, 0.102, 0, 1.3]
  },
  arrival: {
    modes: [
      [106, 49, 0.23, 0.28, 0, 'triangle'],
      [258, 202, 0.15, 0.1, 0.015],
      [742, 740, 0.83, 0.18, 0.065],
      [1852, 1847, 0.46, 0.063, 0.065],
      [2745, 2738, 0.24, 0.032, 0.066]
    ],
    air: [1440, 480, 0.23, 0.28, 0, 0.86]
  }
};
type PostalRoll = {
  source: AudioBufferSourceNode;
  band: BiquadFilterNode;
  level: GainNode;
  stereo: StereoPannerNode | null;
  lastUpdate: number;
};
export class Sound {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  grind: GainNode | null = null;
  rasp: BiquadFilterNode | null = null;
  hum: GainNode | null = null;
  noise: AudioBuffer | null = null;
  enabled = true;
  lastDrive = -1;
  lastSoundUpdate = -1;
  private airNoise: AudioBuffer | null = null;
  private carriage: PostalRoll | null = null;
  private recentGrip = -1;
  private recentTooth = -1;
  private recentSeat = -1;
  private currentMetal = 0;
  private dryAir(ctx: AudioContext) {
    if (this.airNoise) return this.airNoise;
    const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.91), ctx.sampleRate);
    const samples = noise.getChannelData(0),
      rng = random(23789);
    let low = 0;
    for (let i = 0; i < samples.length; i++) {
      const white = rng() * 2 - 1;
      low = 0.76 * low + 0.24 * white;
      samples[i] = white * 0.58 + low;
    }
    this.airNoise = noise;
    return noise;
  }
  postal(kind: PostalSound, pan: number, strength = 1) {
    const c = this.ctx,
      master = this.master;
    if (!c || !master || !this.enabled) return;
    const now = c.currentTime;
    if (kind === 'ratchet') {
      if (now - this.recentTooth < 0.062) return;
      this.recentTooth = now;
    } else if (kind === 'grip') {
      if (now - this.recentGrip < 0.065) return;
      this.recentGrip = now;
    } else if (kind === 'seat' || kind === 'break' || kind === 'seal') {
      if (now - this.recentSeat < 0.057) return;
      this.recentSeat = now;
    }
    const voice = postalVoices[kind],
      output = c.createGain();
    const balance = c.createStereoPanner?.();
    const variance = 0.973 + (0.052 * ((this.currentMetal++ * 17) % 11)) / 10;
    output.gain.value = Math.max(0, Math.min(1.16, strength));
    if (balance) {
      balance.pan.value = Math.max(-0.92, Math.min(0.92, pan));
      output.connect(balance).connect(master);
    } else output.connect(master);
    let voices = voice.modes.length + (voice.air ? 1 : 0);
    const done = () => {
      if (!--voices) {
        output.disconnect();
        balance?.disconnect();
      }
    };
    for (const [from, to, duration, volume, delay, wave] of voice.modes) {
      const at = now + delay,
        o = c.createOscillator(),
        level = c.createGain();
      o.type = wave ?? 'sine';
      o.frequency.setValueAtTime(from * variance, at);
      o.frequency.exponentialRampToValueAtTime(to * variance, at + duration);
      level.gain.setValueAtTime(0.0001, at);
      level.gain.exponentialRampToValueAtTime(volume, at + 0.004);
      level.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      o.connect(level).connect(output);
      o.onended = () => {
        o.disconnect();
        level.disconnect();
        done();
      };
      o.start(at);
      o.stop(at + duration + 0.009);
    }
    if (voice.air) {
      const [from, to, duration, volume, delay, q] = voice.air;
      const at = now + delay,
        source = c.createBufferSource(),
        band = c.createBiquadFilter(),
        level = c.createGain();
      source.buffer = this.dryAir(c);
      band.type = 'bandpass';
      band.Q.value = q;
      band.frequency.setValueAtTime(from, at);
      band.frequency.exponentialRampToValueAtTime(to, at + duration);
      level.gain.setValueAtTime(0.0001, at);
      level.gain.exponentialRampToValueAtTime(volume, at + 0.009);
      level.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      source.connect(band).connect(level).connect(output);
      source.onended = () => {
        source.disconnect();
        band.disconnect();
        level.disconnect();
        done();
      };
      source.start(at, (0.011 * this.currentMetal) % 0.34);
      source.stop(at + duration + 0.01);
    }
  }
  postTravel(pan: number, speed: number, distance: number) {
    const c = this.ctx,
      master = this.master;
    if (!c || !master || !this.enabled || speed < 0.006) {
      this.stopPostTravel();
      return;
    }
    const now = c.currentTime;
    let roll = this.carriage;
    if (!roll) {
      const source = c.createBufferSource(),
        band = c.createBiquadFilter(),
        level = c.createGain(),
        stereo = c.createStereoPanner?.() ?? null;
      source.buffer = this.dryAir(c);
      source.loop = true;
      band.type = 'bandpass';
      band.Q.value = 1.4;
      level.gain.value = 0.0001;
      source.connect(band).connect(level);
      if (stereo) level.connect(stereo).connect(master);
      else level.connect(master);
      source.start();
      roll = this.carriage = { source, band, level, stereo, lastUpdate: -1 };
    }
    if (now - roll.lastUpdate < 0.035) return;
    roll.lastUpdate = now;
    const tread = 0.69 + 0.31 * Math.sin(distance * 24),
      v = Math.min(1, speed * 0.24);
    roll.level.gain.setTargetAtTime(0.061 * v * tread, now, 0.034);
    roll.band.frequency.setTargetAtTime(370 + v * 730 + 85 * Math.sin(distance * 3.7), now, 0.045);
    roll.source.playbackRate.setTargetAtTime(0.74 + 0.42 * v, now, 0.08);
    roll.stereo?.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, pan)), now, 0.05);
  }
  stopPostTravel() {
    const roll = this.carriage,
      ctx = this.ctx;
    if (!roll || !ctx) return;
    this.carriage = null;
    const t = ctx.currentTime;
    roll.level.gain.cancelScheduledValues(t);
    roll.level.gain.setTargetAtTime(0.0001, t, 0.018);
    roll.source.onended = () => {
      roll.source.disconnect();
      roll.band.disconnect();
      roll.level.disconnect();
      roll.stereo?.disconnect();
    };
    roll.source.stop(t + 0.09);
  }
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      const ctx: AudioContext = (this.ctx = new AC());
      this.master = ctx.createGain();
      this.master.gain.value = this.enabled ? 0.45 : 0;
      this.master.connect(ctx.destination);
      const length = (ctx.sampleRate * 2.25) | 0,
        n = (this.noise = ctx.createBuffer(1, length, ctx.sampleRate)),
        arr = n.getChannelData(0),
        rng = random(4261);
      let brown = 0;
      for (let i = 0; i < length; i++) {
        brown = (brown + 0.15 * (rng() * 2 - 1)) / 1.075;
        arr[i] = brown * 2.7;
      }
      const loop = ctx.createBufferSource();
      loop.buffer = n;
      loop.loop = true;
      const filter = (this.rasp = ctx.createBiquadFilter());
      filter.type = 'bandpass';
      filter.Q.value = 1.5;
      filter.frequency.value = 420;
      const g = (this.grind = ctx.createGain());
      g.gain.value = 0.00001;
      loop.connect(filter).connect(g).connect(this.master);
      loop.start();
      const h = (this.hum = ctx.createGain());
      h.gain.value = 0.00001;
      h.connect(this.master);
      for (const f of [48.6, 73.1, 97.8]) {
        const o = ctx.createOscillator();
        o.frequency.value = f;
        o.type = 'sine';
        o.connect(h);
        o.start();
      }
    } catch {
      this.ctx = null;
    }
  }
  setting(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) this.stopPostTravel();
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(enabled ? 0.45 : 0, this.ctx.currentTime, 0.06);
  }
  motion(speed: number) {
    if (!this.ctx || !this.grind || !this.hum || !this.rasp) return;
    const t = this.ctx.currentTime,
      v = Math.min(1, speed * 0.68);
    if (v < 0.002 && this.lastDrive === 0) return;
    if (v >= 0.002 && t - this.lastSoundUpdate < 0.026) return;
    this.lastDrive = v < 0.002 ? 0 : v;
    this.lastSoundUpdate = t;
    this.grind.gain.setTargetAtTime(v * (0.31 + 0.08 * Math.sin(t * 39)), t, 0.035);
    this.rasp.frequency.setTargetAtTime(255 + v * 640 + 90 * Math.sin(t * 21), t, 0.05);
    this.hum.gain.setTargetAtTime(v * 0.105, t, 0.09);
  }
  hush() {
    this.motion(0);
    this.stopPostTravel();
  }
  note(f: number, dt: number, duration: number, vol: number, type: OscillatorType = 'sine', to = f, pan = 0) {
    const c = this.ctx;
    if (!c || !this.master) return;
    const osc = c.createOscillator(),
      g = c.createGain(),
      now = c.currentTime + dt;
    osc.type = type;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(10, to), now + duration);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    const stereo = pan && c.createStereoPanner ? c.createStereoPanner() : null;
    if (stereo) {
      stereo.pan.value = pan;
      g.connect(stereo).connect(this.master);
    } else g.connect(this.master);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
      stereo?.disconnect();
    };
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
  puff(duration: number, vol: number, freq: number) {
    const c = this.ctx;
    if (!c || !this.master || !this.noise) return;
    const src = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      g = c.createGain(),
      now = c.currentTime;
    src.buffer = this.noise;
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter).connect(g).connect(this.master);
    src.start(0, Math.random() * 0.5);
    src.stop(now + duration);
  }
  airLeak(pan: number) {
    const c = this.ctx;
    if (!c || !this.master || !this.noise) return;
    const now = c.currentTime,
      source = c.createBufferSource(),
      band = c.createBiquadFilter(),
      gain = c.createGain();
    source.buffer = this.noise;
    band.type = 'bandpass';
    band.Q.value = 0.75;
    band.frequency.setValueAtTime(2650, now);
    band.frequency.exponentialRampToValueAtTime(1280, now + 0.69);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(1.05, now + 0.033);
    gain.gain.exponentialRampToValueAtTime(0.002, now + 0.82);
    source.connect(band).connect(gain);
    if (c.createStereoPanner) {
      const stereo = c.createStereoPanner();
      stereo.pan.value = pan * 0.8;
      gain.connect(stereo).connect(this.master);
    } else gain.connect(this.master);
    source.start(now, 0.15);
    source.stop(now + 0.84);
  }
  crack() {
    this.puff(0.65, 0.62, 2100);
    this.note(108, 0, 0.67, 0.44, 'sine', 39);
    this.note(618, 0.06, 0.77, 0.048, 'triangle', 610);
  }
  grip() {
    this.puff(0.085, 0.27, 1800);
    this.note(151, 0, 0.13, 0.09, 'triangle', 84);
  }
  settle() {
    this.puff(0.22, 0.59, 1200);
    this.note(82, 0, 0.48, 0.46, 'sine', 38);
    this.note(289, 0.076, 0.2, 0.105, 'triangle', 244);
    this.note(186, 0.12, 0.38, 0.084);
  }
  unlock() {
    [246.94, 369.99, 493.88, 587.33].forEach((f, i) => {
      this.note(f, i * 0.15, 1.65, 0.13);
      this.note(f * 2.005, i * 0.15, 1.1, 0.024);
    });
    this.puff(0.45, 0.25, 1050);
  }
  streetBell() {
    this.note(130.8, 0, 2.35, 0.095);
    this.note(261.5, 0.008, 1.58, 0.1);
    this.note(312.7, 0.014, 0.82, 0.036);
    this.note(520.9, 0.005, 0.67, 0.029);
    this.note(262.1, 0.31, 1.65, 0.019, 'sine', 261.5, -0.28);
  }
  door() {
    this.puff(0.78, 0.39, 600);
    this.note(103, 0.03, 0.76, 0.1, 'triangle', 74);
    this.note(470, 0.21, 0.49, 0.032, 'sine', 338);
  }
}
export function haptic(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}
export const axes = [vec(1), vec(0, 1), vec(0, 0, 1)];
