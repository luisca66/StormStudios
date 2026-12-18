/**
 * Variantes documentadas de la Lección 9 (revisión de Astra §1): compás y
 * duraciones que el Maestro debe poder medir antes de juzgar las cadencias.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseMidiBuffer, type VoiceData } from './midi-parser';
import { validateLesson9Cadences } from './cadences-validator';

const load = (file: string): VoiceData => {
  const bytes = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__/referencia/leccion-9', file));
  return parseMidiBuffer(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
};
const errors = (d: VoiceData) => validateLesson9Cadences(d).filter(f => f.severity === 'error').map(f => `${f.rule}@${f.position}`);

describe('Lección 9 · variantes de compás y duración', () => {
  const ok = load('Leccion_9_cadencias_correcta.mid');

  it('la tarea correcta aprueba', () => {
    expect(errors(ok)).toEqual([]);
  });
  it('compás de 3/4: un solo aviso, sin juzgar pulsos ni compases con una medida equivocada', () => {
    const d = structuredClone(ok);
    d.timeSignatures = [{ tick: 0, numerator: 3, denominator: 4 }];
    expect(errors(d)).toEqual(['CADENCE_TIME_SIGNATURE@0']);
  });
  it('4/4 declarado explícitamente: aprueba', () => {
    const d = structuredClone(ok);
    d.timeSignatures = [{ tick: 0, numerator: 4, denominator: 4 }];
    expect(errors(d)).toEqual([]);
  });
  it('una nota sin duración conocida: no se da por buena la duración', () => {
    const d = structuredClone(ok);
    delete d.voices.TENOR![2].durationTicks;
    expect(errors(d)).toEqual(['CADENCE_DURATION@0']);
  });
});
