/** Lesson 8: independent pairs of SATB chords, never movements between pairs. */
import type { ParsedNote, VoiceData } from './midi-parser';
import { FICHA_LECCION_8, type FichaEnlacesSatb } from './motor/fichas';
import { armaduraVigente, grafiasCoincidentes } from './motor/tonalidad';
import { analyzeSatbChords, detectKey, groupChords, identifySatbChord, MAJOR_KEY_MODELS, SATB_VOICES, VOICE_NAMES, type Chord, type KeyModel, type SatbFeedback, type SatbVoice } from './satb-chords-validator';
import { parseSpelling, spellingName, spellingToPc, type Spelling } from './spelling';
import { checkHarmonicMotion, checkMelodicLine, sensibleSopranoSinResolver, type Pitch } from './voice-leading';
import { chordSymbol, type ProgressionChord } from './harmonic-material';
import { textoArmonico, textoMelodico } from './mensajes-movimiento';
import { notaConOctava } from './una-voz';

export const LESSON8_LINKS: { from: ProgressionChord; to: ProgressionChord }[] = [
  [1, 4, 0, 0], [4, 5, 0, 0], [5, 1, 0, 0], [2, 5, 0, 0],
  [5, 6, 0, 0], [6, 2, 0, 0], [1, 7, 0, 1], [4, 5, 1, 0],
].map(([a, b, ai, bi]) => ({ from: { degree: a, inversion: ai }, to: { degree: b, inversion: bi } }));
const linkName = (a: ProgressionChord, b: ProgressionChord) => `${chordSymbol(a)}–${chordSymbol(b)}`;
export const pitches = (chord: Chord, model: KeyModel) => {
  const result: Partial<Record<SatbVoice, Pitch>> = {};
  for (const voice of SATB_VOICES) {
    const n = chord.notes[voice];
    if (!n || chord.problems.includes(voice)) continue;
    const spelling = model.triads.flat().find(t => t.pc === n.midi % 12)?.spelling ?? parseSpelling(n.spelling);
    if (spelling) result[voice] = { midi: n.midi, spelling };
  }
  return result;
};

type Reading = { model: KeyModel; target: number };
/** Una sola nota ajena a la armadura que, corregida, deja un enlace asignado en la tonalidad escrita. */
type Repair = { chord: 0 | 1; voice: SatbVoice; written: ParsedNote; fixed: ParsedNote; target: number; signature: KeyModel; pair: Chord[] };
type PairReading = { pair: Chord[]; candidates: Reading[]; selected?: Reading; fallback?: KeyModel; repair?: Repair };
const modelName = (model: KeyModel, locale: 'es' | 'en') => `${spellingName(model.tonic, locale)} ${locale === 'es' ? 'mayor' : 'major'}`;

/** Armadura vigente al primer ataque, nunca la de un acorde posterior. */
export function activeKey(data: VoiceData, tick: number): KeyModel | undefined {
  return armaduraVigente(data, tick, MAJOR_KEY_MODELS);
}

const rawSpelling = (sp: Spelling) => sp.letter + (sp.alter > 0 ? '#'.repeat(sp.alter) : 'b'.repeat(-sp.alter));

/**
 * Si el enlace no cabe en la armadura escrita por culpa de una sola nota ajena
 * a ella, busca la corrección de medio tono que lo convierte en un enlace
 * asignado de esa tonalidad (p. ej. Si♭ → Si: II–V de Fa vuelve a ser I–IV de Sol).
 */
function oneNoteRepair(pair: Chord[], signature: KeyModel): Repair | undefined {
  const scale = signature.triads.flat();
  const foreign: { chord: 0 | 1; voice: SatbVoice; note: ParsedNote }[] = [];
  pair.forEach((c, i) => SATB_VOICES.forEach(v => {
    const n = c.notes[v];
    if (n && !scale.some(t => t.pc === n.midi % 12)) foreign.push({ chord: i as 0 | 1, voice: v, note: n });
  }));
  if (foreign.length !== 1) return undefined;
  const [{ chord, voice, note }] = foreign;
  const found: Repair[] = [];
  for (const step of [-1, 1]) {
    const tone = scale.find(t => t.pc === (note.midi + step + 12) % 12);
    if (!tone) continue;
    const fixed: ParsedNote = { ...note, midi: note.midi + step, pitch: (note.midi + step + 12) % 12, spelling: rawSpelling(tone.spelling) };
    const repaired = pair.map((c, i) => i === chord ? { ...c, notes: { ...c.notes, [voice]: fixed } } : c);
    const a = identifySatbChord(repaired[0], signature), b = identifySatbChord(repaired[1], signature);
    const target = a && b ? LESSON8_LINKS.findIndex(l => linkName(l.from, l.to) === linkName(a, b)) : -1;
    if (target >= 0) found.push({ chord, voice, written: note, fixed, target, signature, pair: repaired });
  }
  return found.length === 1 ? found[0] : undefined;
}

function readPair(pair: Chord[], data: VoiceData): PairReading {
  const signature = activeKey(data, pair[0].tick);
  const candidates: Reading[] = [];
  for (const model of MAJOR_KEY_MODELS) {
    const a = identifySatbChord(pair[0], model), b = identifySatbChord(pair[1], model);
    if (!a || !b) continue;
    const target = LESSON8_LINKS.findIndex(l => linkName(l.from, l.to) === linkName(a, b));
    if (target >= 0) candidates.push({ model, target });
  }
  const signed = candidates.find(c => c.model === signature);
  if (signed) return { pair, candidates: [signed], selected: signed };
  const repair = signature ? oneNoteRepair(pair, signature) : undefined;
  // Las grafías distinguen lecturas enarmónicas, pero no deciden Do–Fa entre Do y Fa.
  const score = (model: KeyModel) => grafiasCoincidentes(pair.flatMap(c => Object.values(c.notes)), model.triads.flat(), true);
  const best = Math.max(...candidates.map(c => score(c.model)));
  const preferred = candidates.filter(c => score(c.model) === best);
  if (preferred.length) return { pair, candidates: preferred, selected: preferred.length === 1 ? preferred[0] : undefined, repair };
  // Un par no asignado todavía necesita diagnóstico, p. ej. II6/3–V en Re.
  // Conserva la armadura si explica sus alturas; no impongas una tonalidad ajena.
  const inSignature = signature && pair.flatMap(c => Object.values(c.notes))
    .every(n => signature.triads.flat().some(t => t.pc === n.midi % 12));
  const fallback = inSignature ? signature : detectKey(pair, { ...data, keyChanges: signature ? [{ tick: pair[0].tick, key: signature.key }] : [] });
  return { pair, candidates: [], fallback, repair };
}

/** Resuelve primero armaduras/lecturas únicas para que el orden de los enlaces no adivine la tarea. */
function resolvePairs(chords: Chord[], data: VoiceData): PairReading[] {
  const readings: PairReading[] = [];
  for (let i = 0; i + 1 < chords.length; i += 2) readings.push(readPair(chords.slice(i, i + 2), data));
  const confirmed = new Set(readings.flatMap(r => r.selected ? [r.selected.target] : []));
  let changed = true;
  while (changed) {
    changed = false;
    // Una ronda usa el mismo conjunto de confirmados para todos los pares.
    const resolved = readings.filter(r => !r.selected && r.candidates.length > 1).flatMap(r => {
      const missing = r.candidates.filter(c => !confirmed.has(c.target));
      return missing.length === 1 ? [{ reading: r, selected: missing[0] }] : [];
    });
    for (const { reading, selected } of resolved) {
      reading.selected = selected; confirmed.add(selected.target); changed = true;
    }
  }
  return readings;
}

const BLOQUEAN = ['SATB_FOREIGN_NOTE', 'SATB_MISSING_THIRD', 'SATB_MISSING_ROOT', 'SATB_UNRECOGNIZED'];

export function validateLesson8SatbLinks(data: VoiceData, ficha: FichaEnlacesSatb = FICHA_LECCION_8): SatbFeedback[] {
  const n = ficha.tarea.acordes;
  const out: SatbFeedback[] = [];
  const add = (rule: string, position: number, titleEs: string, titleEn: string, detailEs = '', detailEn = '', severity: SatbFeedback['severity'] = 'error') =>
    out.push({ rule, position, titleEs, titleEn, detailEs, detailEn, severity });
  const chords = groupChords(data);
  if (chords.length > ficha.limiteAcordes) {
    add('SATB_FILE_LIMIT', 0, 'El archivo tiene demasiados acordes.', 'The file has too many chords.', `Se encontraron ${chords.length}; la tarea pide ${n}.`, `Found ${chords.length}; the assignment asks for ${n}.`);
    return out;
  }
  if (!chords.length) add('SATB_NO_CHORDS', 0, 'El archivo no contiene acordes.', 'The file contains no chords.', 'Escribe 8 enlaces de dos acordes en las cuatro voces.', 'Write 8 two-chord connections in the four voices.');
  if (chords.length !== n) add('LINK_CHORD_COUNT', 0, `Se encontraron ${chords.length} acordes; la tarea pide ${n}.`, `Found ${chords.length} chords; the assignment asks for ${n}.`,
    chords.length % 2 ? 'El número es impar: el último acorde queda sin pareja. Se revisan los enlaces completos.' : 'La tarea pide 8 enlaces de dos acordes. Se revisan los enlaces completos.',
    chords.length % 2 ? 'The count is odd: the last chord has no partner. Complete pairs are reviewed.' : 'The assignment asks for 8 two-chord connections. Complete pairs are reviewed.');
  const seen = new Set<number>();
  const usedKeys = new Map<KeyModel, number[]>();
  const readings = resolvePairs(chords, data);
  // Ejercicio completo: si la lectura deducida choca con otro enlace (enlace o
  // tonalidad repetidos) y corregir una sola nota recupera la armadura escrita
  // con un enlace que nadie más cubre, el error es esa nota, no la armadura.
  const noteFirst = new Set<PairReading>();
  const explainers: SatbFeedback[] = [];
  for (const r of readings) {
    if (!r.repair) continue;
    const others = readings.filter(o => o !== r);
    const targets = new Set(others.flatMap(o => o.selected ? [o.selected.target] : o.repair && noteFirst.has(o) ? [o.repair.target] : []));
    const keys = new Set(others.flatMap(o => noteFirst.has(o) ? [o.repair!.signature] : o.selected ? [o.selected.model] : o.fallback ? [o.fallback] : []));
    // Sin lectura (enlace no reconocido), la nota es la única explicación a la
    // vista; con lecturas en otras tonalidades, todas deben chocar con el resto.
    const readingsOf = r.selected ? [r.selected] : r.candidates;
    const clashes = readingsOf.every(c => targets.has(c.target) || keys.has(c.model));
    if (clashes && !targets.has(r.repair.target) && !keys.has(r.repair.signature)) noteFirst.add(r);
  }
  for (const [index, original] of readings.entries()) {
    const repaired = noteFirst.has(original) ? original.repair! : undefined;
    const reading: PairReading = repaired
      ? { pair: repaired.pair, candidates: [{ model: repaired.signature, target: repaired.target }], selected: { model: repaired.signature, target: repaired.target } }
      : original;
    const [first, second] = reading.pair, p = second.position;
    const fix = original.repair;
    const fixText = fix && (() => {
      const link = LESSON8_LINKS[fix.target], c = original.pair[fix.chord];
      const voiceEs = VOICE_NAMES[fix.voice].es, voiceEn = VOICE_NAMES[fix.voice].en;
      const wrote = (l: 'es' | 'en') => notaConOctava(fix.written.spelling, fix.written.midi, l);
      const should = (l: 'es' | 'en') => notaConOctava(fix.fixed.spelling, fix.fixed.midi, l);
      const heard = original.selected && LESSON8_LINKS[original.selected.target];
      return {
        titleEs: `Enlace ${index + 1}: el ${wrote('es')} de ${voiceEs} (acorde ${c.position}) no está en la armadura de ${modelName(fix.signature, 'es')}.`,
        titleEn: `Connection ${index + 1}: the ${voiceEn} ${wrote('en')} (chord ${c.position}) is not in the key signature of ${modelName(fix.signature, 'en')}.`,
        detailEs: (heard ? `Con ${wrote('es')}, este enlace se oye como ${linkName(heard.from, heard.to)} de ${modelName(original.selected!.model, 'es')}. ` : '')
          + `Con ${should('es')}, como pide la armadura, es ${linkName(link.from, link.to)} en ${modelName(fix.signature, 'es')}.`,
        detailEn: (heard ? `With ${wrote('en')}, this connection sounds like ${linkName(heard.from, heard.to)} in ${modelName(original.selected!.model, 'en')}. ` : '')
          + `With ${should('en')}, as the key signature says, it is ${linkName(link.from, link.to)} in ${modelName(fix.signature, 'en')}.`,
      };
    })();
    if (repaired && fixText) {
      add('LINK_NOTE_AGAINST_KEY', p, fixText.titleEs, fixText.titleEn,
        `${fixText.detailEs} Es un enlace que falta, en una tonalidad que ningún otro enlace usa: revisa esa nota. El resto del enlace se revisa como si dijera ${notaConOctava(repaired.fixed.spelling, repaired.fixed.midi, 'es')}.`,
        `${fixText.detailEn} That is a missing connection, in a key no other connection uses: check that note. The rest of the connection is reviewed as if it read ${notaConOctava(repaired.fixed.spelling, repaired.fixed.midi, 'en')}.`);
    }
    if (!reading.selected && reading.candidates.length > 1) {
      const alternatives = (locale: 'es' | 'en') => reading.candidates.map(c => {
        const link = LESSON8_LINKS[c.target];
        return `${linkName(link.from, link.to)} ${locale === 'es' ? 'en' : 'in'} ${modelName(c.model, locale)}`;
      }).join(locale === 'es' ? ' o ' : ' or ');
      const roots = (locale: 'es' | 'en') => reading.pair.map(c => {
        const identified = identifySatbChord(c, reading.candidates[0].model)!;
        return spellingName(identified.root, locale);
      }).join('–');
      add('LINK_AMBIGUOUS_KEY', p, `Enlace ${index + 1}: ${roots('es')} puede ser ${alternatives('es')}.`, `Connection ${index + 1}: ${roots('en')} could be ${alternatives('en')}.`,
        'Pon la armadura de la tonalidad al inicio del compás. Este enlace no se cuenta como confirmado.',
        'Set the key signature at the beginning of the measure. This connection is not counted as confirmed.');
      // Reporta solo defectos de construcción compartidos por todas las lecturas.
      const analyses = reading.candidates.map(c => analyzeSatbChords(reading.pair, c.model, ficha.cuarteto).feedback.filter(f => f.severity === 'error'));
      const common = analyses[0].filter(f => analyses.every(a => a.some(other => other.rule === f.rule && other.position === f.position && other.detailEs === f.detailEs)));
      out.push(...common.map(f => ({ ...f, titleEs: `Acorde ${f.position}: revisa la construcción.`, titleEn: `Chord ${f.position}: check its construction.` })));
      continue;
    }
    const model = reading.selected?.model ?? reading.fallback!;
    const analysis = analyzeSatbChords(reading.pair, model, ficha.cuarteto);
    out.push(...analysis.feedback.filter(f => f.severity === 'error'));
    usedKeys.set(model, [...(usedKeys.get(model) ?? []), index + 1]);
    // La tarea pide la armadura de cada tonalidad al inicio de su compás (D8):
    // debe regir en los dos acordes del enlace.
    const signature = activeKey(data, first.tick), later = activeKey(data, second.tick);
    const alternative = !repaired && fixText
      ? { es: ` También puede ser una nota: ${fixText.detailEs.replace(/^Con [^,]+, este enlace se oye como [^.]+\. /, '')} Si eso querías, revisa el ${notaConOctava(fix!.written.spelling, fix!.written.midi, 'es')} de ${VOICE_NAMES[fix!.voice].es} (acorde ${original.pair[fix!.chord].position}).`,
          en: ` It may also be a single note: ${fixText.detailEn.replace(/^With [^,]+, this connection sounds like [^.]+\. /, '')} If that is what you meant, check the ${VOICE_NAMES[fix!.voice].en} ${notaConOctava(fix!.written.spelling, fix!.written.midi, 'en')} (chord ${original.pair[fix!.chord].position}).` }
      : { es: '', en: '' };
    if (reading.selected && signature !== model && later === model) add('LINK_KEY_SIGNATURE', p,
      `Enlace ${index + 1}: la armadura de ${modelName(model, 'es')} llega tarde, en el acorde ${p}.`,
      `Connection ${index + 1}: the key signature of ${modelName(model, 'en')} comes late, at chord ${p}.`,
      `Debe regir desde el primer acorde del enlace: ponla al inicio de este compás.`,
      `It must apply from the first chord of the connection: set it at the start of this measure.`);
    else if (reading.selected && signature === model && later !== model) add('LINK_KEY_SIGNATURE', p,
      `Enlace ${index + 1}: la armadura cambia ${later ? `a la de ${modelName(later, 'es')}` : ''} dentro del enlace, en el acorde ${p}.`.replace('  ', ' '),
      `Connection ${index + 1}: the key signature changes ${later ? `to ${modelName(later, 'en')} ` : ''}inside the connection, at chord ${p}.`,
      `El enlace está en ${modelName(model, 'es')} y su armadura debe regir en los dos acordes. Pon el cambio al inicio del compás siguiente.`,
      `The connection is in ${modelName(model, 'en')} and its key signature must apply to both chords. Put the change at the start of the next measure.`);
    else if (reading.selected && signature !== model) add('LINK_KEY_SIGNATURE', p,
      `Enlace ${index + 1}: está en ${modelName(model, 'es')}, pero ${signature ? `la armadura vigente es la de ${modelName(signature, 'es')}` : 'no hay armadura'}.`,
      `Connection ${index + 1}: it is in ${modelName(model, 'en')}, but ${signature ? `the key signature in force is ${modelName(signature, 'en')}` : 'there is no key signature'}.`,
      `Pon la armadura de ${modelName(model, 'es')} al inicio de este compás.${alternative.es}`,
      `Set the key signature of ${modelName(model, 'en')} at the start of this measure.${alternative.en}`);
    const a = identifySatbChord(first, model), b = identifySatbChord(second, model);
    const at = `Enlace ${index + 1} (acordes ${first.position}–${p})`;
    const atEn = `Connection ${index + 1} (chords ${first.position}–${p})`;
    if (a && b) {
      const name = linkName(a, b);
      const target = LESSON8_LINKS.findIndex(l => linkName(l.from, l.to) === name);
      if (target < 0) {
        const related = LESSON8_LINKS.find(l => l.from.degree === a.degree && l.to.degree === b.degree);
        add('LINK_UNASSIGNED', p, `${at}: escribiste ${name}.`, `${atEn}: you wrote ${name}.`,
          related ? `La tarea pide ${linkName(related.from, related.to)}; respeta los estados indicados (sin cifra: estado fundamental).` : 'Este enlace no es uno de los 8 asignados.',
          related ? `The assignment asks for ${linkName(related.from, related.to)}; use the specified inversions (no figure: root position).` : 'This connection is not one of the 8 assigned connections.');
        explainers.push(out[out.length - 1]);
      } else {
        if (seen.has(target)) {
          add('LINK_DUPLICATE', p, `${at}: ${name} repetido.`, `${atEn}: repeated ${name}.`, 'Cada enlace asignado debe aparecer una vez.', 'Each assigned connection must appear once.');
          explainers.push(out[out.length - 1]);
        }
        seen.add(target);
      }
      const details = (locale: 'es' | 'en') => [first, second].map(c => {
        const info = analysis.feedback.find(f => f.rule === 'SATB_CHORD_INFO' && f.position === c.position);
        return info ? `${c.position}: ${locale === 'es' ? info.detailEs : info.detailEn}` : '';
      }).join(' ');
      // Compases reales del enlace (no se supone que el enlace N esté en el compás N).
      const bar = 4 * data.ticksPerBeat, m0 = Math.floor(first.tick / bar) + 1, m1 = Math.floor(second.tick / bar) + 1;
      const whereEs = m0 === m1 ? `compás ${m0}` : `compases ${m0}–${m1}`, whereEn = m0 === m1 ? `measure ${m0}` : `measures ${m0}–${m1}`;
      add('LINK_INFO', first.position, `Enlace ${index + 1} (${whereEs}): ${modelName(model, 'es')}, ${name} (${spellingName(a.root, 'es')}–${spellingName(b.root, 'es')}).`, `Connection ${index + 1} (${whereEn}): ${modelName(model, 'en')}, ${name} (${spellingName(a.root, 'en')}–${spellingName(b.root, 'en')}).`, details('es'), details('en'), 'info');
    } else {
      // Si un acorde no se reconoce por un error de construcción ya señalado, el
      // enlace no reconocido es su consecuencia: se dice en ese mismo error.
      const cause = analysis.feedback.find(f => f.severity === 'error' && BLOQUEAN.includes(f.rule)
        && [[first, a], [second, b]].some(([c, id]) => !id && (c as Chord).position === f.position));
      if (cause) {
        cause.detailEs += ` Por eso no se puede identificar el enlace ${index + 1}.`;
        cause.detailEn += ` That is why connection ${index + 1} cannot be identified.`;
        explainers.push(cause);
      } else {
        add('LINK_UNRECOGNIZED', p, `${at}: no se puede identificar el enlace.`, `${atEn}: the connection cannot be identified.`, 'Corrige la construcción de ambos acordes para reconocer sus grados y estados.', 'Correct both chords so their degrees and inversions can be recognized.');
        explainers.push(out[out.length - 1]);
      }
    }
    const before = pitches(first, model), after = pitches(second, model);
    for (const voice of SATB_VOICES) {
      if (!before[voice] || !after[voice]) continue;
      for (const issue of checkMelodicLine([before[voice]!, after[voice]!], { leadingPc: model.leadingPc, allowRepeat: true })) {
        const t = textoMelodico(issue, [before[voice]!, after[voice]!], VOICE_NAMES[voice], true);
        add(issue.rule, p, `${at}: ${t.titleEs}`, `${atEn}: ${t.titleEn}`, t.detailEs, t.detailEn);
      }
    }
    for (const issue of checkHarmonicMotion(SATB_VOICES, before, after)) {
      const t = textoArmonico(issue, before, after, VOICE_NAMES);
      add(issue.rule, p, `${at}: ${t.titleEs}`, `${atEn}: ${t.titleEn}`, t.detailEs, t.detailEn);
    }
    const s0 = before.SOPRANO, s1 = after.SOPRANO;
    const tonicPc = spellingToPc(model.tonic);
    const nextPcs = Object.values(second.notes).map(n => n.midi % 12);
    if (sensibleSopranoSinResolver(s0, s1, { leadingPc: model.leadingPc, tonicPc, nextPcs, IIIaIV: a?.degree === 3 && b?.degree === 4 })) {
      add('LINK_LEADING_TONE_SOPRANO', p, `${at}: la sensible en soprano debe subir a la tónica.`, `${atEn}: the soprano leading tone must rise to the tonic.`, 'Si el segundo acorde contiene la tónica, la sensible del soprano sube un semitono (excepto III–IV).', 'When the second chord contains the tonic, the soprano leading tone rises one semitone (except III–IV).');
    }
  }
  // Un acorde final sin pareja conserva su diagnóstico de construcción.
  if (chords.length % 2) {
    const final = chords.at(-1)!;
    const model = activeKey(data, final.tick) ?? detectKey([final], data);
    out.push(...analyzeSatbChords([final], model, ficha.cuarteto).feedback.filter(f => f.severity === 'error'));
  }
  if (usedKeys.size) add('LINK_KEYS', 0, `Tonalidades usadas: ${[...usedKeys.keys()].map(m => modelName(m, 'es')).join(', ')}.`, `Keys used: ${[...usedKeys.keys()].map(m => modelName(m, 'en')).join(', ')}.`, '', '', 'info');
  for (const [model, indices] of usedKeys) if (indices.length > 1) {
    add('LINK_REPEATED_KEY', (indices[1] - 1) * 2 + 1, `Tonalidad repetida: ${modelName(model, 'es')}.`, `Repeated key: ${modelName(model, 'en')}.`,
      `Enlaces ${indices.join(', ')}. La tarea pide cada enlace en una tonalidad mayor distinta.`,
      `Connections ${indices.join(', ')}. The assignment asks for each connection in a different major key.`);
  }
  const missing = LESSON8_LINKS.filter((_, i) => !seen.has(i)).map(l => linkName(l.from, l.to));
  const unknown = explainers;
  if (missing.length && missing.length <= unknown.length) {
    // Una consecuencia, no otro error: el enlace que falta es probablemente el que no se reconoce.
    unknown[0].detailEs += ` Falta${missing.length > 1 ? 'n' : ''} ${missing.join(', ')}: revisa si este enlace debía ser ${missing.length > 1 ? 'uno de ellos' : 'ese'}.`;
    unknown[0].detailEn += ` Missing: ${missing.join(', ')}. Check whether this connection was meant to be ${missing.length > 1 ? 'one of them' : 'that one'}.`;
  } else if (missing.length) add('LINK_MISSING', 0, `Faltan enlaces: ${missing.join(', ')}.`, `Missing connections: ${missing.join(', ')}.`, 'Escribe cada enlace asignado una vez, en cualquier orden.', 'Write each assigned connection once, in any order.');
  return out.sort((a, b) => a.position - b.position);
}
