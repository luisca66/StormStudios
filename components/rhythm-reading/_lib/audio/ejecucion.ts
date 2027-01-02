/**
 * Agenda una pasada completa (cuenta, clics y, si toca, el modelo) en el reloj de
 * audio. Todo se programa de una vez y cuelga de un solo nodo, así que detener es
 * desconectarlo.
 */
import { getAudioContext, getMasterGain, getTotalLatencyMs, initAudio } from "./engine";
import { loadBuffer } from "./samples";
import { TIMBRES } from "./timbres";
import type { TimbreId } from "./timbres";
import { largoCompas, PULSO, sonidosDe, tiemposDe } from "../tipos";
import type { Patron } from "../tipos";

export type Clic = "todos" | "uno" | "ninguno";

export interface Pasada {
  patron: Patron;
  bpm: number;
  /** Compases de cuenta antes de empezar. */
  cuenta: number;
  clic: Clic;
  /** Compases del patrón sin clic (base 0). */
  mudos?: number[];
  /** Suena el patrón. */
  modelo: boolean;
  /** Tono sostenido (bloque A y dictados) o percusión. */
  sostener: boolean;
}

export interface EnCurso {
  /** Primer tiempo del patrón en performance.now(), estimado al arrancar. */
  inicioMs: number;
  /** El mismo instante medido ahora: al terminar se usa la mediana de varias medidas. */
  medirInicioMs: () => number;
  /** Retraso de la salida de audio, medido ahora: al arrancar el navegador puede reportar cero. */
  medirLatenciaMs: () => number;
  /** Dieciseisavos transcurridos desde el inicio del patrón (negativo en la cuenta). */
  posicion: () => number;
  detener: () => void;
}

const ESPERA = 0.12;

function clic(ctx: AudioContext, bus: AudioNode, fuerte: boolean, t: number) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "square";
  o.frequency.value = fuerte ? 1000 : 800;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(fuerte ? 0.24 : 0.12, t + 0.004);
  g.gain.linearRampToValueAtTime(0, t + 0.05);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + 0.07);
}

function tono(ctx: AudioContext, bus: AudioNode, t: number, dur?: number) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "triangle";
  o.frequency.value = 392;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.5, t + 0.012);
  g.gain.linearRampToValueAtTime(0.32, t + 0.12);
  o.connect(g).connect(bus);
  o.start(t);
  const soltar = (fin: number) => {
    g.gain.cancelScheduledValues(fin);
    g.gain.setTargetAtTime(0, fin, 0.025);
    o.stop(fin + 0.2);
  };
  // Se suelta un poco antes para que dos notas seguidas no parezcan una.
  if (dur !== undefined) {
    g.gain.setValueAtTime(0.32, Math.max(t + 0.12, t + dur - 0.06));
    g.gain.linearRampToValueAtTime(0, t + dur - 0.02);
    o.stop(t + dur);
  }
  return soltar;
}

export async function ejecutar(p: Pasada, timbre: TimbreId): Promise<EnCurso> {
  await initAudio();
  const ctx = getAudioContext();
  const buffer = p.modelo && !p.sostener ? await loadBuffer(TIMBRES.find((x) => x.id === timbre)!.url) : null;
  const bus = ctx.createGain();
  bus.connect(getMasterGain());

  const s16 = 60 / p.bpm / PULSO;
  const compas = largoCompas(p.patron.compas);
  const arranque = ctx.currentTime + ESPERA;
  const inicio = arranque + p.cuenta * compas * s16;
  const inicioMs = performance.now() + (inicio - ctx.currentTime) * 1000;

  for (let m = -p.cuenta; m < p.patron.compases.length; m++) {
    if (m >= 0 && (p.clic === "ninguno" || p.mudos?.includes(m))) continue;
    for (let b = 0; b < tiemposDe(p.patron.compas); b++) {
      if (m >= 0 && p.clic === "uno" && b) continue;
      clic(ctx, bus, b === 0, inicio + (m * compas + b * PULSO) * s16);
    }
  }
  if (p.modelo) for (const s of sonidosDe(p.patron)) {
    const t = inicio + s.inicio * s16;
    if (buffer) {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(bus);
      src.start(t);
    } else tono(ctx, bus, t, p.sostener ? s.duracion * s16 : Math.min(0.18, s.duracion * s16));
  }
  return {
    inicioMs, medirLatenciaMs: getTotalLatencyMs,
    // Un AudioContext recién creado tarda en echar a andar: la estimación inicial
    // puede quedar decenas de ms adelantada y todo parecería tocado tarde.
    medirInicioMs: () => performance.now() + (inicio - ctx.currentTime) * 1000,
    posicion: () => (ctx.currentTime - inicio) / s16,
    detener: () => bus.disconnect(),
  };
}

/** Tono del alumno mientras mantiene presionado. Devuelve cómo soltarlo. */
export function tonoPresionado(): () => void {
  const ctx = getAudioContext();
  const soltar = tono(ctx, getMasterGain(), ctx.currentTime);
  return () => soltar(ctx.currentTime);
}
