/**
 * Criterios comunes para reconocer la tonalidad (H7, REGLAS.md §3.6).
 *
 * Cada lección conserva su manera de leer la tarea: L1 y L3 por armadura, L2
 * por la primera nota, L6 por ajuste de acordes, L7 por ajuste melódico, L8
 * por enlace y L9 por cadencia. Lo que comparten vive aquí:
 * 1. la armadura escrita y vigente en un momento del archivo;
 * 2. las grafías escritas como prueba de la tonalidad (Fa♯ y Sol♭ no son lo mismo);
 * 3. el desempate por prioridades: gana el primer criterio que distinga.
 */
import type { VoiceData } from '../midi-parser';
import { parseSpelling, sameSpelling, type Spelling } from '../spelling';

/** 1. La armadura vigente en `tick`: la última escrita en o antes de ese momento. */
export function armaduraVigente<M extends { key: string }>(data: VoiceData, tick: number, modelos: readonly M[]): M | undefined {
  const change = data.keyChanges.filter(c => c.tick <= tick).sort((a, b) => a.tick - b.tick).at(-1);
  return modelos.find(m => m.key === change?.key);
}

/**
 * 2. Cuántas notas están escritas con alguna grafía de la tonalidad.
 * Con `mismaAltura`, la grafía escrita además debe corresponder a la nota que suena.
 */
export function grafiasCoincidentes(
  notas: readonly { midi: number; spelling?: string }[],
  grafias: readonly { spelling: Spelling; pc?: number }[],
  mismaAltura = false,
): number {
  return notas.filter(n => {
    const escrita = parseSpelling(n.spelling);
    return escrita && grafias.some(g => (!mismaAltura || g.pc === n.midi % 12) && sameSpelling(g.spelling, escrita));
  }).length;
}

/** 3. El candidato con mejor puntaje, comparando criterio por criterio (el primero que distinga decide). */
export function mejorPorPrioridades<M>(candidatos: readonly M[], puntaje: (m: M) => number[]): M {
  let best: { m: M; score: number[] } | undefined;
  for (const m of candidatos) {
    const score = puntaje(m);
    const i = best ? score.findIndex((v, k) => Math.abs(v - best!.score[k]) > 1e-9) : 0;
    if (!best || (i >= 0 && score[i] > best.score[i])) best = { m, score };
  }
  return best!.m;
}
