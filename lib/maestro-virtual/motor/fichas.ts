/**
 * Fichas de lección del motor único (REGLAS.md §6).
 *
 * Cada ficha dice, solo con datos, cómo se lee el archivo de la tarea
 * (`lectura`), qué pide la tarea y qué reglas del catálogo se aplican, con qué
 * valores. `motor.ts` revisa cualquier lección a partir de su ficha y deja
 * pasar al alumno solo las reglas activas (`reglas`). Agregar una lección es,
 * sobre todo, escribir su ficha; solo se programa algo cuando hace falta una
 * lectura o una regla que todavía no existe.
 */
import { CATALOGO, type ReglaId } from './catalogo';
import { CUARTETO, type OpcionesCuarteto } from './parametros';
import type { Ritmo } from '../ritmo';

export type Lectura =
  | 'escalas-mayores'    // L1: un bloque por armadura
  | 'modos'              // L2: bloques de 8 notas desde una tónica
  | 'escalas-menores'    // L3: un bloque por armadura de la relativa mayor
  | 'series-de-triadas'  // L4: series alineadas con tolerancia
  | 'acordes-satb'       // L6: acordes a cuatro voces
  | 'melodia'            // L7: una voz
  | 'enlaces-satb'       // L8: parejas de acordes
  | 'cadencias';         // L9: grupos de acordes por compás y armadura

type Base<L extends Lectura> = { leccion: string; lectura: L; reglas: readonly ReglaId[] };

export type FichaEscalasMayores = Base<'escalas-mayores'>;
export type FichaModos = Base<'modos'>;
export type FichaEscalasMenores = Base<'escalas-menores'>;
export type FichaSeriesDeTriadas = Base<'series-de-triadas'>;
export type FichaAcordesSatb = Base<'acordes-satb'> & {
  tonalidad: 'ajuste-de-acordes';
  tarea: { acordes: number; grados: 'uno-de-cada' };
  limiteAcordes: number;
  cuarteto: OpcionesCuarteto;
  ritmo: Ritmo;
};
export type FichaMelodia = Base<'melodia'> & {
  tarea: { notas: number; empiezaYTerminaEnTonica: true };
  limiteNotas: number;
  cuarteto: OpcionesCuarteto;
  notaRepetida: boolean;
  ritmo: Ritmo;
};
export type FichaEnlacesSatb = Base<'enlaces-satb'> & {
  tarea: { acordes: number };
  limiteAcordes: number;
  cuarteto: OpcionesCuarteto;
  ritmo: Ritmo;
};
export type FichaCadencias = Base<'cadencias'> & {
  tarea: { acordes: number };
  limiteAcordes: number;
  cuarteto: OpcionesCuarteto;
};
export type Ficha =
  | FichaEscalasMayores | FichaModos | FichaEscalasMenores | FichaSeriesDeTriadas
  | FichaAcordesSatb | FichaMelodia | FichaEnlacesSatb | FichaCadencias;

/** Todas las reglas vigentes del catálogo que empiezan con alguno de los prefijos. */
const vigentes = (...prefijos: string[]): ReglaId[] =>
  (Object.keys(CATALOGO) as ReglaId[]).filter(id =>
    prefijos.some(p => id.startsWith(p)) && !(CATALOGO[id] as { sinUso?: true }).sinUso);

/** Construcción a cuatro voces (REGLAS.md §3.5), compartida por L6, L8 y L9. */
const CONSTRUCCION_SATB: ReglaId[] = [
  'SATB_VOICE_NOTES', 'SATB_MISSING_VOICE', 'SATB_UNRECOGNIZED',
  'SATB_FOREIGN_NOTE', 'SATB_ENHARMONIC', 'SATB_MISSING_SPELLING',
  'SATB_MISSING_ROOT', 'SATB_MISSING_THIRD', 'SATB_INCOMPLETE_DIMINISHED',
  'SATB_LEADING_TONE_DOUBLED', 'SATB_RANGE', 'SATB_VOICE_CROSSING', 'SATB_SPACING',
];
const ARMONICAS: ReglaId[] = vigentes('HARMONIC_');

export const FICHA_LECCION_1: FichaEscalasMayores = { leccion: '02-leccion-1', lectura: 'escalas-mayores', reglas: vigentes('SCALE_') };
export const FICHA_LECCION_2: FichaModos = { leccion: '03-leccion-2', lectura: 'modos', reglas: vigentes('MODE_') };
export const FICHA_LECCION_3: FichaEscalasMenores = { leccion: '04-leccion-3', lectura: 'escalas-menores', reglas: vigentes('MINOR_') };
export const FICHA_LECCION_4: FichaSeriesDeTriadas = { leccion: '05-leccion-4', lectura: 'series-de-triadas', reglas: vigentes('TRIAD_') };

export const FICHA_LECCION_6: FichaAcordesSatb = {
  leccion: '07-leccion-6',
  lectura: 'acordes-satb',
  tonalidad: 'ajuste-de-acordes',
  tarea: { acordes: 7, grados: 'uno-de-cada' },
  limiteAcordes: 64,
  cuarteto: CUARTETO,
  ritmo: { pulsos: 4, es: 'enteras (un acorde por compás)', en: 'whole notes (one chord per measure)' },
  reglas: [
    'SATB_NO_CHORDS', 'SATB_FILE_LIMIT', 'SATB_KEY', ...CONSTRUCCION_SATB,
    'SATB_CHORD_INFO', 'SATB_MISSING_DEGREE', 'SATB_DUPLICATE_DEGREE', 'SATB_CHORD_COUNT', 'SATB_RHYTHM',
  ],
};

export const FICHA_LECCION_7: FichaMelodia = {
  leccion: '08-leccion-7',
  lectura: 'melodia',
  tarea: { notas: 8, empiezaYTerminaEnTonica: true },
  limiteNotas: 64,
  cuarteto: CUARTETO,
  notaRepetida: false,
  ritmo: { pulsos: 1, es: 'cuartos', en: 'quarter notes' },
  reglas: [...vigentes('MELODY_'), ...vigentes('MELODIC_')],
};

export const FICHA_LECCION_8: FichaEnlacesSatb = {
  leccion: '09-leccion-8',
  lectura: 'enlaces-satb',
  tarea: { acordes: 16 },
  limiteAcordes: 64,
  cuarteto: CUARTETO,
  ritmo: { pulsos: 2, es: 'dos mitades por compás', en: 'two half notes per measure' },
  reglas: [
    'SATB_NO_CHORDS', 'SATB_FILE_LIMIT', ...CONSTRUCCION_SATB, ...vigentes('LINK_'),
    'MELODIC_FORBIDDEN_INTERVAL', 'MELODIC_LEADING_TONE_OCTAVE', 'MELODIC_DIMINISHED_UNRESOLVED',
    ...ARMONICAS,
  ],
};

export const FICHA_LECCION_9: FichaCadencias = {
  leccion: '10-leccion-9',
  lectura: 'cadencias',
  tarea: { acordes: 11 },
  limiteAcordes: 64,
  cuarteto: CUARTETO,
  reglas: [
    ...vigentes('CADENCE_'), ...CONSTRUCCION_SATB,
    'MELODIC_FORBIDDEN_INTERVAL', 'MELODIC_LEADING_TONE_OCTAVE', 'MELODIC_DIMINISHED_UNRESOLVED', 'MELODIC_SUCCESSIVE_LEAPS',
    ...ARMONICAS,
  ],
};

export const FICHAS: Record<string, Ficha> = Object.fromEntries([
  FICHA_LECCION_1, FICHA_LECCION_2, FICHA_LECCION_3, FICHA_LECCION_4,
  FICHA_LECCION_6, FICHA_LECCION_7, FICHA_LECCION_8, FICHA_LECCION_9,
].map(f => [f.leccion, f]));

export const fichaDe = (leccion: string): Ficha | undefined =>
  Object.prototype.hasOwnProperty.call(FICHAS, leccion) ? FICHAS[leccion] : undefined;
