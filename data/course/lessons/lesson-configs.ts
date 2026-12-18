/**
 * lesson-configs.ts
 * Configuraciones de validación del Maestro Virtual por lección.
 * El API route usa el campo `validator` para enrutar al validador correcto
 * (ruteo explícito, no por coincidencia de substring en el id).
 */

import {
  FICHA_LECCION_1, FICHA_LECCION_2, FICHA_LECCION_3, FICHA_LECCION_4,
  FICHA_LECCION_6, FICHA_LECCION_7, FICHA_LECCION_8, FICHA_LECCION_9,
} from '@/lib/maestro-virtual/motor/fichas';

export type ValidatorKind = 'major-scales' | 'minor-scales' | 'modes' | 'triads' | 'satb' | 'satb-chords' | 'melodic-lines' | 'satb-links' | 'cadences';

export interface ValidatorConfig {
  id: string;
  validator: ValidatorKind;
  voiceCount: number;   // 1 = una voz · 4 = SATB
  activeRules: string[];
}

// Las reglas activas de cada lección viven en su ficha del motor único
// (lib/maestro-virtual/motor/fichas.ts); aquí solo se reflejan.
const config = (id: string, validator: ValidatorKind, voiceCount: number, ficha: { reglas: readonly string[] }): ValidatorConfig =>
  ({ id, validator, voiceCount, activeRules: [...ficha.reglas] });

const VALIDATOR_CONFIGS: Record<string, ValidatorConfig> = {
  '02-leccion-1': config('02-leccion-1', 'major-scales', 1, FICHA_LECCION_1),
  '03-leccion-2': config('03-leccion-2', 'modes', 1, FICHA_LECCION_2),
  '04-leccion-3': config('04-leccion-3', 'minor-scales', 1, FICHA_LECCION_3),
  '05-leccion-4': config('05-leccion-4', 'triads', 1, FICHA_LECCION_4),
  '07-leccion-6': config('07-leccion-6', 'satb-chords', 4, FICHA_LECCION_6),
  '08-leccion-7': config('08-leccion-7', 'melodic-lines', 1, FICHA_LECCION_7),
  '09-leccion-8': config('09-leccion-8', 'satb-links', 4, FICHA_LECCION_8),
  '10-leccion-9': config('10-leccion-9', 'cadences', 4, FICHA_LECCION_9),
};

/**
 * Devuelve la configuración de validación para una lección.
 * Retorna null si el lessonId no está registrado.
 */
export function getLessonConfig(lessonId: string): ValidatorConfig | null {
  return Object.prototype.hasOwnProperty.call(VALIDATOR_CONFIGS, lessonId)
    ? VALIDATOR_CONFIGS[lessonId]
    : null;
}
