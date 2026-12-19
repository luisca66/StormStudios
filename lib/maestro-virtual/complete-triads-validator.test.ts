import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseMidiBuffer } from './midi-parser';
import type { VoiceData } from './midi-parser';
import { lesson4TriadPattern, TRIAD_ROOTS, TRIAD_VARIANTS, type TriadVariant } from './triads-validator';
import { validateCompleteLesson4Triads } from './complete-triads-validator';

const all = TRIAD_ROOTS.flatMap((root, index) => (Object.keys(TRIAD_VARIANTS) as TriadVariant[]).map(variant => ({ root, variant, base: 48 + index })));
function submission(series = all): VoiceData {
  const data: VoiceData = { ticksPerBeat: 128, keyChanges: [], beats: [], voices: { TENOR: [], ALTO: [], SOPRANO: [] } };
  let tick = 0;
  for (const item of series) for (const chord of lesson4TriadPattern(item.root, item.variant, item.base)) {
    chord.notes.forEach((note, j) => {
      const voice = (['TENOR', 'ALTO', 'SOPRANO'] as const)[j];
      data.voices[voice]!.push({ midi: note.midi, pitch: note.midi % 12, spelling: note.name, tick, key: item.root });
    });
    tick += 128;
  }
  return data;
}
/** Como lo escribe el alumno: todas las notas en el pentagrama del soprano. */
const unPentagrama = (data: VoiceData): VoiceData => ({ ...data, voices: {
  SOPRANO: Object.values(data.voices).flatMap(v => v ?? []).sort((a, b) => a.tick - b.tick || a.midi - b.midi),
} });
const check = (data: VoiceData) => validateCompleteLesson4Triads(unPentagrama(data));
it('requires a single staff but still reviews the chords written on other staves', () => {
  const errors = validateCompleteLesson4Triads(submission());
  expect(errors.map(e => e.rule)).toEqual(['TRIAD_SEVERAL_VOICES']);
  expect(errors[0].detailEs).toContain('contralto, tenor');
  expect(errors[0].detailEn).not.toMatch(/contralto|bajo/);
}, 30000);
it('recognizes all 72 series even in reversed order', () => {
  expect(check(submission([...all].reverse()))).toEqual([]);
}, 30000);
it('names the exact missing scale and reports duplicates', () => {
  const errors = check(submission([...all.slice(1), all[1]]));
  expect(errors.filter(e => e.rule === 'TRIAD_MISSING_SCALE').map(e => e.titleEs)).toEqual(['Falta C · Mayor natural.']);
  expect(errors.filter(e => e.rule === 'TRIAD_DUPLICATE_SCALE').map(e => e.titleEs)).toEqual(['C · Mayor armónica aparece 2 veces.']);
}, 30000);
it('explains wrong pitches and spellings while recognizing the series', () => {
  const data = submission();
  data.voices.ALTO![10].midi += 1; data.voices.ALTO![10].spelling = 'g#';
  data.voices.SOPRANO![0].spelling = 'f##';
  const errors = check(data);
  expect(errors.some(e => e.rule === 'TRIAD_MISSING_SCALE')).toBe(false);
  expect(errors.some(e => e.rule === 'TRIAD_WRONG_NOTE' && e.titleEs.includes('Mayor armónica') && e.detailEs.includes('Sol'))).toBe(true);
  expect(errors.some(e => e.rule === 'TRIAD_ENHARMONIC')).toBe(true);
}, 30000);
it('a missing chord does not shift recognition of the following series', () => {
  const data = submission();
  for (const notes of Object.values(data.voices)) notes!.splice(10, 1);
  const errors = check(data);
  expect(errors.some(e => e.rule === 'TRIAD_MISSING_CHORD')).toBe(true);
  expect(errors.some(e => e.rule === 'TRIAD_MISSING_SCALE')).toBe(false);
}, 30000);
it('an empty file reports all 72 missing series', () => {
  expect(check(submission([])).filter(e => e.rule === 'TRIAD_MISSING_SCALE')).toHaveLength(72);
});
it('accepts seven-chord melodic descents without repeating the initial tonic', () => {
  const data = submission();
  const omitted = new Set(all.flatMap((item, i) => item.variant === 'MELODIC_MINOR_DESC' ? [i * 8] : []));
  for (const voice of ['TENOR', 'ALTO', 'SOPRANO'] as const) data.voices[voice] = data.voices[voice]!.filter((_, i) => !omitted.has(i));
  expect(check(data)).toEqual([]);
}, 30000);
it('does not invent a variant when the distinguishing chord is missing', () => {
  // Natural and harmonic major differ at II, IV and VI.
  // With II/IV/VI damaged identically, the series is ambiguous.
  const data = submission([all[0]]);
  data.voices.SOPRANO![1].midi = 58; // II: quinta fuera de ambas formas
  data.voices.ALTO![3].midi = 58; // IV: tercera fuera de ambas formas
  data.voices.TENOR![5].midi = 58; // VI: fundamental fuera de ambas formas
  const errors = check(data);
  expect(errors.some(e => e.rule === 'TRIAD_AMBIGUOUS_SCALE' || e.rule === 'TRIAD_UNRECOGNIZED')).toBe(true);
});
it('recognizes the intended tonic despite one wrong first root', () => {
  const data = submission();
  data.voices.TENOR![0].midi++;
  const errors = check(data);
  expect(errors.some(e => e.rule === 'TRIAD_MISSING_SCALE')).toBe(false);
  expect(errors.some(e => e.rule === 'TRIAD_WRONG_NOTE' && e.position === 1)).toBe(true);
}, 30000);
it('reports a missing note rather than discarding a recognizable series', () => {
  const data = submission();
  data.voices.ALTO!.splice(2, 1);
  const errors = check(data);
  expect(errors.some(e => e.rule === 'TRIAD_NOTE_COUNT')).toBe(true);
  expect(errors.some(e => e.rule === 'TRIAD_MISSING_SCALE')).toBe(false);
}, 30000);
it('accepts each chord in any octave, as students write to stay on the staff', () => {
  const data = submission();
  // Baja una octava acordes sueltos dentro de las series (p. ej. VII y I′).
  const moved = new Set([6, 7, 13, 100, 205, 333, 470, 575]);
  for (const voice of ['TENOR', 'ALTO', 'SOPRANO'] as const) data.voices[voice]!.forEach((note, i) => { if (moved.has(i)) note.midi -= 12; });
  expect(check(data)).toEqual([]);
}, 30000);
it('still requires close root position inside each chord', () => {
  const data = submission();
  data.voices.SOPRANO![3].midi += 12; // quinta una octava arriba: posición abierta
  const errors = check(data);
  expect(errors.filter(e => e.rule === 'TRIAD_WRONG_NOTE').map(e => e.position)).toEqual([4]);
}, 30000);
it('reports one item per wrong chord, not one per note', () => {
  const data = submission();
  data.voices.TENOR![2].midi += 1; data.voices.ALTO![2].midi += 1;
  const errors = check(data).filter(e => e.rule === 'TRIAD_WRONG_NOTE');
  expect(errors).toHaveLength(1);
  expect(errors[0].titleEs).toContain('2 notas incorrectas');
}, 30000);
it("reviews Luis's real homework (free register) and reports only its six genuine slips", () => {
  const bytes = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__/Leccion_4_Luis_registro_libre.mid'));
  const data = parseMidiBuffer(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  const errors = validateCompleteLesson4Triads(data);
  expect(errors.map(e => [e.rule, e.position])).toEqual([
    ['TRIAD_WRONG_NOTE', 226], ['TRIAD_WRONG_NOTE', 273], ['TRIAD_WRONG_NOTE', 457],
    ['TRIAD_WRONG_NOTE', 459], ['TRIAD_WRONG_NOTE', 508], ['TRIAD_WRONG_NOTE', 555],
  ]);
  expect(errors[2].titleEs).toBe('A · Menor melódica ascendente, grado IIm (compás 117, tiempo 2): 2 notas incorrectas.');
  expect(errors[1].titleEs).toBe('F · Menor melódica ascendente, grado VI° (compás 70, tiempo 2): nota incorrecta.');
  expect(errors[4].titleEs).toBe('B♭ · Menor melódica ascendente, grado VI° (compás 130, tiempo 2): nota incorrecta.');
  expect(errors[5].titleEn).toBe('B · Ascending melodic minor, degree VI° (measure 142, beat 2): wrong note.');
}, 30000);
it('locates chords by measure and beat, following time-signature changes', () => {
  const data = submission();
  // 4/4 por defecto: acorde 6 = compás 2, tiempo 2.
  expect(check({ ...data, voices: { ...data.voices, SOPRANO: data.voices.SOPRANO!.map((n, i) => i === 5 ? { ...n, midi: n.midi + 1 } : n) } })
    .find(e => e.rule === 'TRIAD_WRONG_NOTE')!.titleEs).toContain('(compás 2, tiempo 2)');
  // Un compás de 3/4 al inicio y 4/4 después: el acorde 6 queda en compás 2, tiempo 3.
  const changed = { ...data, timeSignatures: [{ tick: 0, numerator: 3, denominator: 4 }, { tick: 384, numerator: 4, denominator: 4 }] };
  expect(check({ ...changed, voices: { ...data.voices, SOPRANO: data.voices.SOPRANO!.map((n, i) => i === 5 ? { ...n, midi: n.midi + 1 } : n) } })
    .find(e => e.rule === 'TRIAD_WRONG_NOTE')!.titleEs).toContain('(compás 2, tiempo 3)');
}, 30000);
