/**
 * Decisiones de Luis del 18-dic-2026 (CONTINUIDAD-POST-ASTRA.md §6).
 * Cada caso parte de una tarea correcta real y siembra un solo cambio.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseMidiBuffer, type VoiceData } from '../midi-parser';
import { revisar } from './motor';
import { FICHA_LECCION_6, FICHA_LECCION_7, FICHA_LECCION_8 } from './fichas';

const load = (file: string): VoiceData => {
  const bytes = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__', file));
  return parseMidiBuffer(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
};
const reglas = (hallazgos: ReturnType<typeof revisar>, severity: 'error' | 'info') =>
  hallazgos.filter(h => h.severity === severity).map(h => h.rule);

describe('Decisión 1 · el ritmo de L6–L8 se avisa sin contar como error', () => {
  const casos = [
    ['L6', 'Leccion_6_Do_mayor_correcta.mid', FICHA_LECCION_6, 'SATB_RHYTHM', 'enteras'],
    ['L7', 'Leccion_7_Soprano_Do_mayor_correcta.mid', FICHA_LECCION_7, 'MELODY_RHYTHM', 'cuartos'],
    ['L8', 'Leccion_8_tonalidades_variadas_correcta.mid', FICHA_LECCION_8, 'LINK_RHYTHM', 'dos mitades'],
  ] as const;
  it.each(casos)('%s: la tarea correcta no recibe aviso de ritmo', (_, file, ficha, regla) => {
    const h = revisar(load(file), ficha);
    expect(reglas(h, 'error')).toEqual([]);
    expect(reglas(h, 'info')).not.toContain(regla);
  });
  it.each(casos)('%s: con cada nota a la mitad de su duración, solo un aviso (sin errores)', (_, file, ficha, regla, figura) => {
    const d = load(file);
    for (const notes of Object.values(d.voices)) notes?.forEach(n => {
      n.tick /= 2; if (n.durationTicks !== undefined) n.durationTicks /= 2;
    });
    // Las armaduras se mueven con la música.
    d.keyChanges = d.keyChanges.map(k => ({ ...k, tick: k.tick / 2 }));
    const h = revisar(d, ficha);
    expect(reglas(h, 'error')).toEqual([]);
    const aviso = h.filter(x => x.rule === regla);
    expect(aviso).toHaveLength(1);
    expect(aviso[0].detailEs).toContain(figura);
    expect(aviso[0].detailEs).toContain('no cuenta como error');
  });
  it.each(casos)('%s: en 3/4, un aviso (sin errores)', (_, file, ficha, regla) => {
    const d = load(file);
    d.timeSignatures = [{ tick: 0, numerator: 3, denominator: 4 }];
    const h = revisar(d, ficha);
    expect(reglas(h, 'error')).toEqual([]);
    expect(reglas(h, 'info')).toContain(regla);
  });
});
