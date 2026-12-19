/**
 * Motor único del Maestro Virtual (REGLAS.md §6).
 *
 * `revisar` recibe el MIDI ya leído y la ficha de la lección. La ficha elige la
 * lectura del archivo (cómo se agrupan notas, acordes, series o cadencias) y da
 * los valores; las reglas comunes viven en `satb-chords-validator.ts`
 * (construcción), `voice-leading.ts` (movimientos) y `spelling.ts` (grafías).
 * Al final solo pasan las reglas activas de la ficha, ordenadas como siempre.
 */
import type { VoiceData } from '../midi-parser';
import * as escalasMayores from '../scale-validator';
import * as modos from '../modes-validator';
import * as escalasMenores from '../minor-scale-validator';
import * as triadas from '../complete-triads-validator';
import * as acordes from '../satb-chords-validator';
import * as melodias from '../melodic-lines-validator';
import * as enlaces from '../satb-links-validator';
import * as cadencias from '../cadences-validator';
import type { Ficha } from './fichas';
import { avisoRitmo } from '../ritmo';

/** Formato común de lo que se le dice al alumno (errores y descripciones). */
export type Hallazgo = {
  rule: string;
  severity: 'error' | 'warning' | 'info';
  position: number;
  titleEs: string; titleEn: string; detailEs: string; detailEn: string;
};

function leer(data: VoiceData, ficha: Ficha): Hallazgo[] {
  switch (ficha.lectura) {
    case 'escalas-mayores': return escalasMayores.validateLesson1Scales(data);
    case 'modos': return modos.validateLesson2Modes(data);
    case 'escalas-menores': return escalasMenores.validateMinorScales(data);
    case 'series-de-triadas': return triadas.validateCompleteLesson4Triads(data);
    case 'acordes-satb': return [...acordes.validateLesson6SatbChords(data, ficha), ...avisoRitmo(data, ficha.lectura, ficha.ritmo)];
    case 'melodia': return [...melodias.validateLesson7MelodicLine(data, ficha), ...avisoRitmo(data, ficha.lectura, ficha.ritmo)];
    case 'enlaces-satb': return [...enlaces.validateLesson8SatbLinks(data, ficha), ...avisoRitmo(data, ficha.lectura, ficha.ritmo)];
    case 'cadencias': return cadencias.validateLesson9Cadences(data, ficha);
  }
}

export function revisar(data: VoiceData, ficha: Ficha): Hallazgo[] {
  const activas = new Set<string>(ficha.reglas);
  return leer(data, ficha).filter(h => activas.has(h.rule));
}
