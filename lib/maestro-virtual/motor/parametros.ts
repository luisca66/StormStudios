/**
 * Valores del cuarteto vocal, en un solo lugar (REGLAS.md §3.5 y §5, D1–D2).
 * Curso Medrano, PDF de 2024, figuras de la p. 12: tesitura con sus extensiones
 * en rojo y separaciones máximas entre paréntesis; coinciden con el guion de
 * Luis (2025). Los usan el Maestro Virtual y el armonizador del secuenciador.
 */

export type SatbVoice = 'SOPRANO' | 'ALTO' | 'TENOR' | 'BASS';

export type Tesituras = Record<SatbVoice, { min: number; max: number; es: string; en: string }>;
export type Separacion = { upper: SatbVoice; lower: SatbVoice; max: number; maxSemitones: number };

/** Tesituras en números MIDI con Do4 = 60. */
export const CUARTETO_TESITURAS: Tesituras = {
  SOPRANO: { min: 60, max: 79, es: 'Do4–Sol5', en: 'C4–G5' },
  ALTO: { min: 55, max: 74, es: 'Sol3–Re5', en: 'G3–D5' },
  TENOR: { min: 47, max: 67, es: 'Si2–Sol4', en: 'B2–G4' },
  BASS: { min: 41, max: 59, es: 'Fa2–Si3', en: 'F2–B3' },
};

/** Separación máxima entre voces vecinas, como número de intervalo (12 = doceava). */
export const CUARTETO_SEPARACIONES: Separacion[] = [
  { upper: 'SOPRANO', lower: 'ALTO', max: 12, maxSemitones: 19 },
  { upper: 'ALTO', lower: 'TENOR', max: 10, maxSemitones: 16 },
  { upper: 'TENOR', lower: 'BASS', max: 15, maxSemitones: 24 },
];

export type OpcionesCuarteto = { tesituras: Tesituras; separaciones: Separacion[] };
export const CUARTETO: OpcionesCuarteto = { tesituras: CUARTETO_TESITURAS, separaciones: CUARTETO_SEPARACIONES };
