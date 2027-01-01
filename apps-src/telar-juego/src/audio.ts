// Sonido del telar: cuerdas pulsadas (Karplus-Strong), madera y sala. Todo sintetizado, sin descargas.

/** Segundos que dura la cuerda más larga: una entera al tempo más lento, con margen. */
const LARGO = 6;

export class Sound {
  readonly ctx = new AudioContext({ latencyHint: "interactive" });
  private master = this.ctx.createGain();
  private sala = this.ctx.createGain();
  private cuerdas = new Map<number, AudioBuffer>();
  private ruido: AudioBuffer;

  constructor() {
    const { ctx } = this;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 3;
    this.master.gain.value = 0.85;
    this.master.connect(comp).connect(ctx.destination);
    const conv = ctx.createConvolver();
    conv.buffer = this.respuestaSala();
    this.sala.gain.value = 0.2;
    this.sala.connect(conv).connect(this.master);
    this.ruido = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const d = this.ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  async despertar(): Promise<void> { if (this.ctx.state !== "running") await this.ctx.resume(); }
  get latencia(): number { return (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0); }
  /** Semitonos que se mueve todo lo afinado. Cambia con cada ejercicio, nunca a la mitad de uno. */
  private tono = 0;
  /** Las cuerdas que todavía vibran, para apagarlas al cambiar de tonalidad. */
  private vivas = new Map<AudioBufferSourceNode, GainNode>();
  /** Cambia la tonalidad y apaga en un momento lo que venía sonando: a medio tono de distancia, las dos chocarían. */
  mudar(tono: number): void {
    const c = this.ctx.currentTime; for (const [s, g] of this.vivas) { g.gain.cancelScheduledValues(c); g.gain.setTargetAtTime(0, c, 0.05); s.stop(c + 0.35); } this.vivas.clear(); this.tono = tono;
  }
  /** Deja en la lista las cuerdas que va a pedir el ejercicio y suelta las demás. `fabricar` hace una por cuadro durante la entrada, para que ningún toque tenga que esperar. */
  preparar(notas: number[]): void { const s = new Set(notas.map((n) => n + this.tono)); for (const k of [...this.cuerdas.keys()]) if (!s.has(k)) this.cuerdas.delete(k); this.faltan = [...s].filter((n) => !this.cuerdas.has(n)); }
  private faltan: number[] = [];
  fabricar(): void { const n = this.faltan.shift(); if (n !== undefined) this.cuerda(n); }

  /** Un grupo que se puede callar de golpe. */
  bus(): GainNode { const g = this.ctx.createGain(); g.connect(this.master); g.connect(this.sala); return g; }
  /** Dos salidas del mismo grupo, una a cada lado: la voz que lee y la otra. */
  lados(b: AudioNode, lee: number): [AudioNode, AudioNode] { const a = (x: number): AudioNode => { const p = this.ctx.createStereoPanner(); p.pan.value = x; p.connect(b); return p; }; return [a(lee), a(-lee)]; }
  callar(b: GainNode): void {
    b.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    setTimeout(() => b.disconnect(), 400);
  }

  /** Cuerda pulsada. Sin `dur` suena hasta que se suelte con la función devuelta. */
  pulsar(midi: number, t: number, bus: AudioNode, fuerza = 0.5, dur?: number): (fin?: number) => void {
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = this.cuerda(midi + this.tono);
    g.gain.setValueAtTime(fuerza, t);
    s.connect(g).connect(bus);
    s.start(t); this.vivas.set(s, g); s.onended = () => this.vivas.delete(s);
    const soltar = (fin = this.ctx.currentTime): void => { g.gain.setTargetAtTime(0, fin, 0.07); s.stop(fin + 0.6); };
    if (dur !== undefined) soltar(t + dur);
    return soltar;
  }

  /** Una grabación que suena junto a todo lo demás, con su propio volumen. */
  grabacion(a: HTMLMediaElement): GainNode { const g = this.ctx.createGain(); g.gain.value = 0; this.ctx.createMediaElementSource(a).connect(g).connect(this.master); return g; }
  /** Dos palmas que se juntan en un salón grande. */
  palma(t: number, bus: AudioNode, k = 1): void { const { ctx } = this; for (const [d, f0, v] of [[0, 1250, 1], [0.011, 1900, 0.7], [0.021, 900, 0.5]]) { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = this.ruido; f.type = "bandpass"; f.frequency.value = f0; f.Q.value = 0.8; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.5 * v * k, t + d + 0.001); g.gain.exponentialRampToValueAtTime(0.0008, t + d + 0.07); n.connect(f).connect(g).connect(bus); n.start(t + d, Math.random() * 0.2); n.stop(t + d + 0.09); } }
  /** La seda que corre al soltarse de su rollo, y la vara que llega abajo. */
  seda(t: number, dur: number, bus: AudioNode): void { this.roce(t, dur, 700, 3400, 0.11, bus, -0.15, 0.1); this.roce(t + dur * 0.35, dur * 0.6, 2600, 900, 0.07, bus, 0.1, 0); this.pandero(t + dur * 0.86, true, bus, 0.3); }

  /** Golpe de madera del telar. El primer tiempo es más grave y lleno. */
  madera(t: number, primero: boolean, bus: AudioNode): void {
    const { ctx } = this;
    for (const [f, a, d] of primero ? [[196, 0.5, 0.1], [523, 0.26, 0.05]] : [[392, 0.26, 0.055], [1046, 0.13, 0.03]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(f * 1.25, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.012);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0008, t + d * 3);
      o.connect(g).connect(bus); o.start(t); o.stop(t + d * 3 + 0.02);
    }
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = this.ruido; f.type = "bandpass"; f.frequency.value = primero ? 900 : 1900; f.Q.value = 0.9;
    g.gain.setValueAtTime(primero ? 0.34 : 0.2, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);
    n.connect(f).connect(g).connect(bus); n.start(t, Math.random() * 0.2); n.stop(t + 0.06);
  }

  /** Pandero: el primer tiempo es grave; los demás, el canto del aro. */
  pandero(t: number, primero: boolean, bus: AudioNode, k = 1): void {
    const { ctx } = this, o = ctx.createOscillator(), g = ctx.createGain(), d = primero ? 0.42 : 0.2;
    o.frequency.setValueAtTime(primero ? 128 : 236, t); o.frequency.exponentialRampToValueAtTime(primero ? 72 : 188, t + 0.09);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((primero ? 0.95 : 0.4) * k, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g).connect(bus); o.start(t); o.stop(t + d + 0.02);
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), q = ctx.createGain(); n.buffer = this.ruido; f.type = "bandpass"; f.frequency.value = primero ? 700 : 2600; f.Q.value = 0.7;
    q.gain.setValueAtTime((primero ? 0.3 : 0.26) * k, t); q.gain.exponentialRampToValueAtTime(0.0008, t + (primero ? 0.05 : 0.07)); n.connect(f).connect(q).connect(bus); n.start(t, Math.random() * 0.2); n.stop(t + 0.1);
  }
  private roce(t: number, dur: number, de: number, a: number, vol: number, bus: AudioNode, pan0 = 0, pan1 = 0): void {
    const { ctx } = this, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); n.buffer = this.ruido; n.loop = true; f.type = "bandpass"; f.Q.value = 1.4;
    f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.4); g.gain.linearRampToValueAtTime(0, t + dur);
    p.pan.setValueAtTime(pan0, t); p.pan.linearRampToValueAtTime(pan1, t + dur); n.connect(f).connect(g).connect(p).connect(bus); n.start(t, Math.random() * 0.2); n.stop(t + dur + 0.02);
  }
  /** La lanzadera corre lo que dura la nota: un roce que cruza de un oído al otro. */
  lanzar(t: number, dur: number, lado: number, bus: AudioNode): void { this.madera(t, false, bus); this.roce(t + 0.02, dur * 0.9, 1500, 3000, 0.05, bus, -lado * 0.6, lado * 0.6); }
  /** Nota larga: un arco suave que canta mientras se sostiene. Devuelve cómo soltarla. */
  arco(midi: number, t: number, dur: number, bus: AudioNode): () => void {
    const { ctx } = this, f0 = 440 * 2 ** ((midi + this.tono - 69) / 12), g = ctx.createGain(), f = ctx.createBiquadFilter(), os = [1, 2.003, 0.998].map((k, i) => { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = i === 1 ? "sine" : "triangle"; o.frequency.value = f0 * k; q.gain.value = i === 1 ? 0.25 : 0.5; o.connect(q).connect(f); o.start(t); o.stop(t + dur + 0.4); return o; });
    f.type = "lowpass"; f.frequency.value = 1400; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13, t + Math.min(0.35, dur * 0.4)); g.gain.setValueAtTime(0.13, t + dur - 0.06); g.gain.linearRampToValueAtTime(0, t + dur + 0.12); f.connect(g).connect(bus);
    return () => { const c = ctx.currentTime; if (c > t + dur) return; g.gain.cancelScheduledValues(c); g.gain.setTargetAtTime(0, c, 0.035); os.forEach((o) => o.stop(c + 0.3)); };
  }
  /** La línea llega a la orilla: batán, trinquete, tarjeta e hilos que suben, todo en un solo «clac» pegado al golpe: nada suena entre los tiempos, para que nadie subdivida con eso. */
  maquina(t: number, bus: AudioNode): void {
    this.madera(t, true, bus);
    for (const [k, v] of [[0.03, 0.05], [0.055, 0.035], [0.08, 0.06]]) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = "triangle"; o.frequency.value = 2400 + k * 8000; g.gain.setValueAtTime(v, t + k); g.gain.exponentialRampToValueAtTime(0.0005, t + k + 0.035); o.connect(g).connect(bus); o.start(t + k); o.stop(t + k + 0.05); }
    this.roce(t + 0.02, 0.12, 900, 2400, 0.035, bus);
  }
  /** Fuera de tiempo: madera sorda, sin nota. */
  sordo(t: number, bus: AudioNode): void {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(82, t + 0.08); g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16); o.connect(g).connect(bus); o.start(t); o.stop(t + 0.18);
  }

  /** Hilos que se sueltan: un roce que baja. */
  destejer(): void {
    const { ctx } = this, t = ctx.currentTime, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = this.ruido; n.loop = true; f.type = "bandpass"; f.Q.value = 2.2;
    f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(420, t + 1.1);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.12); g.gain.linearRampToValueAtTime(0, t + 1.15);
    n.connect(f).connect(g).connect(this.sala); g.connect(this.master); n.start(t); n.stop(t + 1.2);
  }

  private cuerda(midi: number): AudioBuffer {
    const lista = this.cuerdas.get(midi);
    if (lista) return lista;
    const sr = this.ctx.sampleRate, f = 440 * 2 ** ((midi - 69) / 12);
    const buf = this.ctx.createBuffer(1, Math.floor(sr * LARGO), sr), out = buf.getChannelData(0);
    // El filtro del lazo añade `s` muestras de retraso; el resto fraccionario lo afina un pasa-todo.
    const s = 0.32, periodo = sr / f - s, n = Math.floor(periodo - 0.2), frac = periodo - n, c = (1 - frac) / (1 + frac);
    const rho = 10 ** (-3 / (f * (midi < 55 ? 7 : 5.5)));
    const linea = new Float32Array(n);
    let lp = 0;
    for (let i = 0; i < n; i++) { lp += 0.42 * (Math.random() * 2 - 1 - lp); linea[i] = lp; }
    // Pulsada cerca de un quinto de la cuerda: quita dureza.
    const copia = linea.slice(), pico = Math.max(1, Math.round(n * 0.21));
    let media = 0;
    for (let i = 0; i < n; i++) { linea[i] = copia[i] - copia[(i + n - pico) % n]; media += linea[i] / n; }
    for (let i = 0; i < n; i++) linea[i] -= media;
    let prev = 0, apX = 0, apY = 0, max = 0;
    for (let i = 0, k = 0; i < out.length; i++) {
      const x = linea[k], y = ((1 - s) * x + s * prev) * rho;
      prev = x;
      const a = c * y + apX - c * apY; apX = y; apY = a;
      linea[k] = a; k = (k + 1) % n;
      out[i] = x; max = Math.max(max, Math.abs(x));
    }
    const cola = Math.floor(sr * 0.4);
    for (let i = 0; i < out.length; i++) out[i] *= (0.8 / max) * Math.min(1, i / 24) * Math.min(1, (out.length - i) / cola);
    this.cuerdas.set(midi, buf);
    return buf;
  }

  private respuestaSala(): AudioBuffer {
    const sr = this.ctx.sampleRate, b = this.ctx.createBuffer(2, sr * 1.6, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let lp = 0;
      for (let i = 0; i < d.length; i++) { const t = i / d.length; lp += (0.5 - 0.38 * t) * (Math.random() * 2 - 1 - lp); d[i] = lp * (1 - t) ** 3; }
    }
    return b;
  }
}
