import type { AudioEngine } from './AudioEngine';

const CRUISE = 0.05;
const DUCKED = 0.01;

/** Efectos de consola de 8 bits, sintetizados con Web Audio. */
export class Sfx {
  private readonly ctx: AudioContext;
  private readonly out: GainNode;
  /** Acelerón y aro: se callan en cuanto empieza a sonar un intervalo. */
  private readonly flight: GainNode;
  private readonly thruster: GainNode;
  private readonly thrusterFilter: BiquadFilterNode;
  private readonly noise: AudioBuffer;
  private cruising = false;

  constructor(engine: AudioEngine) {
    this.ctx = engine.context;
    this.out = this.ctx.createGain();
    this.out.gain.value = 0.55;
    this.out.connect(engine.master);
    this.flight = this.ctx.createGain();
    this.flight.connect(this.out);

    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    // Ruido «sostenido»: el del chip de una consola, no el de un estudio.
    let held = 0;
    for (let i = 0; i < data.length; i++) {
      if (i % 5 === 0) held = Math.random() * 2 - 1;
      data[i] = held;
    }

    const loop = this.ctx.createBufferSource();
    loop.buffer = this.noise;
    loop.loop = true;
    this.thrusterFilter = this.ctx.createBiquadFilter();
    this.thrusterFilter.type = 'lowpass';
    this.thrusterFilter.frequency.value = 620;
    this.thruster = this.ctx.createGain();
    this.thruster.gain.value = 0;
    loop.connect(this.thrusterFilter).connect(this.thruster).connect(this.out);
    loop.start();
  }

  private tone(type: OscillatorType, from: number, to: number, at: number, length: number, level: number, out: AudioNode = this.out) {
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(level, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.02);
    osc.onended = () => gain.disconnect();
  }

  private burst(at: number, length: number, level: number, from: number, to: number, out: AudioNode = this.out) {
    const t = this.ctx.currentTime + at;
    const source = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    source.buffer = this.noise;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(level, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    source.connect(filter).connect(gain).connect(out);
    source.start(t, Math.random());
    source.stop(t + length);
    source.onended = () => gain.disconnect();
  }

  select() { this.tone('square', 660, 660, 0, 0.05, 0.1); }

  start() {
    [392, 523.25, 783.99].forEach((f, i) => this.tone('square', f, f, i * 0.07, 0.1, 0.13));
  }

  shoot() { this.tone('sawtooth', 180, 1300, 0, 0.24, 0.16); }

  correct() {
    [523.25, 659.25, 783.99].forEach((f, i) => this.tone('square', f, f, i * 0.11, 0.14, 0.16));
  }

  wrong() {
    this.tone('square', 130.81, 130.81, 0, 0.2, 0.2);
    this.tone('square', 92.5, 87, 0.2, 0.42, 0.2);
  }

  explosion(big = false) {
    this.tone('triangle', big ? 130 : 170, 32, 0, 0.42, 0.7);
    this.burst(0, big ? 0.6 : 0.4, 0.5, 3600, 160);
  }

  /**
   * Acelerón tras el acierto: el motor sube y baja con la velocidad de la nave.
   * Solo glissandos, sin notas fijas, para no sugerir un intervalo antes de la pregunta.
   */
  boost(streak: number) {
    const t = this.ctx.currentTime;
    const peak = t + 0.52;
    const end = t + 1.05;
    const top = streak >= 6 ? 1.35 : streak >= 3 ? 1.18 : 1;
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    filter.type = 'lowpass';
    filter.Q.value = 5;
    filter.frequency.setValueAtTime(260, t);
    filter.frequency.exponentialRampToValueAtTime(3000 * top, peak);
    filter.frequency.exponentialRampToValueAtTime(240, end);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.2, t + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    this.flight.gain.cancelScheduledValues(t);
    this.flight.gain.setValueAtTime(1, t);
    filter.connect(gain).connect(this.flight);
    for (const [type, ratio] of [['sawtooth', 1], ['square', 1.012]] as const) {
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(58 * ratio, t);
      osc.frequency.exponentialRampToValueAtTime(330 * ratio * top, peak);
      osc.frequency.exponentialRampToValueAtTime(95 * ratio, end);
      osc.connect(filter);
      osc.start(t);
      osc.stop(end + 0.02);
      if (type === 'sawtooth') osc.onended = () => gain.disconnect();
    }
    const wind = this.ctx.createBufferSource();
    const windGain = this.ctx.createGain();
    wind.buffer = this.noise;
    windGain.gain.value = 0.5;
    wind.connect(windGain).connect(filter);
    wind.start(t, Math.random() * 0.8);
    wind.stop(end);
  }

  /** Cruce del aro: chispa que sube y ráfaga que pasa de largo. */
  gate() {
    const t = this.ctx.currentTime;
    this.burst(0, 0.38, 0.4, 7000, 260, this.flight);
    this.tone('triangle', 240, 70, 0, 0.3, 0.4, this.flight);
    const osc = this.ctx.createOscillator();
    const chop = this.ctx.createOscillator();
    const depth = this.ctx.createGain();
    const chopped = this.ctx.createGain();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(2900, t + 0.34);
    chop.type = 'square';
    chop.frequency.value = 34;
    depth.gain.value = 0.5;
    chopped.gain.value = 0.5;
    chop.connect(depth).connect(chopped.gain);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    osc.connect(chopped).connect(gain).connect(this.flight);
    for (const o of [osc, chop]) {
      o.start(t);
      o.stop(t + 0.38);
    }
    osc.onended = () => gain.disconnect();
  }

  win() {
    const tune: [number, number][] = [[523.25, 0], [523.25, 0.13], [523.25, 0.26], [659.25, 0.39], [783.99, 0.65], [659.25, 0.91], [783.99, 1.04], [1046.5, 1.17]];
    for (const [f, at] of tune) {
      this.tone('square', f, f, at, at > 1.1 ? 0.9 : 0.16, 0.16);
      this.tone('triangle', f / 2, f / 2, at, at > 1.1 ? 0.9 : 0.16, 0.24);
    }
  }

  cruise(on: boolean) {
    this.cruising = on;
    this.thruster.gain.cancelScheduledValues(this.ctx.currentTime);
    this.thruster.gain.setTargetAtTime(on ? CRUISE : 0, this.ctx.currentTime, 0.15);
  }

  /** Baja el motor mientras suena el intervalo: lo importante es escuchar. */
  duck(seconds = 2.8) {
    const now = this.ctx.currentTime;
    this.flight.gain.setTargetAtTime(0, now, 0.015);
    if (!this.cruising) return;
    this.thruster.gain.cancelScheduledValues(now);
    this.thruster.gain.setTargetAtTime(DUCKED, now, 0.05);
    this.thruster.gain.setTargetAtTime(CRUISE, now + seconds, 0.3);
  }
}
