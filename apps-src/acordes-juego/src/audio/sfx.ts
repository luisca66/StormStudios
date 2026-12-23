// sfx.ts — Sonidos de la nave hechos con ruido filtrado, a propósito sin altura definida: no
// pueden confundirse con las notas del acorde ni ensuciar el oído del alumno.

export type SfxName = "seal" | "store" | "crack" | "creak" | "thermocline" | "glide";

interface Burst { at: number; attack: number; length: number; gain: number; from: number; to: number; q: number; type: BiquadFilterType }

const SOUNDS: Record<SfxName, Burst[]> = {
  // La esfera se cierra: golpe sordo, aire que se sella y agua que la envuelve.
  seal: [
    { at: 0, attack: 0.3, length: 1.1, gain: 0.16, from: 300, to: 1500, q: 0.6, type: "bandpass" },
    { at: 0.95, attack: 0.005, length: 0.3, gain: 0.7, from: 190, to: 60, q: 0.7, type: "lowpass" },
    { at: 1.05, attack: 0.02, length: 0.8, gain: 0.07, from: 5200, to: 1800, q: 0.5, type: "bandpass" },
  ],
  store: [
    { at: 0, attack: 0.004, length: 0.12, gain: 0.16, from: 5200, to: 7600, q: 0.8, type: "bandpass" },
    { at: 0.03, attack: 0.05, length: 0.6, gain: 0.05, from: 8200, to: 4200, q: 0.6, type: "bandpass" },
  ],
  crack: [
    { at: 0, attack: 0.001, length: 0.09, gain: 0.6, from: 6000, to: 2400, q: 0.5, type: "highpass" },
    { at: 0.05, attack: 0.001, length: 0.05, gain: 0.3, from: 7200, to: 5000, q: 0.6, type: "highpass" },
    { at: 0.13, attack: 0.001, length: 0.07, gain: 0.2, from: 5600, to: 4000, q: 0.6, type: "highpass" },
    { at: 0, attack: 0.004, length: 0.5, gain: 0.5, from: 160, to: 55, q: 0.7, type: "lowpass" },
  ],
  creak: [{ at: 0, attack: 0.03, length: 0.5, gain: 0.34, from: 210, to: 80, q: 0.8, type: "lowpass" }],
  thermocline: [
    { at: 0, attack: 0.9, length: 3, gain: 0.2, from: 260, to: 2200, q: 0.5, type: "bandpass" },
    { at: 0.2, attack: 0.5, length: 2.4, gain: 0.34, from: 130, to: 60, q: 0.6, type: "lowpass" },
  ],
  glide: [{ at: 0, attack: 0.25, length: 0.9, gain: 0.09, from: 900, to: 260, q: 0.5, type: "bandpass" }],
};

export class Sfx {
  private context: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private volume = 0.8;

  setVolume(v: number): void { this.volume = v; }

  /** Debe llamarse dentro de un gesto del usuario. */
  unlock(): void {
    try {
      this.context ??= new AudioContext();
      void this.context.resume();
    } catch { this.context = null; }
  }

  play(name: SfxName): void {
    if (this.volume <= 0) return;
    this.unlock();
    const ctx = this.context;
    if (!ctx) return;
    if (!this.noise) {
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 3.5, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    for (const b of SOUNDS[name]) {
      const t = ctx.currentTime + b.at, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = this.noise;
      filter.type = b.type; filter.Q.value = b.q;
      filter.frequency.setValueAtTime(b.from, t);
      filter.frequency.exponentialRampToValueAtTime(b.to, t + b.length);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(b.gain * this.volume, t + b.attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + b.length);
      source.connect(filter).connect(gain).connect(ctx.destination);
      source.start(t, Math.random() * 0.3);
      source.stop(t + b.length + 0.05);
    }
  }
}
