// Los mismos samples de R2 que usan los demás juegos del sitio. Sin música de fondo ni
// pedal de tónica (regla de Luis): solo ejercicio y ruido de arena.
import { AUDIO_NOTE_FALLBACKS } from "./degrees";

const BASE = import.meta.env.DEV ? "/r2" : "https://samples.stormstudios.com.mx";
/** Aplica las enarmonías sin archivo (C## → D, G## → A) y codifica cada tramo. */
export function sampleUrl(path: string): string {
  return `${BASE}/${path.split("/").map((s) => {
    const m = /^([A-G]##)(\d)\.mp3$/.exec(s), f = m && AUDIO_NOTE_FALLBACKS[m[1]];
    return encodeURIComponent(f ? `${f}${m[2]}.mp3` : s);
  }).join("/")}`;
}

export class Sound {
  readonly ctx = new AudioContext();
  /** Últimas rutas reproducidas (diagnóstico). */
  readonly log: string[] = [];
  private master = this.ctx.createGain();
  private notes = this.ctx.createGain();
  private noise: AudioBuffer;
  private hiss = this.ctx.createGain();
  private cache = new Map<string, Promise<AudioBuffer>>();

  constructor() {
    const c = this.ctx, comp = c.createDynamicsCompressor();
    comp.threshold.value = -8; comp.ratio.value = 3;
    this.master.gain.value = 0.8; this.master.connect(comp).connect(c.destination);
    this.notes.connect(this.master);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const n = this.noise.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    this.hiss.gain.value = 0;
    const src = c.createBufferSource(), bp = c.createBiquadFilter();
    src.buffer = this.noise; src.loop = true; bp.type = "bandpass"; bp.frequency.value = 5200; bp.Q.value = 0.7;
    src.connect(bp).connect(this.hiss).connect(this.master); src.start();
  }
  volume(v: number): void { this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }
  /** Roce de la arena al moverse. Se calla mientras hay pregunta viva. */
  sand(level: number): void { this.hiss.gain.setTargetAtTime(level * 0.022, this.ctx.currentTime, 0.06); }

  load(path: string): Promise<AudioBuffer> {
    let p = this.cache.get(path);
    if (!p) {
      p = fetch(sampleUrl(path)).then((r) => { if (!r.ok) throw new Error(`${r.status} ${path}`); return r.arrayBuffer(); }).then((b) => this.ctx.decodeAudioData(b));
      p.catch(() => this.cache.delete(path));
      this.cache.set(path, p);
    }
    return p;
  }
  /**
   * Varias rutas suenan a la vez; el volumen se reparte por equipotencia.
   * Con `length`, el sonido se apaga con suavidad y termina a esos segundos.
   */
  async play(paths: string[], gain = 1, length?: number): Promise<void> {
    const out = this.notes, bufs = await Promise.all(paths.map((p) => this.load(p)));
    if (out !== this.notes) return; // se cortó mientras cargaba
    this.log.push(paths.join("+")); if (this.log.length > 60) this.log.shift();
    for (const b of bufs) {
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
      s.buffer = b; const v = gain / Math.sqrt(bufs.length), at = this.ctx.currentTime;
      g.gain.setValueAtTime(v, at); s.connect(g).connect(out); s.start(at);
      if (length) { g.gain.setValueAtTime(v, at + length * 0.7); g.gain.linearRampToValueAtTime(0, at + length); s.stop(at + length + 0.02); }
    }
  }
  /** Apaga con suavidad lo que esté sonando. */
  hush(): void {
    const old = this.notes; old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
    setTimeout(() => old.disconnect(), 500);
    this.notes = this.ctx.createGain(); this.notes.connect(this.master);
  }
  private burst(freq: number, q: number, gain: number, dur: number, type: BiquadFilterType): void {
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(), t = this.ctx.currentTime;
    s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  shatter(): void { this.burst(160, 0.7, 0.7, 0.45, "lowpass"); this.burst(3800, 0.5, 0.12, 1.3, "bandpass"); }
  pour(): void { this.burst(6000, 0.4, 0.05, 3, "bandpass"); }
}
