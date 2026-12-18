/**
 * Fichas de lección del motor único (paso 3 del plan, REGLAS.md §6).
 *
 * Una ficha dice, solo con datos, qué pide la tarea y qué reglas del catálogo
 * se aplican y con qué valores. Las lecciones se mudan una por una; la
 * primera es la Lección 6. Las reglas que no estén en `reglas` no llegan al
 * alumno, así que `activeRules` deja de ser una lista decorativa (H1).
 */
import type { ReglaId } from './catalogo';
import { CUARTETO, type OpcionesCuarteto } from './parametros';

export type FichaAcordesSatb = {
  leccion: string;
  /** Lectura del archivo: acordes a cuatro voces, uno por ataque. */
  lectura: 'acordes-satb';
  /** Tonalidad mayor que mejor explica los acordes (grafías y armadura desempatan). */
  tonalidad: 'ajuste-de-acordes';
  tarea: { acordes: number; grados: 'uno-de-cada' };
  /** Por encima de este número de acordes no se revisa el archivo. */
  limiteAcordes: number;
  cuarteto: OpcionesCuarteto;
  reglas: readonly ReglaId[];
};

export const FICHA_LECCION_6: FichaAcordesSatb = {
  leccion: '07-leccion-6',
  lectura: 'acordes-satb',
  tonalidad: 'ajuste-de-acordes',
  tarea: { acordes: 7, grados: 'uno-de-cada' },
  limiteAcordes: 64,
  cuarteto: CUARTETO,
  reglas: [
    'SATB_NO_CHORDS', 'SATB_FILE_LIMIT', 'SATB_KEY',
    'SATB_VOICE_NOTES', 'SATB_MISSING_VOICE', 'SATB_UNRECOGNIZED',
    'SATB_FOREIGN_NOTE', 'SATB_ENHARMONIC', 'SATB_MISSING_SPELLING',
    'SATB_MISSING_ROOT', 'SATB_MISSING_THIRD', 'SATB_INCOMPLETE_DIMINISHED',
    'SATB_LEADING_TONE_DOUBLED', 'SATB_RANGE', 'SATB_VOICE_CROSSING',
    'SATB_SPACING', 'SATB_CHORD_INFO', 'SATB_MISSING_DEGREE',
    'SATB_DUPLICATE_DEGREE', 'SATB_CHORD_COUNT',
  ],
};
