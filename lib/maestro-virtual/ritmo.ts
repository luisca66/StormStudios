/**
 * Aviso de ritmo para L6–L8 (decisión de Luis, 18-dic-2026): estas lecciones
 * enseñan acordes y enlaces, no ritmo, así que un ritmo distinto del que pide la
 * tarea se avisa sin contar como error.
 */
import type { VoiceData } from './midi-parser';

export type Ritmo = { pulsos: number; es: string; en: string };
export type AvisoRitmo = {
  rule: 'SATB_RHYTHM' | 'MELODY_RHYTHM' | 'LINK_RHYTHM';
  severity: 'info'; position: number;
  titleEs: string; titleEn: string; detailEs: string; detailEn: string;
};

const REGLA = { 'acordes-satb': 'SATB_RHYTHM', melodia: 'MELODY_RHYTHM', 'enlaces-satb': 'LINK_RHYTHM' } as const;

export function avisoRitmo(data: VoiceData, lectura: keyof typeof REGLA, ritmo: Ritmo): AvisoRitmo[] {
  const unidad = ritmo.pulsos * data.ticksPerBeat;
  const notas = Object.values(data.voices).flatMap(v => v ?? []);
  if (!notas.length) return [];
  const compas = (data.timeSignatures ?? []).every(t => t.numerator === 4 && t.denominator === 4);
  // Tolera la pequeña separación que algunos secuenciadores dejan al final de cada nota.
  const figura = notas.every(n => n.tick % unidad === 0 &&
    (n.durationTicks === undefined || Math.abs(n.durationTicks - unidad) <= unidad / 8));
  if (compas && figura) return [];
  return [{
    rule: REGLA[lectura], severity: 'info', position: 0,
    titleEs: 'Revisa también el ritmo.', titleEn: 'Check the rhythm too.',
    detailEs: `La tarea pide ${ritmo.es} en compás de 4/4. Esto no cuenta como error.`,
    detailEn: `The assignment asks for ${ritmo.en} in 4/4. This does not count as an error.`,
  }];
}
