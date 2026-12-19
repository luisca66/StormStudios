/**
 * Segunda revisión de Astra (docs/maestro-virtual/REVISION-ASTRA-2.md §1):
 * variaciones sistemáticas de tareas correctas reales de L2 y L3. Cada caso
 * dice qué se sembró y qué debe (y qué NO debe) contestar el Maestro; sobre
 * todo, que ninguna nota bien escrita reciba una corrección.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseMidiBuffer, type ParsedNote, type VoiceData } from './midi-parser';
import { validateLesson2Modes } from './modes-validator';
import { validateMinorScales } from './minor-scale-validator';
import { validateLesson8SatbLinks } from './satb-links-validator';

type Feedback = { rule: string; severity: string; position: number; degree?: string; titleEs: string; titleEn: string; detailEs: string; detailEn: string };

const load = (lesson: string, file: string): VoiceData => {
  const bytes = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__/referencia', lesson, file));
  return parseMidiBuffer(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
};
function variant(data: VoiceData, edit: (soprano: ParsedNote[], d: VoiceData) => void): VoiceData {
  const copy: VoiceData = structuredClone(data);
  copy.voices.SOPRANO = [...(copy.voices.SOPRANO ?? [])].sort((a, b) => a.tick - b.tick);
  edit(copy.voices.SOPRANO, copy);
  return copy;
}
const errors = (f: Feedback[]) => f.filter(x => x.severity === 'error');

describe('L3 · la bajada melódica se mide desde la tónica de llegada', () => {
  const ok = load('leccion-3', 'correcta-2611.mid');
  const run = (d: VoiceData) => (validateMinorScales(d) as Feedback[])
    .filter(x => x.severity === 'error' && x.rule !== 'MINOR_COUNT' && x.rule !== 'MINOR_ORDER');
  // La menor: índices 16–23 melódica ascendente, 24–30 bajada (Sol…La).
  const desc = (s: ParsedNote[]) => s.slice(24, 31);

  it('la tarea correcta no tiene errores', () => {
    expect(run(ok)).toEqual([]);
  });
  it('caso de Astra: Sol bien escrito y las seis notas siguientes una octava arriba → un aviso, desde la primera nota equivocada', () => {
    const d = variant(ok, s => desc(s).slice(1).forEach(n => { n.midi += 12; }));
    const f = run(d);
    expect(f.map(x => x.rule)).toEqual(['MINOR_DIRECTION']);
    expect(f[0].degree).toBe('VI');
    expect(f[0].titleEs).toContain('de VI a I');
    // Nunca se corrige el Sol, que está bien.
    const sol = desc(d.voices.SOPRANO!)[0];
    expect(f.some(x => x.detailEs.includes(`Escribiste Sol${Math.floor(sol.midi / 12) - 1}`))).toBe(false);
    expect(f[0].detailEn).toMatch(/^From F\d to A\d \(6 notes\)/);
  });
  it('la bajada entera desplazada: un solo aviso en la unión', () => {
    const f = run(variant(ok, s => desc(s).forEach(n => { n.midi += 12; })));
    expect(f.map(x => x.rule)).toEqual(['MINOR_DIRECTION']);
    expect(f[0].titleEs).toContain('la bajada empieza en otra octava');
  });
  it.each([0, 1, 2, 3, 4, 5, 6])('una sola nota de la bajada (posición %i) desplazada: un aviso, en su grado', k => {
    for (const dir of [12, -12]) {
      const f = run(variant(ok, s => { desc(s)[k].midi += dir; }));
      expect(f.map(x => x.rule)).toEqual(['MINOR_DIRECTION']);
      expect(f[0].degree).toBe(['VII', 'VI', 'V', 'IV', 'III', 'II', 'I'][k]);
    }
  });
  it('dos tramos independientes: un aviso por tramo y nada para las notas correctas', () => {
    const f = run(variant(ok, s => { desc(s)[1].midi += 12; desc(s)[2].midi += 12; desc(s)[5].midi -= 12; desc(s)[6].midi -= 12; }));
    expect(f.map(x => `${x.rule}@${x.degree}`)).toEqual(['MINOR_DIRECTION@VI', 'MINOR_DIRECTION@II']);
  });
});

describe('L2 · una nota de más o de menos no desplaza los demás modos (H8)', () => {
  const ok = load('leccion-2', 'correcta-2611.mid');
  const run = (d: VoiceData) => errors(validateLesson2Modes(d) as Feedback[]);
  /** Inserta una copia de la nota k con su propio ataque y recorre las siguientes. */
  const duplicate = (k: number) => variant(ok, s => {
    const step = s[1].tick - s[0].tick;
    for (let j = k + 1; j < s.length; j++) s[j].tick += step;
    s.splice(k + 1, 0, { ...s[k], tick: s[k].tick + step });
  });
  const omit = (k: number) => variant(ok, s => { s.splice(k, 1); });

  it('la tarea correcta aprueba', () => {
    expect(run(ok)).toEqual([]);
  });
  it.each(Array.from({ length: 56 }, (_, k) => k))('omitir la nota %i: un solo señalamiento, en su modo', k => {
    const f = run(omit(k));
    expect(f.map(x => `${x.rule}@${x.position}`)).toEqual([`MODE_NOTE_COUNT@${Math.floor(k / 8) + 1}`]);
    expect(f[0].detailEs).toMatch(/^Falta el grado /);
  });
  it.each(Array.from({ length: 56 }, (_, k) => k))('duplicar la nota %i: un solo señalamiento, en su modo', k => {
    const f = run(duplicate(k));
    expect(f.map(x => `${x.rule}@${x.position}`)).toEqual([`MODE_NOTE_COUNT@${Math.floor(k / 8) + 1}`]);
    expect(f[0].detailEs).toMatch(/^Sobra /);
  });
  it('primera nota equivocada: la tónica sale de los otros seis modos y solo se señala el jónico', () => {
    const f = run(variant(ok, s => { s[0].midi += 2; s[0].pitch = (s[0].pitch + 2) % 12; s[0].spelling = 'd'; }));
    expect(f.map(x => `${x.rule}@${x.position}`)).toEqual(['MODE_WRONG_TONIC@1']);
    expect(f[0].detailEs).toMatch(/^Todos los modos parten de la misma tónica \(Do\)\. El Jónico empieza en Re\d\.$/);
  });
  it('sin el Mi y con el Re escrito Do doble sostenido: no dice que lo demás está bien', () => {
    const f = run(variant(ok, s => { s[1].spelling = 'c##'; s.splice(2, 1); }));
    expect(f.map(x => `${x.rule}@${x.position}`)).toEqual(['MODE_NOTE_COUNT@1']);
    expect(f[0].detailEs).not.toMatch(/están bien/);
    expect(f[0].detailEs).toContain('grado II: escribiste Do doble sostenido; corresponde Re');
    expect(f[0].detailEn).not.toMatch(/are correct/);
  });
  it('dos errores independientes en modos distintos: dos señalamientos y nada más', () => {
    // Falta la nota 20 (frigio) y la nota 44 (eólico) está dos veces.
    const f = run(variant(ok, s => {
      const step = s[1].tick - s[0].tick;
      for (let j = 45; j < s.length; j++) s[j].tick += step;
      s.splice(45, 0, { ...s[44], tick: s[44].tick + step });
      s.splice(20, 1);
    }));
    expect(f.map(x => `${x.rule}@${x.position}`)).toEqual(['MODE_NOTE_COUNT@3', 'MODE_NOTE_COUNT@6']);
  });
});

describe('L8 · armadura en los dos acordes y una nota contra la armadura', () => {
  const bytes = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__/Leccion_8_tonalidades_variadas_correcta.mid'));
  const ok = parseMidiBuffer(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  const run = (d: VoiceData) => errors(validateLesson8SatbLinks(d) as Feedback[]);
  const at = (f: Feedback[]) => f.map(x => `${x.rule}@${x.position}`);
  const edit = (fn: (d: VoiceData) => void) => { const d: VoiceData = structuredClone(ok); fn(d); return d; };
  const BAR = 512, HALF = 256;

  it('la tarea correcta aprueba', () => {
    expect(run(ok)).toEqual([]);
  });
  it('caso de Astra: la armadura de Re adelantada al tiempo 3 del compás 1 → un error, en el enlace 1', () => {
    const f = run(edit(d => { d.keyChanges.find(k => k.key === 'D')!.tick = HALF; }));
    expect(at(f)).toEqual(['LINK_KEY_SIGNATURE@2']);
    expect(f[0].titleEs).toBe('Enlace 1: la armadura cambia a la de Re mayor dentro del enlace, en el acorde 2.');
  });
  it('la armadura de Re retrasada al segundo acorde del enlace 2 → un error, en el enlace 2', () => {
    const f = run(edit(d => { d.keyChanges.find(k => k.key === 'D')!.tick = BAR + HALF; }));
    expect(at(f)).toEqual(['LINK_KEY_SIGNATURE@4']);
    expect(f[0].titleEs).toBe('Enlace 2: la armadura de Re mayor llega tarde, en el acorde 4.');
  });
  it.each([1, 2, 3, 4, 5, 6, 7])('sin la armadura del enlace %i+1: solo el error de ese enlace', k => {
    const f = run(edit(d => { d.keyChanges.splice(k, 1); }));
    expect(at(f)).toEqual([`LINK_KEY_SIGNATURE@${(k + 1) * 2}`]);
  });
  it('caso de Astra: Si♭ en lugar de Si en la soprano del acorde 1 → la nota, no cuatro errores', () => {
    const f = run(edit(d => { const n = d.voices.SOPRANO!.find(x => x.tick === 0)!; n.midi = 70; n.pitch = 10; n.spelling = 'bb'; }));
    expect(at(f)).toEqual(['LINK_NOTE_AGAINST_KEY@2']);
    expect(f[0].titleEs).toBe('Enlace 1: el Si♭4 de soprano (acorde 1) no está en la armadura de Sol mayor.');
    expect(f[0].detailEs).toContain('Con Si♭4, este enlace se oye como II–V de Fa mayor. Con Si4, como pide la armadura, es I–IV en Sol mayor.');
    expect(f[0].detailEn).toContain('With B♭4, this connection sounds like II–V in F major. With B4, as the key signature says, it is I–IV in G major.');
  });
  it('si el ejercicio no permite decidir, el Maestro da las dos lecturas sin imponer una', () => {
    const solo = edit(d => {
      for (const v of ['SOPRANO', 'ALTO', 'TENOR', 'BASS'] as const) d.voices[v] = d.voices[v]!.filter(n => n.tick < BAR);
      d.keyChanges = d.keyChanges.filter(k => k.tick < BAR);
      const n = d.voices.SOPRANO!.find(x => x.tick === 0)!; n.midi = 70; n.pitch = 10; n.spelling = 'bb';
    });
    const f = run(solo).filter(x => x.rule === 'LINK_KEY_SIGNATURE');
    expect(f).toHaveLength(1);
    expect(f[0].detailEs).toMatch(/^Pon la armadura de Fa mayor al inicio de este compás\. También puede ser una nota: Con Si4, como pide la armadura, es I–IV en Sol mayor\. Si eso querías, revisa el Si♭4 de soprano \(acorde 1\)\.$/);
  });
});
