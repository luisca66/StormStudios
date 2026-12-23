import type { AudioEngine } from './AudioEngine';

/** «Synth-Kong (Menú)», hecha en Suno por Luis. Entra completa y luego repite desde el segundo 20. */
const URL = `${import.meta.env.BASE_URL}music/menu.mp3`;
const LOOP_START = 20.101;
const LOOP_END = LOOP_START + 54.902;
/** Primer golpe y duración de cada pulso, para que Kong toque a tiempo. */
const FIRST_BEAT = 0.012;
const BEAT = 0.2745;
const LEVEL = 0.5;

export class MenuMusic {
  private readonly context: AudioContext;
  private readonly out: AudioNode;
  private buffer: Promise<AudioBuffer> | null = null;
  private voice: { source: AudioBufferSourceNode; gain: GainNode; start: number } | null = null;
  private wanted = false;

  constructor(engine: AudioEngine) {
    this.context = engine.context;
    this.out = engine.master;
  }

  private load(): Promise<AudioBuffer> {
    this.buffer ??= fetch(URL).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.arrayBuffer();
    }).then((data) => this.context.decodeAudioData(data));
    return this.buffer;
  }

  /** Con el audio en pausa queda preparada: empieza desde el principio al despertar. */
  async play(): Promise<void> {
    this.wanted = true;
    try {
      const buffer = await this.load();
      if (!this.wanted || this.voice) return; // se apagó, u otra llamada ya la encendió
      const source = this.context.createBufferSource();
      const gain = this.context.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = LOOP_START;
      source.loopEnd = LOOP_END;
      gain.gain.value = LEVEL;
      source.connect(gain).connect(this.out);
      const start = this.context.currentTime + 0.05;
      source.start(start);
      this.voice = { source, gain, start };
    } catch (error) {
      this.buffer = null; // un fallo de red no debe quedarse guardado
      console.warn('[MenuMusic] No se pudo cargar la música:', error);
    }
  }

  stop(): void {
    this.wanted = false;
    if (!this.voice) return;
    const { source, gain } = this.voice;
    this.voice = null;
    source.onended = () => gain.disconnect();
    if (this.context.state !== 'running') {
      source.stop();
      return;
    }
    const now = this.context.currentTime;
    gain.gain.setTargetAtTime(0, now, 0.1);
    source.stop(now + 0.7);
  }

  /** Pulso actual de la canción, o null si no está sonando. */
  beat(): number | null {
    if (!this.voice || this.context.state !== 'running') return null;
    let at = this.context.currentTime - this.voice.start;
    if (at < 0) return null;
    if (at > LOOP_END) at = LOOP_START + ((at - LOOP_START) % (LOOP_END - LOOP_START));
    return Math.max(0, (at - FIRST_BEAT) / BEAT);
  }
}
