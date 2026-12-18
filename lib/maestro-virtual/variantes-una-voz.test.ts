/**
 * Variantes documentadas de las tareas de una voz (L1–L3), a partir de tareas
 * correctas reales. Cada caso dice qué error se sembró, dónde, qué reglas deben
 * detectarlo y cuáles NO deben aparecer. Reproduce los hallazgos de la
 * revisión de Astra (docs/maestro-virtual/REVISION-ASTRA.md §1).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseMidiBuffer, type ParsedNote, type VoiceData } from './midi-parser';
import { validateLesson1Scales } from './scale-validator';
import { validateLesson2Modes } from './modes-validator';
import { validateMinorScales } from './minor-scale-validator';

type Feedback = { rule: string; severity: string; position: number; degree?: string; titleEs: string; titleEn: string; detailEs: string; detailEn: string };

const load = (lesson: string, file: string): VoiceData => {
  const bytes = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__/referencia', lesson, file));
  return parseMidiBuffer(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
};

/** Copia con la voz de soprano ordenada; `edit` la modifica. */
function variant(data: VoiceData, edit: (soprano: ParsedNote[], d: VoiceData) => void): VoiceData {
  const copy: VoiceData = structuredClone(data);
  copy.voices.SOPRANO = [...(copy.voices.SOPRANO ?? [])].sort((a, b) => a.tick - b.tick);
  edit(copy.voices.SOPRANO, copy);
  return copy;
}
const errors = (f: Feedback[]) => f.filter(x => x.severity === 'error');
const rules = (f: Feedback[]) => errors(f).map(x => `${x.rule}@${x.position}`);
const shift = (n: ParsedNote, semitones: number) => { n.midi += semitones; };
const SHARPS = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
/** Medio tono arriba, escrito con sostenido (o natural): una nota equivocada con grafía. */
const wrongPitch = (n: ParsedNote) => { n.midi += 1; n.pitch = (n.pitch + 1) % 12; n.spelling = SHARPS[n.pitch]; };

/** Los mensajes no deben mostrar datos internos ni nombres españoles en inglés. */
function expectCleanMessages(f: Feedback[]) {
  for (const x of f) {
    const all = `${x.titleEs} ${x.detailEs} ${x.titleEn} ${x.detailEn}`;
    expect(all, x.rule).not.toMatch(/MIDI \d|pitch class|\(pc /i);
    expect(`${x.titleEn} ${x.detailEn}`, x.rule).not.toMatch(/\b(Do|Re|Mi|Fa|Sol|La|Si)(\d|♯|♭|#|b\b| sostenido| bemol)/);
  }
}

describe('Lección 1 · variantes', () => {
  const ok = load('leccion-1', 'correcta-2611.mid');
  const run = (d: VoiceData) => validateLesson1Scales(d) as Feedback[];

  it('la tarea correcta aprueba, también una octava arriba', () => {
    expect(rules(run(ok))).toEqual([]);
    expect(rules(run(variant(ok, s => s.forEach(n => shift(n, 12)))))).toEqual([]);
  });
  it('cierre una octava de más: solo SCALE_TONIC_CLOSURE en la escala 1', () => {
    const f = run(variant(ok, s => shift(s[7], 12)));
    expect(rules(f)).toEqual(['SCALE_TONIC_CLOSURE@1']);
    expectCleanMessages(f);
  });
  it('III grado una octava arriba: un solo aviso de registro en ese grado, sin nota incorrecta', () => {
    const f = run(variant(ok, s => shift(s[2], 12)));
    expect(rules(f)).toEqual(['SCALE_DIRECTION@1']);
    expect(errors(f)[0].degree).toBe('III');
    expectCleanMessages(f);
  });
  it('nota equivocada en el I final: un solo error, sin duplicar el cierre', () => {
    expect(rules(run(variant(ok, s => wrongPitch(s[7]))))).toEqual(['SCALE_WRONG_NOTE@1']);
  });
  it('nota equivocada: los nombres de nota van en el idioma del mensaje', () => {
    const f = run(variant(ok, s => wrongPitch(s[2])));
    expect(rules(f)).toEqual(['SCALE_WRONG_NOTE@1']);
    expectCleanMessages(f);
  });
  it('notas en otra voz: SCALE_SEVERAL_VOICES', () => {
    const f = run(variant(ok, (s, d) => { d.voices.ALTO = [{ ...s[0], midi: s[0].midi - 3 }]; }));
    expect(rules(f)).toEqual(['SCALE_SEVERAL_VOICES@0']);
  });
  it('dos notas a la vez en soprano: SCALE_SIMULTANEOUS_NOTES, sin errores en cadena', () => {
    const f = run(variant(ok, s => { s.splice(1, 0, { ...s[0], midi: s[0].midi + 4 }); }));
    expect(rules(f)).toEqual(['SCALE_SIMULTANEOUS_NOTES@0']);
  });
  it('sin grafías: un solo aviso por archivo (D3)', () => {
    expect(rules(run(variant(ok, s => s.forEach(n => { n.spelling = undefined; }))))).toEqual(['SCALE_MISSING_SPELLING@0']);
    expect(rules(run(variant(ok, s => { s[5].spelling = undefined; })))).toEqual(['SCALE_MISSING_SPELLING@0']);
  });
});

describe('Lección 2 · variantes', () => {
  const ok = load('leccion-2', 'correcta-2611.mid');
  const run = (d: VoiceData) => validateLesson2Modes(d) as Feedback[];

  it('la tarea correcta aprueba', () => {
    expect(rules(run(ok))).toEqual([]);
  });
  it('cierre una octava de más en el jónico: solo MODE_TONIC_CLOSURE', () => {
    expect(rules(run(variant(ok, s => shift(s[7], 12))))).toEqual(['MODE_TONIC_CLOSURE@1']);
  });
  for (const [mode, degree] of [[1, 2], [3, 5], [7, 6]] as const) {
    it(`falta una nota en el modo ${mode}: un solo aviso, los demás modos intactos`, () => {
      const f = run(variant(ok, s => { s.splice((mode - 1) * 8 + degree, 1); }));
      expect(rules(f)).toEqual([`MODE_NOTE_COUNT@${mode}`]);
      expectCleanMessages(f);
    });
    it(`sobra una nota en el modo ${mode}: un solo aviso, los demás modos intactos`, () => {
      const f = run(variant(ok, s => { const n = s[(mode - 1) * 8 + degree]; const extra = { ...n, tick: n.tick - 1 }; wrongPitch(extra); s.splice((mode - 1) * 8 + degree, 0, extra); }));
      expect(rules(f)).toEqual([`MODE_NOTE_COUNT@${mode}`]);
    });
  }
  it('falta el modo frigio completo: un aviso que lo nombra, sin reproches a los demás', () => {
    const f = run(variant(ok, s => { s.splice(16, 8); }));
    expect(rules(f)).toEqual(['MODE_COUNT@0']);
    expect(errors(f)[0].detailEs).toMatch(/frigio/i);
  });
  it('notas en otra voz: MODE_SEVERAL_VOICES', () => {
    expect(rules(run(variant(ok, (s, d) => { d.voices.ALTO = [{ ...s[3] }]; })))).toEqual(['MODE_SEVERAL_VOICES@0']);
  });
  it('los 56 ataques al mismo tiempo no son siete modos', () => {
    expect(rules(run(variant(ok, s => s.forEach(n => { n.tick = 0; }))))).toEqual(['MODE_SIMULTANEOUS_NOTES@0']);
  });
  it('sin grafías: un solo aviso por archivo (D3)', () => {
    expect(rules(run(variant(ok, s => s.forEach(n => { n.spelling = undefined; }))))).toEqual(['MODE_MISSING_SPELLING@0']);
  });
});

describe('Lección 3 · variantes', () => {
  const ok = load('leccion-3', 'correcta-2611.mid');
  const run = (d: VoiceData) => validateMinorScales(d) as Feedback[];
  const flat = (f: Feedback[]) => errors(f).map(x => `${x.rule}@${x.position}`).filter(r => !r.startsWith('MINOR_COUNT') && !r.startsWith('MINOR_ORDER'));

  it('la tarea correcta no tiene errores de escala', () => {
    expect(flat(run(ok))).toEqual([]);
  });
  it('natural que termina dos octavas arriba: un solo aviso', () => {
    const f = run(variant(ok, s => shift(s[7], 12)));
    expect(flat(f)).toEqual(['MINOR_DIRECTION@1']);
    expectCleanMessages(f);
  });
  it('bajada melódica una octava arriba: un solo aviso en la unión', () => {
    const f = run(variant(ok, s => { for (let i = 24; i < 31; i++) shift(s[i], 12); }));
    expect(flat(f)).toEqual(['MINOR_DIRECTION@1']);
    expect(errors(f).find(x => x.rule === 'MINOR_DIRECTION')!.detailEs).toMatch(/baj/);
  });
  it('nota equivocada: nombres de nota, no números internos', () => {
    const f = run(variant(ok, s => wrongPitch(s[14])));
    expect(flat(f)).toEqual(['MINOR_WRONG_NOTE@1']);
    expectCleanMessages(f);
  });
  it('notas en otra voz y grafías ausentes', () => {
    expect(flat(run(variant(ok, (s, d) => { d.voices.ALTO = [{ ...s[0] }]; })))).toEqual(['MINOR_SEVERAL_VOICES@0']);
    expect(flat(run(variant(ok, s => s.forEach(n => { n.spelling = undefined; }))))).toEqual(['MINOR_MISSING_SPELLING@0']);
  });
});
