import type { Fallos } from "./generador";
import { ETAPAS } from "./etapas";
import type { Resultado } from "./evaluacion";

export const CLAVE = "storm-lectura-ritmica-v2";
const EVENTO = "storm-lectura-ritmica-cambio";

export const PASOS = ["escucha", "eco", "lee", "completa", "dictado"] as const;
export type Paso = (typeof PASOS)[number];
export const RETOS = ["tempo", "uno", "mudo"] as const;
export type Reto = (typeof RETOS)[number];

export interface Progreso {
  etapa: number;
  /** Pasos superados por etapa. La etapa 1 solo usa «lee». */
  pasos: Record<number, Paso[]>;
  retos: Record<number, Reto[]>;
  fallos: Fallos;
  /** Retraso medido en la etapa 1. */
  ajusteMs: number;
  /** Retraso de la salida de audio con que se midió: el ajuste solo sirve con esa salida. */
  ajusteLat?: number;
}
export const VACIO: Progreso = { etapa: 1, pasos: {}, retos: {}, fallos: {}, ajusteMs: 0 };

const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Nunca confía en lo guardado: descarta lo que no reconoce. */
export function leerProgreso(raw: string | null): Progreso {
  try {
    const v = objeto(JSON.parse(raw ?? "null"));
    const listas = <T extends string>(x: unknown, validos: readonly T[]) => {
      const o = objeto(x);
      return Object.fromEntries(ETAPAS.flatMap(({ n }) => {
        const l = o[n];
        return Array.isArray(l) ? [[n, validos.filter((p) => l.includes(p))]] : [];
      })) as Record<number, T[]>;
    };
    const celulas = new Set(ETAPAS.flatMap((e) => [...e.nuevas, ...e.repaso]));
    const fallos = Object.fromEntries(Object.entries(objeto(v.fallos))
      .filter(([c, n]) => celulas.has(c) && typeof n === "number" && n > 0 && n <= 20)) as Fallos;
    const etapa = Number(v.etapa);
    const ajuste = Number(v.ajusteMs);
    const lat = v.ajusteLat;
    return {
      etapa: Number.isInteger(etapa) && etapa >= 1 && etapa <= ETAPAS.length ? etapa : 1,
      pasos: listas(v.pasos, PASOS), retos: listas(v.retos, RETOS), fallos,
      ajusteMs: Number.isFinite(ajuste) && Math.abs(ajuste) <= 300 ? ajuste : 0,
      ...(typeof lat === "number" && lat >= 0 && lat <= 2000 ? { ajusteLat: lat } : {}),
    };
  } catch {
    return VACIO;
  }
}

/** Ajuste de la etapa 1, si se midió con la misma salida de audio que suena ahora. */
export const ajustePara = (p: Progreso, latenciaMs: number): number =>
  p.ajusteLat !== undefined && Math.abs(p.ajusteLat - latenciaMs) < 40 ? p.ajusteMs : 0;

/** Una etapa se supera con «lee» y «dictado»; la 1, con su único ejercicio. */
export const superada = (p: Progreso, n: number): boolean => {
  const l = p.pasos[n] ?? [];
  return l.includes("lee") && (n === 1 || l.includes("dictado"));
};

const unir = <T,>(l: T[] | undefined, x: T): T[] => (l?.includes(x) ? l : [...(l ?? []), x]);
export const conPaso = (p: Progreso, n: number, paso: Paso): Progreso => ({ ...p, pasos: { ...p.pasos, [n]: unir(p.pasos[n], paso) } });
export const conReto = (p: Progreso, n: number, reto: Reto): Progreso => ({ ...p, retos: { ...p.retos, [n]: unir(p.retos[n], reto) } });

/** Sube la cuenta de las células que fallaron y baja la de las que salieron bien. */
export function conFallos(p: Progreso, r: Resultado): Progreso {
  const fallos = { ...p.fallos };
  const porCelula = new Map<string, boolean>();
  for (const n of r.notas) porCelula.set(n.celula, (porCelula.get(n.celula) ?? true) && n.estado === "bien");
  for (const [c, bien] of porCelula) {
    const x = Math.max(0, Math.min(20, (fallos[c] ?? 0) + (bien ? -1 : 2)));
    if (x) fallos[c] = x; else delete fallos[c];
  }
  return { ...p, fallos };
}

// ── Almacén del navegador (useSyncExternalStore) ─────────────────────────────

let memoria: { raw: string | null; valor: Progreso } | null = null;
let sinDisco = false;

export function progresoActual(): Progreso {
  if (sinDisco && memoria) return memoria.valor;
  let raw: string | null = null;
  try { raw = localStorage.getItem(CLAVE); } catch { /* almacenamiento bloqueado */ }
  if (!memoria || memoria.raw !== raw) memoria = { raw, valor: leerProgreso(raw) };
  return memoria.valor;
}
export const progresoServidor = (): Progreso => VACIO;

export function guardar(cambio: (p: Progreso) => Progreso): void {
  const valor = cambio(progresoActual());
  const raw = JSON.stringify(valor);
  memoria = { raw, valor };
  // Si el navegador no deja guardar, el progreso vive al menos hasta cerrar la página.
  try { localStorage.setItem(CLAVE, raw); sinDisco = false; } catch { sinDisco = true; }
  window.dispatchEvent(new Event(EVENTO));
}
export const guardadoBloqueado = (): boolean => sinDisco;

export function suscribir(cb: () => void): () => void {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENTO, cb);
  return () => { window.removeEventListener("storage", cb); window.removeEventListener(EVENTO, cb); };
}
