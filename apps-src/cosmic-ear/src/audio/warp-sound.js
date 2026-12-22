// Sonido del salto entre sistemas. Se sintetiza al momento porque la carga dura lo que tarde en
// hornearse el sistema: el ascenso es continuo (ilusión de Shepard) y aguanta cualquier espera.
// No marca acordes ni tonalidad, para no contaminar el oído antes de cantar.

const HORIZON = 40;   // segundos de ascenso preparados; el salto real dura de 2 a 7

/** Ruido estéreo con estrellas que pasan silbando de un lado al otro. */
function streaks(ctx, seconds) {
    const rate = ctx.sampleRate, n = Math.floor(rate * seconds), buffer = ctx.createBuffer(2, n, rate), L = buffer.getChannelData(0), R = buffer.getChannelData(1);
    for (let k = 0; k < seconds * 9; k++) {
        const at = Math.random() * n, len = rate * (0.12 + Math.random() * 0.3), side = Math.random(), level = 0.25 + Math.random() * 0.5, tone = 0.12 + Math.random() * 0.5;
        let low = 0, band = 0;
        for (let i = 0; i < len; i++) {
            const x = i / len, env = Math.sin(Math.PI * x) ** 2 * level, f = tone * (1.25 - 0.6 * x);   // cae al pasar, como un doppler
            low += f * band; band += f * (Math.random() * 2 - 1 - low - 0.35 * band);
            const j = Math.floor(at + i) % n; L[j] += band * env * (1 - side); R[j] += band * env * side;
        }
    }
    return buffer;
}

function noise(ctx, seconds, shape = () => 1) {
    const n = Math.floor(ctx.sampleRate * seconds), buffer = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buffer.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i / n); }
    return buffer;
}

export class WarpSound {
    constructor(ctx, destination = ctx.destination) {
        this.ctx = ctx; this.sources = [];
        this.out = ctx.createGain(); this.out.gain.value = 0.42;
        const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -14; limit.ratio.value = 8; limit.attack.value = 0.004; limit.release.value = 0.25;
        this.room = ctx.createConvolver(); this.room.buffer = noise(ctx, 3.2, (x) => (1 - x) ** 3.2);
        const wet = ctx.createGain(); wet.gain.value = 0.5;
        this.bus = ctx.createGain(); this.bus.connect(this.out); this.bus.connect(this.room); this.room.connect(wet); wet.connect(this.out);
        this.out.connect(limit); limit.connect(destination);
    }

    gain(value, to) { const g = this.ctx.createGain(); g.gain.value = value; g.connect(to); return g; }
    filter(type, frequency, q, to) { const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = frequency; f.Q.value = q; f.connect(to); return f; }
    play(node, at, end) { node.start(at); if (end) node.stop(end); this.sources.push(node); return node; }
    loop(buffer, to, at) { const s = this.ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.connect(to); return this.play(s, at); }
    tone(type, frequency, to, at, end) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(frequency, at); o.connect(to); return this.play(o, at, end); }

    /** La nave toma impulso: encendido grave, viento que se abre y un ascenso que nunca llega. */
    charge(at = this.ctx.currentTime) {
        const rise = this.rise = this.gain(0, this.bus); rise.gain.setValueAtTime(0, at); rise.gain.linearRampToValueAtTime(0.5, at + 0.35); rise.gain.linearRampToValueAtTime(1, at + 2);

        const kick = this.gain(0, this.bus); kick.gain.setValueAtTime(0, at); kick.gain.linearRampToValueAtTime(0.55, at + 0.02); kick.gain.exponentialRampToValueAtTime(0.001, at + 0.7);
        this.tone('sine', 105, kick, at, at + 0.75).frequency.exponentialRampToValueAtTime(36, at + 0.5);

        const wind = this.filter('bandpass', 170, 0.8, this.gain(0.5, rise)); wind.frequency.setValueAtTime(170, at); wind.frequency.exponentialRampToValueAtTime(1900, at + 2.3);
        this.loop(noise(this.ctx, 3), wind, at);

        const growl = this.filter('lowpass', 90, 3, this.gain(0.3, rise)); growl.frequency.setValueAtTime(90, at); growl.frequency.exponentialRampToValueAtTime(420, at + 2.2);
        for (const detune of [-13, 11]) { const o = this.tone('sawtooth', 34, growl, at); o.detune.value = detune; o.frequency.exponentialRampToValueAtTime(58, at + 2.2); }

        const rush = this.gain(0, rise); rush.gain.setValueAtTime(0, at + 0.4); rush.gain.linearRampToValueAtTime(0.5, at + 2.2);
        this.loop(streaks(this.ctx, 4), rush, at);

        // Voces a una octava de distancia: cada una sube y se apaga mientras otra entra por abajo.
        const octaves = 6, period = 2.6, steps = HORIZON * 12;
        for (let v = 0; v < octaves; v++) {
            const pitch = new Float32Array(steps), level = new Float32Array(steps);
            for (let i = 0; i < steps; i++) { const x = (v + (i / 12) / period) % octaves; pitch[i] = 70 * 2 ** x; level[i] = 0.15 * Math.sin(Math.PI * x / octaves) ** 2.5; }
            const g = this.gain(0, rise), o = this.tone('sine', pitch[0], g, at, at + HORIZON);
            // El salto de arriba hacia abajo ocurre con la voz en silencio.
            for (let i = 1; i < steps; i++) { const t = at + i / 12; if (pitch[i] < pitch[i - 1]) o.frequency.setValueAtTime(pitch[i], t); else o.frequency.exponentialRampToValueAtTime(pitch[i], t); g.gain.linearRampToValueAtTime(level[i], t); }
        }
    }

    /** Llegada: todo se corta de golpe, un trueno grave, el aire que pasa de largo y polvo de cristal. */
    arrive(at = this.ctx.currentTime) {
        if (!this.rise || this.arrived) return;
        this.arrived = true;
        const { ctx } = this, g = this.rise.gain;
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(at); else g.cancelScheduledValues(at);
        g.setTargetAtTime(0, at, 0.05);
        this.sources.forEach((s) => { try { s.stop(at + 0.5); } catch { /* ya terminó */ } });

        const boom = this.gain(0, this.bus); boom.gain.setValueAtTime(0, at); boom.gain.linearRampToValueAtTime(1, at + 0.012); boom.gain.exponentialRampToValueAtTime(0.001, at + 2);
        this.tone('sine', 135, boom, at, at + 2.1).frequency.exponentialRampToValueAtTime(31, at + 0.75);

        const pan = ctx.createStereoPanner(); pan.connect(this.bus); pan.pan.setValueAtTime(-0.75, at); pan.pan.linearRampToValueAtTime(0.75, at + 1.3);
        const gust = this.gain(0, pan); gust.gain.setValueAtTime(0, at); gust.gain.linearRampToValueAtTime(0.6, at + 0.03); gust.gain.exponentialRampToValueAtTime(0.001, at + 1.8);
        const air = this.filter('lowpass', 7000, 0.7, gust); air.frequency.setValueAtTime(7000, at); air.frequency.exponentialRampToValueAtTime(160, at + 1.6);
        this.loop(noise(ctx, 2), air, at).stop(at + 1.9);

        for (let i = 0; i < 16; i++) {
            const t = at + 0.08 + (i / 16) ** 1.4 * 1.7, p = ctx.createStereoPanner(); p.pan.value = Math.random() * 1.8 - 0.9; p.connect(this.bus);
            const d = this.gain(0, p); d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(0.05 * (1 - i / 22), t + 0.006); d.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
            this.tone('sine', 2300 + Math.random() * 4200, d, t, t + 0.85);
        }
        this.close(5.5);
    }

    /** Salir a medio salto: se apaga sin chasquido. */
    cancel() { this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06); this.close(0.5); }

    close(seconds) {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => { this.sources.forEach((s) => { try { s.stop(); } catch { /* ya terminó */ } s.disconnect(); }); this.sources = []; this.out.disconnect(); }, seconds * 1000);
    }
}
