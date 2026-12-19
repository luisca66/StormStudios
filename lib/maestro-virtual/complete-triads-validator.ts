import type { ParsedNote, VoiceData } from './midi-parser';
import { parseSpelling, sameSpelling, spellingName } from './spelling';
import { nombreNota } from './una-voz';
import { nameToPitch } from './music-theory-core';
import { lesson4TriadPattern, TRIAD_ROOTS, TRIAD_VARIANTS, type TriadVariant, type TriadError } from './triads-validator';

type Pattern = ReturnType<typeof lesson4TriadPattern>;
type Group = { tick: number; notes: ParsedNote[] };
type Candidate = { root: string; variant: TriadVariant; pattern: Pattern };
type Match = { candidate: Candidate; shift: number; score: number };
type Edge = { start: number; length: number; matches: Match[] };
const GAP_COST = 6;
const EPSILON = 0.00001;

const CANDIDATES: Candidate[] = TRIAD_ROOTS.flatMap(root =>
  (Object.keys(TRIAD_VARIANTS) as TriadVariant[]).map(variant => ({
    root, variant, pattern: lesson4TriadPattern(root, variant, nameToPitch(root)),
  })),
);

/**
 * Octava de cada acorde: el alumno puede escribir cada acorde en el registro
 * que le acomode (subir o bajar una octava dentro de la serie). Lo que se
 * exige es la ortografía, el estado fundamental y la posición cerrada.
 * La octava se toma de la nota más grave; si es otra nota, solo su error cuenta.
 */
function chordOctave(group: Group, expected: Pattern[number], shift: number): number {
  const lowest = group.notes[0]?.midi;
  if (lowest === undefined) return shift;
  return Math.round((lowest - expected.notes[0].midi) / 12) * 12;
}

function pairCost(group: Group, expected: Pattern[number], shift: number): number {
  let cost = Math.abs(group.notes.length - 3) * 3;
  const octave = chordOctave(group, expected, shift);
  for (let j = 0; j < Math.min(group.notes.length, 3); j++) {
    const got = group.notes[j], exp = expected.notes[j];
    if (got.midi !== exp.midi + octave) cost += 2;
    else {
      const spelling = parseSpelling(got.spelling);
      if (spelling && !sameSpelling(spelling, parseSpelling(exp.name)!)) cost += 0.5;
    }
  }
  return cost;
}

/** Alinea grados aunque falte/sobre un acorde, para no desplazar el resto del archivo. */
function align(groups: Group[], pattern: Pattern, shift: number, trace = false, omitInitialTonic = false) {
  const table: number[][] = Array.from({ length: 9 }, () => Array(groups.length + 1).fill(0));
  for (let i = 0; i <= 8; i++) table[i][0] = (i - (omitInitialTonic && i > 0 ? 1 : 0)) * GAP_COST;
  for (let j = 0; j <= groups.length; j++) table[0][j] = j * GAP_COST;
  for (let i = 1; i <= 8; i++) for (let j = 1; j <= groups.length; j++) {
    table[i][j] = Math.min(
      table[i - 1][j - 1] + pairCost(groups[j - 1], pattern[i - 1], shift),
      table[i - 1][j] + (omitInitialTonic && i === 1 ? 0 : GAP_COST),
      table[i][j - 1] + GAP_COST,
    );
  }
  const steps: { expected?: number; actual?: number }[] = [];
  if (trace) {
    let i = 8, j = groups.length;
    while (i || j) {
      if (i && j && Math.abs(table[i][j] - table[i - 1][j - 1] - pairCost(groups[j - 1], pattern[i - 1], shift)) < EPSILON) {
        steps.push({ expected: --i, actual: --j });
      } else if (i && Math.abs(table[i][j] - table[i - 1][j] - (omitInitialTonic && i === 1 ? 0 : GAP_COST)) < EPSILON) {
        steps.push({ expected: --i });
      } else steps.push({ actual: --j });
    }
    steps.reverse();
  }
  return { score: table[8][groups.length], steps };
}

function matchOf(groups: Group[], candidate: Candidate): Match {
  // La mediana evita que una fundamental equivocada imponga el registro.
  const shifts = groups.map((group, i) => group.notes[0].midi - candidate.pattern[Math.min(i, 7)].notes[0].midi).sort((a, b) => a - b);
  const shift = Math.round(shifts[Math.floor(shifts.length / 2)] / 12) * 12;
  const score = align(groups, candidate.pattern, shift, false, candidate.variant === 'MELODIC_MINOR_DESC').score;
  return { candidate, shift, score };
}

function bestMatches(groups: Group[]): Match[] {
  let best = Infinity;
  const matches: Match[] = [];
  for (const candidate of CANDIDATES) {
    const { shift, score } = matchOf(groups, candidate);
    if (score < best - EPSILON) { best = score; matches.length = 0; }
    if (Math.abs(score - best) < EPSILON) matches.push({ candidate, shift, score });
  }
  return matches;
}

/**
 * Reconoce las 72 series sin selección del alumno ni orden entre series.
 * Cada serie conserva el recorrido por grados. Las series incompletas se
 * alinean por sus notas; las coincidencias ambiguas se explican, no se adivinan.
 */
/** Tónica con símbolos de alteración, como en el enunciado de la tarea (B♭, F♯). */
const tonic = (root: string) => root.replace(/#/g, '♯').replace(/(?<=^[A-G])b/g, '♭');

/** Compás (desde 1) y tiempo (desde 1) de un tick, según los compases del archivo. */
function locate(tick: number, data: VoiceData): { measure: number; beat: number } {
  const changes = (data.timeSignatures ?? []).filter(ts => ts.tick <= tick);
  if (!changes.length || changes[0].tick > 0) changes.unshift({ tick: 0, numerator: 4, denominator: 4 });
  let measure = 1;
  for (let i = 0; i < changes.length; i++) {
    const ts = changes[i];
    const beatTicks = data.ticksPerBeat * 4 / ts.denominator;
    const measureTicks = beatTicks * ts.numerator;
    const end = i + 1 < changes.length ? changes[i + 1].tick : tick;
    if (i + 1 < changes.length) { measure += Math.ceil((end - ts.tick) / measureTicks); continue; }
    const offset = tick - ts.tick;
    return { measure: measure + Math.floor(offset / measureTicks), beat: Math.floor((offset % measureTicks) / beatTicks) + 1 };
  }
  return { measure, beat: 1 };
}

export function validateCompleteLesson4Triads(data: VoiceData): TriadError[] {
  const errors: TriadError[] = [];
  const add = (rule: string, position: number, es: string, en: string, detailEs = es, detailEn = en) => {
    errors.push({ rule, severity: 'error', position, titleEs: es, titleEn: en, detailEs, detailEn });
  };
  // La tarea y el video piden un solo pentagrama (decisión de Luis): avisa y revisa igual los acordes.
  const otras = (['ALTO', 'TENOR', 'BASS'] as const).filter(v => data.voices[v]?.length);
  if (otras.length) {
    const nombres = { ALTO: ['contralto', 'alto'], TENOR: ['tenor', 'tenor'], BASS: ['bajo', 'bass'] } as const;
    add('TRIAD_SEVERAL_VOICES', 0, 'La tarea se escribe únicamente en el pentagrama de soprano.', 'The assignment is written only on the soprano staff.',
      `Hay notas en el pentagrama de ${otras.map(v => nombres[v][0]).join(', ')}. Escribe todo en el del soprano y usa Ctrl + clic para poner juntas las notas de cada acorde.`,
      `There are notes on the ${otras.map(v => nombres[v][1]).join(', ')} staff. Write everything on the soprano staff and use Ctrl + click to stack the notes of each chord.`);
  }
  const byTick = new Map<number, ParsedNote[]>();
  for (const notes of Object.values(data.voices)) for (const note of notes ?? []) {
    const group = byTick.get(note.tick) ?? [];
    group.push(note); byTick.set(note.tick, group);
  }
  const groups: Group[] = [...byTick].sort(([a], [b]) => a - b).map(([tick, notes]) => ({ tick, notes: notes.sort((a, b) => a.midi - b.midi) }));
  // Compás y tiempo de cada acorde, para que el alumno lo encuentre en la partitura.
  const where = (position: number) => {
    const group = groups[position - 1];
    if (!group) return { es: '', en: '' };
    const { measure, beat } = locate(group.tick, data);
    return { es: ` (compás ${measure}, tiempo ${beat})`, en: ` (measure ${measure}, beat ${beat})` };
  };
  if (groups.length > 1200) {
    add('TRIAD_FILE_LIMIT', 0, 'El archivo excede 1200 posiciones de acorde.', 'The file exceeds 1200 chord positions.');
    return errors;
  }
  // Busca límites globales, tolerando uno o dos acordes omitidos/añadidos.
  // Esto evita el corrimiento en cascada de una simple partición cada 8 notas.
  const distance = new Float64Array(groups.length + 1).fill(Infinity);
  const previous: (Edge | undefined)[] = Array(groups.length + 1);
  distance[0] = 0;
  for (let start = 0; start < groups.length; start++) {
    if (distance[start] + 10 < distance[start + 1]) {
      distance[start + 1] = distance[start] + 10;
      previous[start + 1] = { start, length: 1, matches: [] };
    }
    for (const length of [8, 7, 9, 6, 10]) {
      if (start + length > groups.length) continue;
      const matches = bestMatches(groups.slice(start, start + length));
      const cost = distance[start] + matches[0].score + Math.abs(length - 8) * 0.001;
      if (cost < distance[start + length] - EPSILON) {
        distance[start + length] = cost;
        previous[start + length] = { start, length, matches };
      }
    }
  }
  const edges: Edge[] = [];
  for (let end = groups.length; end > 0;) {
    const edge = previous[end]!;
    edges.push(edge); end = edge.start;
  }
  edges.reverse();
  const keyOf = (c: Candidate) => `${c.root}|${c.variant}`;
  // Serie reconocida sin ambigüedad: se asigna antes de emitir errores para
  // poder reasignar duplicados.
  const chosen: (Match | undefined)[] = edges.map(edge =>
    edge.matches.length === 1 && edge.matches[0].score <= 16 ? edge.matches[0] : undefined);
  const found = new Map<string, number>();
  for (const match of chosen) if (match) found.set(keyOf(match.candidate), (found.get(keyOf(match.candidate)) ?? 0) + 1);
  // Si una variante aparece dos veces y falta otra muy parecida (por ejemplo,
  // una menor melódica con un grado mal alterado que se parece más a la
  // armónica), la copia peor alineada se explica como la variante que falta.
  for (const [key, count] of [...found]) {
    if (count < 2) continue;
    const indexes = chosen.flatMap((m, i) => m && keyOf(m.candidate) === key ? [i] : []).sort((a, b) => chosen[a]!.score - chosen[b]!.score);
    for (const index of indexes.slice(1)) {
      const series = groups.slice(edges[index].start, edges[index].start + edges[index].length);
      const options = CANDIDATES.filter(c => !found.get(keyOf(c))).map(c => matchOf(series, c)).sort((a, b) => a.score - b.score);
      if (options.length && options[0].score <= Math.min(16, chosen[index]!.score + 4)) {
        found.set(key, found.get(key)! - 1);
        found.set(keyOf(options[0].candidate), 1);
        chosen[index] = options[0];
      }
    }
  }
  edges.forEach((edge, index) => {
    const matches = edge.matches;
    if (!chosen[index] && (!matches.length || matches[0].score > 16)) {
      add('TRIAD_UNRECOGNIZED', edge.start + 1, 'No se pudo reconocer esta serie de acordes.', 'This chord series could not be recognized.',
        `Desde el acorde ${edge.start + 1}${where(edge.start + 1).es}: revisa las tres notas simultáneas, las fundamentales y el recorrido por grados.`,
        `From chord ${edge.start + 1}${where(edge.start + 1).en}: check the three simultaneous notes, roots and degree sequence.`);
      return;
    }
    if (!chosen[index]) {
      const names = matches.map(m => `${tonic(m.candidate.root)} · ${TRIAD_VARIANTS[m.candidate.variant].es}`).join(' / ');
      const namesEn = matches.map(m => `${tonic(m.candidate.root)} · ${TRIAD_VARIANTS[m.candidate.variant].en}`).join(' / ');
      add('TRIAD_AMBIGUOUS_SCALE', edge.start + 1, 'La variante de esta serie no es inequívoca.', 'The variant of this series is ambiguous.',
        `Desde el acorde ${edge.start + 1}${where(edge.start + 1).es}: las notas coinciden por igual con ${names}. Revisa los grados alterados; no se cuenta como una variante confirmada.`,
        `From chord ${edge.start + 1}${where(edge.start + 1).en}: the notes match ${namesEn} equally. Check the altered degrees; this is not counted as a confirmed variant.`);
      return;
    }
    const { candidate, shift } = chosen[index]!;
    const label = `${tonic(candidate.root)} · ${TRIAD_VARIANTS[candidate.variant].es}`;
    const labelEn = `${tonic(candidate.root)} · ${TRIAD_VARIANTS[candidate.variant].en}`;
    const series = groups.slice(edge.start, edge.start + edge.length);
    const { steps } = align(series, candidate.pattern, shift, true, candidate.variant === 'MELODIC_MINOR_DESC');
    for (const step of steps) {
      const position = edge.start + (step.actual ?? 0) + 1;
      const at = where(position);
      if (step.expected === undefined) {
        add('TRIAD_EXTRA_CHORD', position, `${label}${at.es}: acorde adicional.`, `${labelEn}${at.en}: extra chord.`);
        continue;
      }
      const expected = candidate.pattern[step.expected];
      const title = `${label}, grado ${expected.degree}`;
      const titleEn = `${labelEn}, degree ${expected.degree}`;
      if (step.actual === undefined) {
        // La bajada puede continuar después de la subida sin repetir I′.
        if (candidate.variant === 'MELODIC_MINOR_DESC' && step.expected === 0) continue;
        const from = locate(groups[edge.start].tick, data);
        add('TRIAD_MISSING_CHORD', edge.start + 1, `${title}: falta el acorde.`, `${titleEn}: missing chord.`,
          `Se esperan ${expected.notes.map(n => n.name).join('–')} en la serie que empieza en el compás ${from.measure}, tiempo ${from.beat}.`,
          `Expected ${expected.notes.map(n => n.name).join('–')} in the series starting at measure ${from.measure}, beat ${from.beat}.`);
        continue;
      }
      const actual = series[step.actual].notes;
      const placed = `${title}${at.es}`, placedEn = `${titleEn}${at.en}`;
      if (actual.length !== 3) {
        add('TRIAD_NOTE_COUNT', position, `${placed}: ${actual.length} notas; se esperan 3.`, `${placedEn}: ${actual.length} notes; expected 3.`,
          `El acorde debe tener fundamental, tercera y quinta: ${expected.notes.map(n => n.name).join('–')}, simultáneas y sin duplicaciones.`,
          `The chord must contain root, third and fifth: ${expected.notes.map(n => n.name).join('–')}, simultaneous and without doubling.`);
        continue;
      }
      const octave = chordOctave(series[step.actual], expected, shift);
      // Un solo reporte por acorde, aunque fallen varias notas.
      const wrong = [0, 1, 2].filter(j => actual[j].midi !== expected.notes[j].midi + octave);
      if (wrong.length) {
        const nameEs = (n: ParsedNote) => { const sp = parseSpelling(n.spelling); return sp ? spellingName(sp, 'es') : nombreNota(undefined, n.midi, 'es'); };
        const nameEn = (n: ParsedNote) => { const sp = parseSpelling(n.spelling); return sp ? spellingName(sp, 'en') : nombreNota(undefined, n.midi, 'en'); };
        const expEs = expected.notes.map(n => spellingName(parseSpelling(n.name)!, 'es')).join('–');
        const expEn = expected.notes.map(n => n.name).join('–');
        const notes = wrong.length === 1 ? 'nota incorrecta' : `${wrong.length} notas incorrectas`;
        const notesEn = wrong.length === 1 ? 'wrong note' : `${wrong.length} wrong notes`;
        add('TRIAD_WRONG_NOTE', position, `${placed}: ${notes}.`, `${placedEn}: ${notesEn}.`,
          `Escribiste ${actual.map(nameEs).join('–')}; corresponde ${expEs}, en estado fundamental y posición cerrada.`,
          `You wrote ${actual.map(nameEn).join('–')}; expected ${expEn}, in close root position.`);
        continue;
      }
      for (let j = 0; j < 3; j++) {
        const got = actual[j], exp = expected.notes[j];
        const spelling = parseSpelling(got.spelling);
        if (!spelling) {
          add('TRIAD_MISSING_SPELLING', position, `${placed}: falta la grafía.`, `${placedEn}: missing spelling.`,
            'Exporta desde Storm Sequencer para conservar las grafías de las notas.', 'Export from Storm Sequencer to preserve note spellings.');
        } else if (!sameSpelling(spelling, parseSpelling(exp.name)!)) {
          add('TRIAD_ENHARMONIC', position, `${placed}: grafía incorrecta.`, `${placedEn}: wrong spelling.`,
            `Escribiste ${spellingName(spelling, 'es')}; corresponde ${spellingName(parseSpelling(exp.name)!, 'es')}.`,
            `You wrote ${spellingName(spelling, 'en')}; expected ${exp.name}.`);
        }
      }
    }
  });
  for (const candidate of CANDIDATES) {
    const count = found.get(`${candidate.root}|${candidate.variant}`) ?? 0;
    const label = `${tonic(candidate.root)} · ${TRIAD_VARIANTS[candidate.variant].es}`;
    const labelEn = `${tonic(candidate.root)} · ${TRIAD_VARIANTS[candidate.variant].en}`;
    if (!count) add('TRIAD_MISSING_SCALE', 0, `Falta ${label}.`, `Missing ${labelEn}.`, 'Escribe esta serie completa: sus acordes en orden por grados, en posición fundamental y cerrada.', 'Write this whole series: its chords in order by degree, in close root position.');
    else if (count > 1) add('TRIAD_DUPLICATE_SCALE', 0, `${label} aparece ${count} veces.`, `${labelEn} appears ${count} times.`);
  }
  // Todas las faltantes deben aparecer incluso si el endpoint resume errores.
  return errors.sort((a, b) => Number(b.rule === 'TRIAD_MISSING_SCALE') - Number(a.rule === 'TRIAD_MISSING_SCALE'));
}
