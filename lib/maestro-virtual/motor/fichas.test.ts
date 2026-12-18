import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseMidiBuffer } from '../midi-parser';
import { validateLesson6SatbChords } from '../satb-chords-validator';
import { FICHAS, FICHA_LECCION_6 } from './fichas';
import { revisar } from './motor';
import { CATALOGO } from './catalogo';
import { getLessonConfig } from '@/data/course/lessons/lesson-configs';
import { CUARTETO } from './parametros';

const load = (file: string) => {
  const bytes = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__/referencia/leccion-6', file));
  return parseMidiBuffer(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
};
const errores = (f: ReturnType<typeof validateLesson6SatbChords>) => f.filter(x => x.severity === 'error').map(x => `${x.rule}@${x.position}`);

describe('ficha de la Lección 6', () => {
  const correcta = load('Leccion_6_La_mayor_correcta.mid');
  const conErrores = load('Leccion_6_Si_bemol_mayor_errores.mid');

  it('la ficha publicada da el resultado de siempre', () => {
    expect(errores(validateLesson6SatbChords(correcta))).toEqual([]);
    expect(errores(validateLesson6SatbChords(conErrores))).toHaveLength(7);
  });

  it('los valores salen de la ficha, no del código', () => {
    const tesituraEstrecha = { ...CUARTETO.tesituras, SOPRANO: { ...CUARTETO.tesituras.SOPRANO, max: 72 } };
    const ficha = { ...FICHA_LECCION_6, cuarteto: { ...CUARTETO, tesituras: tesituraEstrecha } };
    expect(errores(validateLesson6SatbChords(correcta, ficha)).some(e => e.startsWith('SATB_RANGE'))).toBe(true);
    expect(errores(validateLesson6SatbChords(correcta, { ...FICHA_LECCION_6, tarea: { ...FICHA_LECCION_6.tarea, acordes: 8 } })))
      .toEqual(['SATB_CHORD_COUNT@0']);
  });

  it('solo llegan al alumno las reglas activas de la ficha', () => {
    const sinSensible = { ...FICHA_LECCION_6, reglas: FICHA_LECCION_6.reglas.filter(r => r !== 'SATB_LEADING_TONE_DOUBLED') };
    const antes = errores(revisar(conErrores, FICHA_LECCION_6) as ReturnType<typeof validateLesson6SatbChords>);
    const despues = errores(revisar(conErrores, sinSensible) as ReturnType<typeof validateLesson6SatbChords>);
    expect(antes.filter(e => !e.startsWith('SATB_LEADING_TONE_DOUBLED'))).toEqual(despues);
    expect(despues).toHaveLength(6);
  });
});

describe('fichas del motor único', () => {
  it('cada lección del sitio con Maestro tiene ficha, y sus reglas están en el catálogo', () => {
    for (const [id, ficha] of Object.entries(FICHAS)) {
      expect(ficha.leccion).toBe(id);
      expect(getLessonConfig(id)?.activeRules).toEqual([...ficha.reglas]);
      expect(ficha.reglas.filter(r => !(r in CATALOGO)), id).toEqual([]);
      expect(new Set(ficha.reglas).size, id).toBe(ficha.reglas.length);
    }
    expect(Object.keys(FICHAS)).toHaveLength(8);
  });
});
