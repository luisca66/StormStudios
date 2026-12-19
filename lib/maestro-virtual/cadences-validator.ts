/** Lesson 9 — Medrano PDF p. 20. Independent cadences in 4/4. */
import type { VoiceData } from './midi-parser';
import { FICHA_LECCION_9, type FichaCadencias } from './motor/fichas';
import { grafiasCoincidentes } from './motor/tonalidad';
import { analyzeSatbChords, detectKey, groupChords, identifySatbChord, MAJOR_KEY_MODELS, SATB_VOICES, VOICE_NAMES, type Chord, type KeyModel, type SatbFeedback } from './satb-chords-validator';
import { activeKey, pitches } from './satb-links-validator';
import { chordSymbol, type ProgressionChord } from './harmonic-material';
import { spellingName, spellingToPc } from './spelling';
import { checkHarmonicMotion, checkMelodicLine, sensibleSopranoSinResolver } from './voice-leading';
import { textoArmonico, textoMelodico } from './mensajes-movimiento';

const TYPES = ['authentic', 'plagal', 'complete', 'extended'] as const;
type CadenceType = typeof TYPES[number];
const NAMES: Record<CadenceType, [string, string]> = {
  authentic: ['auténtica', 'authentic'], plagal: ['plagal', 'plagal'],
  complete: ['completa', 'complete'], extended: ['ampliada', 'extended'],
};
const keyName = (m: KeyModel, l: 'es' | 'en') => `${spellingName(m.tonic, l)} ${l === 'es' ? 'mayor' : 'major'}`;

/** Relax only inversions for diagnostics and recovering the next cadence boundary. */
function cadenceType(chords: (ProgressionChord | null)[], relaxed = false): CadenceType | undefined {
  if (chords.some(c => !c)) return;
  const cs = chords as ProgressionChord[];
  const degrees = cs.map(c => c.degree).join(',');
  let type: CadenceType | undefined;
  if (degrees === '5,1') type = 'authentic';
  if (degrees === '4,1') type = 'plagal';
  if (cs.length === 3 && [2, 4, 6].includes(cs[0].degree) && degrees.endsWith(',5,1')) type = 'complete';
  if (cs.length === 4 && [2, 4].includes(cs[0].degree) && degrees.endsWith(',1,5,1')) type = 'extended';
  if (!type || relaxed) return type;
  if (cs.slice(-2).some(c => c.inversion !== 0)) return;
  if (cs.length > 2 && !(cs[0].inversion === 0 || ([2, 4].includes(cs[0].degree) && cs[0].inversion === 1))) return;
  if (type === 'extended' && cs[1].inversion !== 2) return;
  return type;
}

function segment(chords: Chord[], data: VoiceData): Chord[][] {
  const groups: Chord[][] = [];
  let current: Chord[] = [];
  const bar = data.ticksPerBeat * 4;
  for (const chord of chords) {
    const previous = current.at(-1);
    if (previous) {
      const newKey = data.keyChanges.some(k => k.tick > previous.tick && k.tick <= chord.tick);
      const end = Math.max(...Object.values(previous.notes).map(n => n.tick + (n.durationTicks ?? 2 * data.ticksPerBeat)));
      const models = activeKey(data, current[0].tick);
      const closes = (models ? [models] : MAJOR_KEY_MODELS).some(m => {
        const reading = current.map(c => identifySatbChord(c, m));
        return reading.at(-1)?.inversion === 0 && cadenceType(reading, true);
      });
      if (newKey || (chord.tick % bar === 0 && (end < chord.tick || closes))) {
        groups.push(current); current = [];
      }
    }
    current.push(chord);
  }
  if (current.length) groups.push(current);
  return groups;
}

const BLOQUEAN = ['SATB_FOREIGN_NOTE', 'SATB_MISSING_THIRD', 'SATB_MISSING_ROOT', 'SATB_UNRECOGNIZED'];

export function validateLesson9Cadences(data: VoiceData, ficha: FichaCadencias = FICHA_LECCION_9): SatbFeedback[] {
  const n = ficha.tarea.acordes;
  const out: SatbFeedback[] = [];
  const add = (rule: string, position: number, titleEs: string, titleEn: string, detailEs = '', detailEn = '', severity: SatbFeedback['severity'] = 'error') =>
    out.push({ rule, position, titleEs, titleEn, detailEs, detailEn, severity });
  const chords = groupChords(data), beat = data.ticksPerBeat;
  if (chords.length > ficha.limiteAcordes) {
    add('CADENCE_FILE_LIMIT', 0, 'El archivo tiene demasiados acordes.', 'The file has too many chords.', `Se encontraron ${chords.length}; la tarea pide ${n}.`, `Found ${chords.length}; the assignment asks for ${n}.`);
    return out;
  }
  if (!chords.length) add('CADENCE_NO_CHORDS', 0, 'El archivo no contiene acordes.', 'The file contains no chords.');
  // La tarea se escribe en 4/4: pulsos fuertes, compases y duraciones se miden así.
  const other = (data.timeSignatures ?? []).find(t => t.numerator !== 4 || t.denominator !== 4);
  if (other) {
    add('CADENCE_TIME_SIGNATURE', 0, `El archivo está en ${other.numerator}/${other.denominator}; la tarea se escribe en 4/4.`,
      `The file is in ${other.numerator}/${other.denominator}; the assignment is written in 4/4.`,
      'Cambia el compás a 4/4 en Storm Sequencer y vuelve a enviar la tarea. Sin el compás correcto no puedo revisar en qué tiempo cae cada acorde.',
      'Change the time signature to 4/4 in Storm Sequencer and submit again. Without the right meter I cannot check which beat each chord falls on.');
    return out;
  }
  // Sin la duración de alguna nota no se puede comprobar que cada acorde dure una mitad.
  if (chords.some(c => Object.values(c.notes).some(note => note.durationTicks === undefined))) {
    add('CADENCE_DURATION', 0, 'No puedo medir la duración de todas las notas.', 'I cannot measure the length of every note.',
      'Vuelve a exportar el MIDI desde Storm Sequencer para que cada nota tenga su duración.',
      'Export the MIDI again from Storm Sequencer so every note has its length.');
  }
  if (chords.length !== n) add('CADENCE_CHORD_COUNT', 0, `Se encontraron ${chords.length} acordes; se esperan ${n}.`, `Found ${chords.length} chords; expected ${n}.`, 'Escribe 4 cadencias: 2 + 2 + 3 + 4 acordes.', 'Write 4 cadences: 2 + 2 + 3 + 4 chords.');
  const seen = new Set<CadenceType>();
  const keys = new Map<KeyModel, { number: number; position: number }[]>();
  // Lo que explica que una cadencia no se reconozca (para no contarlo dos veces).
  const explainers: SatbFeedback[] = [];
  for (const [index, group] of segment(chords, data).entries()) {
    const first = group[0], last = group.at(-1)!, p = first.position;
    let model = activeKey(data, first.tick);
    if (!model) {
      const candidates = MAJOR_KEY_MODELS.filter(m => cadenceType(group.map(c => identifySatbChord(c, m)), true));
      const score = (m: KeyModel) => grafiasCoincidentes(group.flatMap(c => Object.values(c.notes)), m.triads.flat(), true);
      const best = Math.max(...candidates.map(score));
      const preferred = candidates.filter(m => score(m) === best);
      if (preferred.length > 1) {
        add('CADENCE_AMBIGUOUS_KEY', p, `Cadencia ${index + 1}: tonalidad ambigua.`, `Cadence ${index + 1}: ambiguous key.`,
          `Lecturas posibles: ${preferred.map(m => keyName(m, 'es')).join(', ')}. Pon la armadura al inicio; no se cuenta como confirmada.`,
          `Possible readings: ${preferred.map(m => keyName(m, 'en')).join(', ')}. Set the opening key signature; this cadence is not counted as confirmed.`);
        const analyses = preferred.map(m => analyzeSatbChords(group, m, ficha.cuarteto).feedback.filter(f => f.severity === 'error'));
        out.push(...analyses[0].filter(f => analyses.every(a => a.some(other =>
          other.rule === f.rule && other.position === f.position && other.detailEs === f.detailEs))));
        continue;
      }
      model = preferred[0] ?? detectKey(group, { ...data, keyChanges: [] });
    }
    keys.set(model, [...(keys.get(model) ?? []), { number: index + 1, position: p }]);
    const identified = group.map(c => identifySatbChord(c, model));
    const type = cadenceType(identified);
    const symbol = identified.map(c => c ? chordSymbol(c) : '?').join('–');
    const analysis = analyzeSatbChords(group, model, ficha.cuarteto);
    out.push(...analysis.feedback.filter(f => f.severity === 'error'));
    // Si el único problema es que los dos últimos acordes están invertidos, se
    // explica una sola vez (CADENCE_FINAL_INVERSION) y no como cadencia no reconocida.
    const rooted = identified.map((c, i) => (c && i >= identified.length - 2 ? { ...c, inversion: 0 } : c));
    const onlyInversion = !type ? cadenceType(rooted) : undefined;
    const wouldBe = onlyInversion ? NAMES[onlyInversion] : undefined;
    // Si un acorde no se reconoce por un error de construcción ya señalado, la
    // cadencia no reconocida es su consecuencia: se dice en ese mismo error.
    const cause = analysis.feedback.find(f => f.severity === 'error' && BLOQUEAN.includes(f.rule)
      && group.some((c, i) => !identified[i] && c.position === f.position));
    if (!type && !onlyInversion && cause) {
      cause.detailEs += ` Por eso la cadencia ${index + 1} no se reconoce (${symbol}).`;
      cause.detailEn += ` That is why cadence ${index + 1} cannot be recognized (${symbol}).`;
      explainers.push(cause);
    } else if (!type && !onlyInversion) {
      add('CADENCE_UNRECOGNIZED', p, `Cadencia ${index + 1}: ${symbol} no corresponde a un tipo asignado.`, `Cadence ${index + 1}: ${symbol} does not match an assigned type.`,
        'Auténtica V–I; plagal IV–I; completa IV/IV6/3/II/II6/3/VI–V–I; ampliada IV/IV6/3/II/II6/3–I6/4–V–I. Los dos últimos acordes van en estado fundamental.',
        'Authentic V–I; plagal IV–I; complete IV/IV6/3/II/II6/3/VI–V–I; extended IV/IV6/3/II/II6/3–I6/4–V–I. The final two chords must be in root position.');
      explainers.push(out[out.length - 1]);
    }
    else if (type) {
      if (seen.has(type)) add('CADENCE_DUPLICATE', p, `Cadencia ${NAMES[type][0]} repetida.`, `Repeated ${NAMES[type][1]} cadence.`);
      seen.add(type);
    }
    if (identified.slice(-2).some(c => c && c.inversion !== 0)) add('CADENCE_FINAL_INVERSION', last.position,
      'Los dos últimos acordes deben estar en estado fundamental.', 'The final two chords must be in root position.',
      `Cifrado escrito: ${symbol}.${wouldBe ? ` Con ambos en estado fundamental sería una cadencia ${wouldBe[0]}.` : ''}`,
      `Written figures: ${symbol}.${wouldBe ? ` With both in root position it would be ${/^[aeiou]/.test(wouldBe[1]) ? 'an' : 'a'} ${wouldBe[1]} cadence.` : ''}`);
    identified.forEach((c, i) => {
      if (c?.degree !== 1 || c.inversion !== 2) return;
      if (group[i].tick % (2 * beat) !== 0) add('CADENCE_SIX_FOUR_WEAK_BEAT', group[i].position,
        'El I6/4 debe caer en tiempo 1 o 3.', 'I6/4 must fall on beat 1 or 3.');
      if (!(cadenceType(identified, true) === 'extended' && i === group.length - 3)) add('CADENCE_SIX_FOUR_POSITION', group[i].position,
        'El I6/4 solo corresponde antes de V–I en la ampliada.', 'I6/4 belongs immediately before V–I in the extended cadence.');
    });
    if (first.tick % (4 * beat) !== 0) add('CADENCE_START_MEASURE', p, 'Cada cadencia empieza en un compás nuevo.', 'Each cadence starts in a new measure.');
    // Duraciones: un solo aviso por cadencia, con los acordes afectados. Las
    // cuatro voces de cada acorde duran lo mismo (una mitad; el I final puede
    // ser entera) y ninguna sigue sonando cuando entra el acorde siguiente.
    const invading: number[] = [];
    const wrongLength = group.filter((c, i) => {
      const finalTonic = i === group.length - 1 && identified[i]?.degree === 1;
      const lengths = Object.values(c.notes).flatMap(n => n.durationTicks === undefined ? [] : [n.durationTicks]);
      if (!lengths.length) return false;
      const next = chords[chords.indexOf(c) + 1];
      if (next && c.tick + Math.max(...lengths) > next.tick) invading.push(c.position);
      const uniform = lengths.every(d => d === lengths[0]);
      const allowed = lengths[0] === 2 * beat || (finalTonic && lengths[0] === 4 * beat);
      return !uniform || !allowed || invading.includes(c.position);
    });
    if (wrongLength.length) {
      const list = (ps: number[], l: 'es' | 'en') => ps.length > 1 ? `${ps.slice(0, -1).join(', ')} ${l === 'es' ? 'y' : 'and'} ${ps.at(-1)}` : `${ps[0]}`;
      const ps = wrongLength.map(c => c.position), many = ps.length > 1;
      add('CADENCE_DURATION', ps[0], `Cadencia ${index + 1}: usa mitades.`, `Cadence ${index + 1}: use half notes.`,
        `${many ? `Los acordes ${list(ps, 'es')} deben durar una mitad cada uno` : `El acorde ${ps[0]} debe durar una mitad`}, igual en las cuatro voces; el I final también puede ser entera.`
          + (invading.length ? ` En ${invading.length > 1 ? `los acordes ${list(invading, 'es')}` : `el acorde ${invading[0]}`}, una voz sigue sonando cuando entra el acorde siguiente.` : ''),
        `${many ? `Chords ${list(ps, 'en')} should each last a half note` : `Chord ${ps[0]} should last a half note`}, the same in all four voices; the final I may also be a whole note.`
          + (invading.length ? ` In ${invading.length > 1 ? `chords ${list(invading, 'en')}` : `chord ${invading[0]}`}, a voice is still sounding when the next chord comes in.` : ''));
    }
    const details = (l: 'es' | 'en') => analysis.feedback.filter(f => f.rule === 'SATB_CHORD_INFO').map(f =>
      `${f.position}: ${l === 'es' ? f.detailEs : f.detailEn}`).join(' ') + (identified.some(c => c?.inversion === 2 && c.degree === 1)
        ? (l === 'es' ? ' En el I6/4 es habitual duplicar el bajo; las otras duplicaciones permitidas también son válidas.' : 'Doubling the bass is usual in I6/4; other permitted doublings are also valid.') : '');
    const m0 = Math.floor(first.tick / (4 * beat)) + 1, m1 = Math.floor(last.tick / (4 * beat)) + 1;
    const measures = m0 === m1 ? `${m0}` : `${m0}–${m1}`;
    add('CADENCE_INFO', p, `Cadencia ${index + 1} (${m0 === m1 ? 'compás' : 'compases'} ${measures}): ${keyName(model, 'es')}, ${type ? NAMES[type][0] : 'no reconocida'} ${symbol}.`,
      `Cadence ${index + 1} (${m0 === m1 ? 'measure' : 'measures'} ${measures}): ${keyName(model, 'en')}, ${type ? NAMES[type][1] : 'unrecognized'} ${symbol}.`, details('es'), details('en'), 'info');
    const lines = group.map(c => pitches(c, model));
    for (const voice of SATB_VOICES) {
      // Missing or polyphonic attacks break the line, rather than creating invented intervals.
      for (let start = 0; start < lines.length;) {
        if (!lines[start][voice]) { start++; continue; }
        let end = start + 1;
        while (end < lines.length && lines[end][voice]) end++;
        const line = lines.slice(start, end).map(l => l[voice]!);
        for (const issue of checkMelodicLine(line, { leadingPc: model.leadingPc, allowRepeat: true })) {
          const t = textoMelodico(issue, line, VOICE_NAMES[voice]);
          add(issue.rule, group[start + issue.index + 1].position, `Cadencia ${index + 1}: ${t.titleEs}`, `Cadence ${index + 1}: ${t.titleEn}`, t.detailEs, t.detailEn);
        }
        start = end;
      }
    }
    for (let i = 0; i + 1 < lines.length; i++) {
      for (const issue of checkHarmonicMotion(SATB_VOICES, lines[i], lines[i + 1])) {
        const t = textoArmonico(issue, lines[i], lines[i + 1], VOICE_NAMES);
        add(issue.rule, group[i + 1].position, `Cadencia ${index + 1}: ${t.titleEs}`, `Cadence ${index + 1}: ${t.titleEn}`, t.detailEs, t.detailEn);
      }
      const s0 = lines[i].SOPRANO, s1 = lines[i + 1].SOPRANO;
      const tonic = spellingToPc(model.tonic);
      if (sensibleSopranoSinResolver(s0, s1, { leadingPc: model.leadingPc, tonicPc: tonic, nextPcs: Object.values(group[i + 1].notes).map(n => n.midi % 12),
        IIIaIV: identified[i]?.degree === 3 && identified[i + 1]?.degree === 4 })) {
        add('CADENCE_LEADING_TONE_SOPRANO', group[i + 1].position, 'La sensible del soprano debe subir a la tónica.', 'The soprano leading tone must rise to the tonic.',
          'Si el siguiente acorde contiene la tónica, sube un semitono (excepto III–IV).', 'If the next chord contains the tonic, rise one semitone (except III–IV).');
      }
    }
  }
  if (keys.size) add('CADENCE_KEYS', 0, `Tonalidades usadas: ${[...keys.keys()].map(m => keyName(m, 'es')).join(', ')}.`, `Keys used: ${[...keys.keys()].map(m => keyName(m, 'en')).join(', ')}.`, '', '', 'info');
  for (const [model, uses] of keys) if (uses.length > 1) add('CADENCE_REPEATED_KEY', uses[1].position,
    `Tonalidad repetida: ${keyName(model, 'es')}.`, `Repeated key: ${keyName(model, 'en')}.`,
    `Cadencias ${uses.map(u => u.number).join(', ')}. Escribe cada cadencia en una tonalidad distinta.`,
    `Cadences ${uses.map(u => u.number).join(', ')}. Write each cadence in a different key.`);
  const missing = TYPES.filter(t => !seen.has(t));
  const unknown = explainers;
  if (missing.length && missing.length <= unknown.length) {
    // Una consecuencia, no otro error: la cadencia que falta es probablemente la que no se reconoce.
    unknown[0].detailEs += ` Falta la cadencia ${missing.map(t => NAMES[t][0]).join(', ')}: revisa si esta debía serlo.`;
    unknown[0].detailEn += ` The ${missing.map(t => NAMES[t][1]).join(', ')} cadence is missing: check whether this one was meant to be it.`;
  } else if (missing.length) add('CADENCE_MISSING', 0, `Faltan cadencias: ${missing.map(t => NAMES[t][0]).join(', ')}.`, `Missing cadences: ${missing.map(t => NAMES[t][1]).join(', ')}.`, 'Escribe una de cada tipo en cualquier orden.', 'Write one of each type in any order.');
  return out.sort((a, b) => a.position - b.position);
}
