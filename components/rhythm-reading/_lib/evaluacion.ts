import { duracionDe, esSilencio, PULSO, sonidosDe } from "./tipos";
import type { Patron } from "./tipos";

/** Un toque: cuándo bajó y cuándo se soltó (ms). `fin` falta si sigue presionado. */
export interface Toque { t: number; fin?: number }

export type EstadoNota = "bien" | "temprano" | "tarde" | "omitida" | "corta" | "larga";
export interface NotaEvaluada {
  evento: number;
  celula: string;
  estado: EstadoNota;
  /** Positivo = tarde. */
  errorMs: number | null;
}
export interface Resultado {
  notas: NotaEvaluada[];
  /** Toques que no corresponden a ninguna nota; `enSilencio` si cayeron en un silencio. */
  extras: { ms: number; enSilencio: boolean }[];
  aciertos: number;
  score: number;
  aprobado: boolean;
  /** Tendencia: mediana del error de las notas tocadas (ms). */
  sesgoMs: number;
}

/** Aciertos necesarios. Con pocas notas equivale a no fallar ninguna. */
export const UMBRAL = 85;
const VENTANA_MS = 150;

export function mediana(xs: number[]): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Ventana de acierto: fija y humana (±150 ms), y nunca mayor que 45 % de la
 * distancia entre las dos notas más cercanas, para que no se encimen.
 */
export function ventanaDe(p: Patron, bpm: number): number {
  const ms16 = 60000 / bpm / PULSO;
  const s = sonidosDe(p);
  let menor = Infinity;
  for (let i = 1; i < s.length; i++) menor = Math.min(menor, s[i].inicio - s[i - 1].inicio);
  return Math.min(VENTANA_MS, menor * ms16 * 0.45);
}

export function evaluar(
  p: Patron,
  toques: Toque[],
  { inicioMs, bpm, latenciaMs = 0, sostener = false }: { inicioMs: number; bpm: number; latenciaMs?: number; sostener?: boolean },
): Resultado {
  const ms16 = 60000 / bpm / PULSO;
  const v = ventanaDe(p, bpm);
  const eventos = p.compases.flat();
  const sonidos = sonidosDe(p);
  const esperado = sonidos.map((s) => inicioMs + latenciaMs + s.inicio * ms16);

  // Empareja primero las parejas más cercanas. Fuera de la ventana, hasta el
  // doble, el toque se reconoce como adelantado o atrasado, sin contar como acierto.
  const pares: { n: number; k: number; d: number }[] = [];
  esperado.forEach((e, n) => toques.forEach((q, k) => {
    const d = q.t - e;
    if (Math.abs(d) <= v * 2) pares.push({ n, k, d });
  }));
  pares.sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
  const deNota = new Map<number, { k: number; d: number }>();
  const usados = new Set<number>();
  for (const { n, k, d } of pares) {
    if (deNota.has(n) || usados.has(k)) continue;
    deNota.set(n, { k, d });
    usados.add(k);
  }

  const notas = sonidos.map((s, n): NotaEvaluada => {
    const base = { evento: s.evento, celula: eventos[s.evento].celula };
    const m = deNota.get(n);
    if (!m) return { ...base, estado: "omitida", errorMs: null };
    let estado: EstadoNota = Math.abs(m.d) <= v ? "bien" : m.d < 0 ? "temprano" : "tarde";
    if (estado === "bien" && sostener) {
      const ideal = s.duracion * ms16;
      const real = (toques[m.k].fin ?? Infinity) - toques[m.k].t;
      const sigueSilencio = n + 1 < sonidos.length && sonidos[n + 1].inicio > s.inicio + s.duracion;
      if (s.duracion >= 2 * PULSO && real < ideal * 0.6) estado = "corta";
      else if (sigueSilencio && real > ideal + PULSO * ms16 * 0.5) estado = "larga";
    }
    return { ...base, estado, errorMs: Math.round(m.d) };
  });

  const extras = toques.flatMap((q, k) => {
    if (usados.has(k)) return [];
    const pos = (q.t - inicioMs - latenciaMs) / ms16;
    let t = 0;
    let enSilencio = false;
    for (const e of eventos) {
      const d = duracionDe(e.figura);
      if (pos >= t && pos < t + d) enSilencio = esSilencio(e.figura);
      t += d;
    }
    return [{ ms: q.t - inicioMs - latenciaMs, enSilencio }];
  });

  const aciertos = notas.filter((n) => n.estado === "bien").length;
  // Tocar de más resta igual que omitir: así aporrear nunca aprueba.
  const score = Math.round((aciertos / Math.max(1, notas.length + extras.length)) * 100);
  return {
    notas, extras, aciertos, score, aprobado: score >= UMBRAL,
    sesgoMs: Math.round(mediana(notas.flatMap((n) => (n.errorMs === null ? [] : [n.errorMs])))),
  };
}

/**
 * Etapa 1: mide el retraso propio del equipo (bocinas Bluetooth, por ejemplo) con
 * la mediana de la distancia de cada toque al pulso más cercano, y evalúa sin él.
 */
export function evaluarPulso(p: Patron, toques: Toque[], o: { inicioMs: number; bpm: number; latenciaMs?: number }) {
  const pulso = 60000 / o.bpm;
  const lat = o.latenciaMs ?? 0;
  const errores = toques.map((q) => {
    const x = q.t - o.inicioMs - lat;
    return x - Math.round(x / pulso) * pulso;
  });
  const ajusteMs = Math.round(Math.max(-300, Math.min(300, mediana(errores))));
  return { ajusteMs, resultado: evaluar(p, toques, { ...o, latenciaMs: lat + ajusteMs }) };
}
