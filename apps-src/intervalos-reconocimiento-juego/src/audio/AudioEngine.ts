import type { GeneratedInterval } from '../game/IntervalLogic';

export type PlayMode = 'harmonic' | 'melodic-asc' | 'melodic-desc';

/** Una pregunta con todo ya decidido, para que «Repetir» suene siempre idéntico. */
export interface Question extends GeneratedInterval {
  timbre: string;
  mode: PlayMode;
}

// Web Audio usa fetch(): el dominio de samples permite CORS para el sitio; en desarrollo va por proxy.
const SAMPLES_URL = import.meta.env.DEV ? '/api/audio' : 'https://samples.stormstudios.com.mx';

/**
 * Margen para que nada sature, ni con el volumen al máximo. Medido con todas las parejas:
 * dos grabaciones juntas llegan a 1.98 y los efectos a 0.54; (1.98 + 0.54) × 0.39 < 1.
 */
const HEADROOM = 0.39;

export class AudioEngine {
  readonly context: AudioContext;
  readonly master: GainNode;
  /** Solo el intervalo pasa por aquí: alimenta el osciloscopio. */
  readonly analyser: AnalyserNode;
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
  private playing: { source: AudioBufferSourceNode; gain: GainNode }[] = [];
  private request = 0;

  constructor(volume: number) {
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = volume * HEADROOM;
    this.master.connect(this.context.destination);
    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.connect(this.master);
  }

  async resume(): Promise<void> {
    if (this.context.state !== 'running') await this.context.resume();
  }

  setVolume(volume: number): void {
    this.master.gain.setTargetAtTime(volume * HEADROOM, this.context.currentTime, 0.05);
  }

  private load(timbre: string, note: string): Promise<AudioBuffer | null> {
    const key = `${timbre}_${note}`;
    let pending = this.buffers.get(key);
    if (!pending) {
      pending = this.fetchBuffer(timbre, note).catch((error) => {
        console.warn(`[AudioEngine] Error cargando ${key}:`, error);
        this.buffers.delete(key); // un fallo de red no debe quedarse guardado
        return null;
      });
      this.buffers.set(key, pending);
    }
    return pending;
  }

  private async fetchBuffer(timbre: string, note: string): Promise<AudioBuffer> {
    const url = `${SAMPLES_URL}/${encodeURIComponent(timbre)}/${encodeURIComponent(note)}.mp3`;
    // no-cache: un <audio> sin crossOrigin puede dejar en caché la respuesta sin CORS; revalidar la evita.
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return this.context.decodeAudioData(await response.arrayBuffer());
  }

  /** Adelanta la carga de la siguiente pregunta mientras corre la animación. */
  preload(q: Question): void {
    void this.load(q.timbre, q.rootNote);
    void this.load(q.timbre, q.intervalNote);
  }

  /** Devuelve false si el sonido no se pudo cargar. */
  async play(q: Question): Promise<boolean> {
    const request = ++this.request;
    void this.resume().catch((error) => console.warn('[AudioEngine] No se pudo reanudar:', error));
    const [root, upper] = await Promise.all([this.load(q.timbre, q.rootNote), this.load(q.timbre, q.intervalNote)]);
    if (request !== this.request) return true; // otra petición o el menú la reemplazó
    if (!root || !upper) return false;
    this.silence();
    const start = this.context.currentTime + 0.05;
    const [first, second] = q.mode === 'melodic-desc' ? [upper, root] : [root, upper];
    this.start(first, start);
    this.start(second, q.mode === 'harmonic' ? start : start + 1);
    return true;
  }

  private start(buffer: AudioBuffer, when: number) {
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    source.connect(gain).connect(this.analyser);
    source.start(when);
    const voice = { source, gain };
    this.playing.push(voice);
    source.onended = () => {
      this.playing = this.playing.filter((v) => v !== voice);
      gain.disconnect();
    };
  }

  /** Apaga lo que suena sin chasquido, para que las repeticiones no se encimen. */
  private silence() {
    const now = this.context.currentTime;
    for (const { source, gain } of this.playing) {
      gain.gain.setTargetAtTime(0, now, 0.03);
      source.stop(now + 0.2);
    }
  }

  stop(): void {
    this.request++;
    this.silence();
  }
}
