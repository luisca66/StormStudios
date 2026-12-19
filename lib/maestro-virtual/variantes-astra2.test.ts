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
import { validateLesson9Cadences } from './cadences-validator';
import { avisoRitmo } from './ritmo';
import { validateLesson1Scales } from './scale-validator';
import { validateLesson6SatbChords } from './satb-chords-validator';
import { validateLesson7MelodicLine } from './melodic-lines-validator';
import { letterIndex, parseSpelling, spellWithLetter } from './spelling';
import { FICHA_LECCION_6, FICHA_LECCION_7, FICHA_LECCION_8 } from './motor/fichas';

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

describe('Ritmo L6–L8: silencios, ataques y compases reales (D7: solo aviso)', () => {
  const file = (name: string) => {
    const b = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__', name));
    return parseMidiBuffer(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  };
  /** Recorre todo lo que empieza en `desde` o después (notas y armaduras). */
  const shiftFrom = (d: VoiceData, desde: number, ticks: number) => {
    for (const v of Object.values(d.voices)) for (const n of v ?? []) if (n.tick >= desde) n.tick += ticks;
    for (const k of d.keyChanges) if (k.tick >= desde) k.tick += ticks;
  };

  it('las tareas correctas no reciben aviso', () => {
    expect(avisoRitmo(file('Leccion_6_Do_mayor_correcta.mid'), 'acordes-satb', FICHA_LECCION_6.ritmo)).toEqual([]);
    expect(avisoRitmo(file('Leccion_7_Soprano_Do_mayor_correcta.mid'), 'melodia', FICHA_LECCION_7.ritmo)).toEqual([]);
    expect(avisoRitmo(file('Leccion_8_tonalidades_variadas_correcta.mid'), 'enlaces-satb', FICHA_LECCION_8.ritmo)).toEqual([]);
  });
  it('L6: un compás vacío entre los acordes 1 y 2', () => {
    const d = file('Leccion_6_Do_mayor_correcta.mid'); const bar = 4 * d.ticksPerBeat; shiftFrom(d, bar, bar);
    const [a] = avisoRitmo(d, 'acordes-satb', FICHA_LECCION_6.ritmo);
    expect(a.severity).toBe('info');
    expect(a.detailEs).toMatch(/^Hay un silencio entre el acorde 1 \(compás 1, tiempo 1\) y el acorde 2 \(compás 3, tiempo 1\)\. La tarea pide/);
  });
  it('L7: silencio de cuarto después de la primera nota', () => {
    const d = file('Leccion_7_Soprano_Do_mayor_correcta.mid'); shiftFrom(d, d.ticksPerBeat, d.ticksPerBeat);
    const [a] = avisoRitmo(d, 'melodia', FICHA_LECCION_7.ritmo);
    expect(a.detailEs).toMatch(/^Hay un silencio entre la nota 1 \(compás 1, tiempo 1\) y la nota 2 \(compás 1, tiempo 3\)\./);
    expect(a.detailEn).toMatch(/^There is a rest between note 1 \(measure 1, beat 1\) and note 2 \(measure 1, beat 3\)\./);
  });
  it('L8: silencio de mitad tras el primer acorde → aviso y compases reales del enlace', () => {
    const d = file('Leccion_8_tonalidades_variadas_correcta.mid'); shiftFrom(d, 2 * d.ticksPerBeat, 2 * d.ticksPerBeat);
    const [a] = avisoRitmo(d, 'enlaces-satb', FICHA_LECCION_8.ritmo);
    expect(a.detailEs).toMatch(/^Hay un silencio entre el acorde 1 \(compás 1, tiempo 1\) y el acorde 2 \(compás 2, tiempo 1\)\./);
    const info = (validateLesson8SatbLinks(d) as Feedback[]).filter(x => x.rule === 'LINK_INFO').map(x => x.titleEs);
    expect(info[0]).toMatch(/^Enlace 1 \(compases 1–2\):/);
    expect(info[1]).toMatch(/^Enlace 2 \(compases 2–3\):/);
  });
  it('duración desconocida: se dice que no se pudo comprobar, sin acusar', () => {
    const d = file('Leccion_6_Do_mayor_correcta.mid');
    for (const v of Object.values(d.voices)) for (const n of v ?? []) n.durationTicks = undefined;
    const avisos = avisoRitmo(d, 'acordes-satb', FICHA_LECCION_6.ritmo);
    expect(avisos.map(x => x.titleEs)).toEqual(['No pude comprobar la duración de todas las notas.']);
    expect(avisos.every(x => x.severity === 'info')).toBe(true);
  });
});

describe('L9: las cuatro voces de cada acorde duran lo mismo', () => {
  const b = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__/referencia/leccion-9/Leccion_9_cadencias_correcta.mid'));
  const ok = parseMidiBuffer(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  const run = (d: VoiceData) => errors(validateLesson9Cadences(d) as Feedback[]);
  it('la tarea correcta aprueba', () => {
    expect(run(ok)).toEqual([]);
  });
  it('caso de Astra: la soprano del acorde 2 dura una entera y las otras voces una mitad', () => {
    const d: VoiceData = structuredClone(ok);
    const s = [...d.voices.SOPRANO!].sort((x, y) => x.tick - y.tick);
    s[1].durationTicks = 4 * d.ticksPerBeat;
    const f = run(d);
    expect(f.map(x => `${x.rule}@${x.position}`)).toEqual(['CADENCE_DURATION@2']);
    expect(f[0].detailEs).toBe('El acorde 2 debe durar una mitad, igual en las cuatro voces; el I final también puede ser entera. En el acorde 2, una voz sigue sonando cuando entra el acorde siguiente.');
  });
  it('el I final de la última cadencia puede ser entera en las cuatro voces', () => {
    const d: VoiceData = structuredClone(ok);
    const last = Math.max(...Object.values(d.voices).flatMap(v => (v ?? []).map(n => n.tick)));
    for (const v of Object.values(d.voices)) for (const n of v ?? []) if (n.tick === last) n.durationTicks = 4 * d.ticksPerBeat;
    expect(run(d)).toEqual([]);
  });
});

/**
 * Variaciones sistemáticas (pedido de Luis tras la segunda revisión): a cada
 * tarea correcta real se le altera una sola nota en cada posición posible. Lo
 * que debe aparecer: el error, en su escala, modo, acorde, enlace o cadencia.
 * Lo que NO debe aparecer: ninguna acusación contra otra parte del ejercicio.
 */
const SH = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
const rawSp = (s: { letter: string; alter: number }) => s.letter + (s.alter > 0 ? '#'.repeat(s.alter) : 'b'.repeat(-s.alter));
type Cambio = 'equivocada' | 'octava' | 'grafía' | 'omitida' | 'añadida';
/** Aplica el cambio a la nota k de la voz; devuelve false si no cambia nada (p. ej. sin grafía enarmónica posible). */
function alterar(d: VoiceData, voz: keyof VoiceData['voices'], k: number, cambio: Cambio): boolean {
  const s = [...(d.voices[voz] ?? [])].sort((a, b) => a.tick - b.tick); d.voices[voz] = s;
  const n = s[k];
  switch (cambio) {
    case 'equivocada': n.midi += 1; n.pitch = (n.pitch + 1) % 12; n.spelling = SH[n.pitch]; return true;
    case 'octava': n.midi += 12; return true;
    case 'grafía': {
      const sp = parseSpelling(n.spelling); if (!sp) return false;
      const alt = spellWithLetter((letterIndex(sp.letter) + 1) % 7, n.pitch);
      if (Math.abs(alt.alter) > 2) return false;
      n.spelling = rawSp(alt); return true;
    }
    case 'omitida': s.splice(k, 1); return true;
    case 'añadida': {
      const step = s[1].tick - s[0].tick, t0 = n.tick;
      for (const kc of d.keyChanges) if (kc.tick > t0) kc.tick += step;
      for (let j = k + 1; j < s.length; j++) s[j].tick += step;
      s.splice(k + 1, 0, { ...n, tick: t0 + step }); return true;
    }
  }
}

describe('Variaciones sistemáticas · una voz (L1–L3): cada cambio da exactamente un señalamiento, en su lugar', () => {
  const casos = [
    { leccion: 'L1', file: ['leccion-1', 'correcta-2611.mid'], run: (d: VoiceData) => validateLesson1Scales(d) as Feedback[], tam: 8, ignora: /^$/ },
    { leccion: 'L2', file: ['leccion-2', 'correcta-2611.mid'], run: (d: VoiceData) => validateLesson2Modes(d) as Feedback[], tam: 8, ignora: /^$/ },
    { leccion: 'L3', file: ['leccion-3', 'correcta-2611.mid'], run: (d: VoiceData) => validateMinorScales(d) as Feedback[], tam: 31, ignora: /^MINOR_(COUNT|ORDER)$/ },
  ];
  for (const c of casos) {
    for (const cambio of ['equivocada', 'octava', 'grafía', 'omitida', 'añadida'] as Cambio[]) {
      it(`${c.leccion}: nota ${cambio} en cada posición`, () => {
        const base = load(c.file[0], c.file[1]);
        const fallos: string[] = [];
        base.voices.SOPRANO!.forEach((_, k) => {
          const d: VoiceData = structuredClone(base);
          if (!alterar(d, 'SOPRANO', k, cambio)) return;
          const f = errors(c.run(d)).filter(x => !c.ignora.test(x.rule));
          const unidad = Math.floor(k / c.tam) + 1;
          if (f.length !== 1 || f[0].position !== unidad) fallos.push(`${k}: ${f.map(x => `${x.rule}@${x.position}`).join(' ') || 'sin señalamiento'}`);
        });
        expect(fallos).toEqual([]);
      });
    }
  }
});

describe('Variaciones sistemáticas · cuatro voces (L6–L9): ninguna acusación fuera de donde está el cambio', () => {
  const fx = (name: string) => {
    const b = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__', name));
    return parseMidiBuffer(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  };
  const ticks = (d: VoiceData) => [...new Set(Object.values(d.voices).flatMap(v => (v ?? []).map(n => n.tick)))].sort((a, b) => a - b);
  type Caso = { leccion: string; file: string; run: (d: VoiceData) => Feedback[]; voces: (keyof VoiceData['voices'])[]; zona: (acorde: number, d: VoiceData) => number[] };
  const casos: Caso[] = [
    // L6: el acorde cambiado; un grado repetido o faltante (posición 0 o el acorde) es la consecuencia directa.
    { leccion: 'L6', file: 'Leccion_6_Do_mayor_correcta.mid', run: d => validateLesson6SatbChords(d) as Feedback[], voces: ['SOPRANO', 'ALTO', 'TENOR', 'BASS'], zona: a => [0, a] },
    // L7: la nota y los dos intervalos que la tocan.
    { leccion: 'L7', file: 'Leccion_7_Soprano_Do_mayor_correcta.mid', run: d => validateLesson7MelodicLine(d) as Feedback[], voces: ['SOPRANO'], zona: a => [a, a + 1] },
    // L8: los dos acordes de su enlace.
    { leccion: 'L8', file: 'Leccion_8_tonalidades_variadas_correcta.mid', run: d => validateLesson8SatbLinks(d) as Feedback[], voces: ['SOPRANO', 'ALTO', 'TENOR', 'BASS'], zona: a => { const i = Math.floor((a - 1) / 2); return [2 * i + 1, 2 * i + 2]; } },
    // L9: los acordes de su cadencia (cada cadencia empieza en compás nuevo).
    { leccion: 'L9', file: 'referencia/leccion-9/Leccion_9_cadencias_correcta.mid', run: d => validateLesson9Cadences(d) as Feedback[], voces: ['SOPRANO', 'ALTO', 'TENOR', 'BASS'], zona: a => {
      // Cada cadencia empieza donde la tarea correcta da su información (primer acorde).
      const grupos = (validateLesson9Cadences(fx('referencia/leccion-9/Leccion_9_cadencias_correcta.mid')) as Feedback[]).filter(x => x.rule === 'CADENCE_INFO').map(x => x.position);
      const ini = grupos.filter(p => p <= a).at(-1)!, fin = (grupos.find(p => p > a) ?? 12) - 1;
      return Array.from({ length: fin - ini + 1 }, (_, j) => ini + j);
    } },
  ];
  for (const c of casos) {
    for (const cambio of ['equivocada', 'octava', 'grafía'] as Cambio[]) {
      it(`${c.leccion}: nota ${cambio} en cada voz y posición`, () => {
        const base = fx(c.file);
        const t = ticks(base);
        const fallos: string[] = [];
        for (const voz of c.voces) {
          [...base.voices[voz]!].sort((a, b) => a.tick - b.tick).forEach((nota, k) => {
            const d: VoiceData = structuredClone(base);
            if (!alterar(d, voz, k, cambio)) return;
            const acorde = c.leccion === 'L7' ? k + 1 : t.indexOf(nota.tick) + 1;
            const zona = c.zona(acorde, base);
            const f = errors(c.run(d));
            const fuera = f.filter(x => !zona.includes(x.position));
            if (fuera.length) fallos.push(`${voz}[${k}]: ${fuera.map(x => `${x.rule}@${x.position}`).join(' ')}`);
            if (cambio === 'grafía' && (f.length !== 1 || !/ENHARMONIC/.test(f[0].rule))) fallos.push(`${voz}[${k}] grafía: ${f.map(x => x.rule).join(' ')}`);
          });
        }
        expect(fallos).toEqual([]);
      });
    }
  }
});

describe('Dos errores independientes y ejercicios correctos con otra lectura posible', () => {
  it('L1: nota equivocada en la escala 2 y octava en la escala 10 → exactamente esos dos', () => {
    const d = variant(load('leccion-1', 'correcta-2611.mid'), (s) => { s[10].midi += 1; s[10].pitch = (s[10].pitch + 1) % 12; s[10].spelling = SH[s[10].pitch]; s[75].midi += 12; });
    expect(errors(validateLesson1Scales(d) as Feedback[]).map(x => x.position)).toEqual([2, 10]);
  });
  it('L8: Si♭ en el enlace 1 y una grafía equivocada en el enlace 6 → solo esos dos enlaces', () => {
    const b = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__/Leccion_8_tonalidades_variadas_correcta.mid'));
    const d = parseMidiBuffer(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
    const s0 = d.voices.SOPRANO!.find(x => x.tick === 0)!; s0.midi = 70; s0.pitch = 10; s0.spelling = 'bb';
    alterar(d, 'ALTO', 10, 'grafía');
    const f = errors(validateLesson8SatbLinks(d) as Feedback[]);
    expect(f.map(x => x.rule)).toEqual(['LINK_NOTE_AGAINST_KEY', 'SATB_ENHARMONIC']);
    expect(f.map(x => x.position)).toEqual([2, 11]);
  });
  it.each([
    ['L6 en desorden', () => validateLesson6SatbChords(loadFx('Leccion_6_Re_mayor_desordenada_correcta.mid'))],
    ['L9 en desorden', () => validateLesson9Cadences(load('leccion-9', 'Leccion_9_cadencias_desordenada_correcta.mid'))],
    ['L6 de Neon en Mi mayor', () => validateLesson6SatbChords(load('leccion-6', 'Leccion_6_Mi_mayor_correcta_neon.mid'))],
  ])('%s aprueba: el orden distinto no es un error', (_, run) => {
    expect(errors(run() as Feedback[])).toEqual([]);
  });
});
function loadFx(name: string) {
  const b = readFileSync(join(process.cwd(), 'lib/maestro-virtual/__fixtures__', name));
  return parseMidiBuffer(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
}
