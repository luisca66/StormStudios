/**
 * modes-validator.ts
 * Valida el ejercicio de Modos de la Lección 2.
 *
 * El alumno elige UNA tónica (cualquier nota) y presenta los 7 modos
 * PARALELOS desde esa misma nota, en orden:
 *   jónico · dórico · frigio · lidio · mixolidio · eólico · locrio
 * Cada modo: 8 notas ascendentes (I→I'). Total 7 × 8 = 56 notas (1 canal Soprano).
 *
 * Toda la teoría (alturas y grafía de cada modo) la provee `music-theory-core.ts`
 * vía `buildScale(tónica, 'DORIAN')`, etc. Este validador solo define el ejercicio
 * (qué modos, en qué orden, todos desde la misma tónica) y compara.
 */

import type { ParsedNote, VoiceData } from './midi-parser';
import { distancia, leerUnaVoz, nombreNota, notaConOctava, registro, type AvisoArchivo } from './una-voz';
import { buildScale, MODES, SCALE_FORMULAS, type ScaleNote } from './music-theory-core';
import {
  parseSpelling,
  sameSpelling,
  spellingName,
  type Spelling,
  type Letter,
} from './spelling';

// ── Tipos ────────────────────────────────────────────────────────────────────

export interface ModeError {
  rule: ModeRuleId;
  severity: 'error' | 'warning';
  position: number;       // 1-7 (modo) · 0 = error global
  degree?: string;        // 'I' 'II' … "I'"
  titleEs: string;
  titleEn: string;
  detailEs: string;
  detailEn: string;
}

export type ModeRuleId =
  | 'MODE_COUNT'
  | 'MODE_WRONG_TONIC'
  | 'MODE_ORDER'
  | 'MODE_NOTE_COUNT'
  | 'MODE_WRONG_NOTE'
  | 'MODE_ENHARMONIC'
  | 'MODE_DIRECTION'
  | 'MODE_TONIC_CLOSURE'
  | 'MODE_BUILD_ERROR'
  | 'MODE_SEVERAL_VOICES'
  | 'MODE_SIMULTANEOUS_NOTES'
  | 'MODE_MISSING_SPELLING';

// ── Datos del ejercicio: los 7 modos en orden ─────────────────────────────────

const MODE_SEQUENCE = [
  'IONIAN', 'DORIAN', 'PHRYGIAN', 'LYDIAN', 'MIXOLYDIAN', 'AEOLIAN', 'LOCRIAN',
] as const;

const NOTES_PER_MODE = 8;
const TOTAL_NOTES = MODE_SEQUENCE.length * NOTES_PER_MODE; // 56
const pcOf = (midi: number) => ((midi % 12) + 12) % 12;

const DEGREES = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', "I'"] as const;

// ── Helpers que consultan el core ─────────────────────────────────────────────

function modeNameEs(key: string): string { return MODES[key]?.nameEs ?? key; }
function modeNameEn(key: string): string { return MODES[key]?.name ?? key; }

/** Convierte un ScaleNote del core a la grafía {letter, alter} del comparador. */
function coreNoteToSpelling(n: ScaleNote): Spelling {
  const letter = n.letter.toLowerCase() as Letter;
  const alter =
    n.alteration === '##' ? 2 :
    n.alteration === '#'  ? 1 :
    n.alteration === 'b'  ? -1 :
    n.alteration === 'bb' ? -2 : 0;
  return { letter, alter };
}

/** Grafía {letter, alter} → nombre de raíz para buildScale (ej. 'Eb', 'F#'). */
function spellingToRootName(sp: Spelling): string {
  const acc =
    sp.alter === 2 ? '##' :
    sp.alter === 1 ? '#' :
    sp.alter === -1 ? 'b' :
    sp.alter === -2 ? 'bb' : '';
  return sp.letter.toUpperCase() + acc;
}

const CHROMATIC_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** Identifica qué modo (de los 7) corresponde a la forma interválica de un grupo. */
function identifyMode(groupMidi: number[]): string | null {
  if (groupMidi.length !== NOTES_PER_MODE) return null;
  const steps = groupMidi.slice(1).map((m, i) => m - groupMidi[i]);
  for (const key of MODE_SEQUENCE) {
    if (JSON.stringify(SCALE_FORMULAS[key]) === JSON.stringify(steps)) return key;
  }
  return null;
}

// ── Main validator ────────────────────────────────────────────────────────────

export function validateLesson2Modes(voiceData: VoiceData): ModeError[] {
  const errors: ModeError[] = [];

  // Lectura de una sola voz: otras voces, notas simultáneas y grafías (D3).
  const lectura = leerUnaVoz(voiceData);
  const ARCHIVO: Record<AvisoArchivo['kind'], ModeRuleId> = {
    'varias-voces': 'MODE_SEVERAL_VOICES', 'simultaneas': 'MODE_SIMULTANEOUS_NOTES', 'sin-grafias': 'MODE_MISSING_SPELLING',
  };
  for (const a of lectura.avisos) {
    errors.push({ rule: ARCHIVO[a.kind], severity: 'error', position: 0, titleEs: a.es, titleEn: a.en, detailEs: a.detailEs, detailEn: a.detailEn });
  }
  if (lectura.detener) return errors;
  const soprano = lectura.notas;

  if (soprano.length === 0) {
    errors.push({
      rule: 'MODE_COUNT',
      severity: 'error',
      position: 0,
      titleEs: 'No se encontraron notas en el canal Soprano',
      titleEn: 'No notes found in the Soprano channel',
      detailEs: 'Exporta el ejercicio desde el secuenciador Storm Studios: los 7 modos en un solo canal.',
      detailEn: 'Export the exercise from the Storm Studios sequencer: the 7 modes in a single channel.',
    });
    return errors;
  }

  // ── Tónica (H8) ─────────────────────────────────────────────────────────
  // Los 7 modos parten de la misma tónica y cierran en ella: es la nota que más
  // se repite (14 veces; cualquier otro grado, 7 como mucho). Así una primera
  // nota que falta o está equivocada no cambia la tónica de los demás modos.
  // En empate, manda la primera nota.
  const pcCount = new Map<number, number>();
  for (const n of soprano) pcCount.set(pcOf(n.midi), (pcCount.get(pcOf(n.midi)) ?? 0) + 1);
  const firstPc = pcOf(soprano[0].midi);
  let tonicPc = firstPc;
  for (const [pc, c] of pcCount) if (c > (pcCount.get(tonicPc) ?? 0)) tonicPc = pc;
  const tonicNotes = soprano.filter(n => pcOf(n.midi) === tonicPc && parseSpelling(n.spelling));
  const spCount = new Map<string, number>();
  for (const n of tonicNotes) spCount.set(n.spelling!, (spCount.get(n.spelling!) ?? 0) + 1);
  let tonicRaw: string | undefined;
  for (const n of tonicNotes) if (tonicRaw === undefined || spCount.get(n.spelling!)! > spCount.get(tonicRaw)!) tonicRaw = n.spelling;
  const tonicSpelling = parseSpelling(tonicRaw);
  const tonicName = tonicSpelling ? spellingToRootName(tonicSpelling) : CHROMATIC_SHARP[tonicPc];
  const tonicLabel = tonicSpelling ? spellingName(tonicSpelling, 'es') : CHROMATIC_SHARP[tonicPc];
  const tonicLabelEn = tonicSpelling ? spellingName(tonicSpelling, 'en') : CHROMATIC_SHARP[tonicPc];

  // ── Agrupar los modos (H8) ────────────────────────────────────────────────
  // Cada modo sube de la tónica a su octava y el siguiente vuelve a empezar
  // abajo. Si hay 56 notas y cada grupo de 8 empieza en la tónica, se usan esos
  // grupos; si no, un modo nuevo empieza donde la línea baja a la tónica (o
  // cae una 5a o más). Así una nota de más o de menos no desplaza los demás modos.
  const fixed = soprano.length === TOTAL_NOTES
    && soprano.every((n, k) => k % NOTES_PER_MODE !== 0 || pcOf(n.midi) === tonicPc);
  const groups: ParsedNote[][] = [];
  if (fixed) {
    for (let k = 0; k < TOTAL_NOTES; k += NOTES_PER_MODE) groups.push(soprano.slice(k, k + NOTES_PER_MODE));
  } else {
    soprano.forEach((n, k) => {
      const prev = soprano[k - 1];
      const starts = k === 0 || (n.midi <= prev.midi && (pcOf(n.midi) === tonicPc || prev.midi - n.midi >= 7));
      if (starts) groups.push([n]); else groups[groups.length - 1].push(n);
    });
    // Una tónica repetida en la frontera (el I inicial o el I' de cierre dos
    // veces) no es un modo nuevo: es una nota de más del modo vecino.
    for (let g = 0; g < groups.length && groups.length > 1; g++) {
      if (groups[g].length !== 1) continue;
      const [n] = groups[g];
      const prev = groups[g - 1], next = groups[g + 1];
      if (prev && prev[prev.length - 1].midi === n.midi) prev.push(n);
      else if (next && next[0].midi === n.midi) next.unshift(n);
      else continue;
      groups.splice(g, 1);
      g--;
    }
  }

  // Con 7 grupos, el grupo i es el modo i. Si hay otra cantidad, cada grupo se
  // compara con el modo que forma (si se reconoce) o con el siguiente esperado.
  const assigned: (typeof MODE_SEQUENCE[number])[] = [];
  if (groups.length === MODE_SEQUENCE.length) {
    assigned.push(...MODE_SEQUENCE);
  } else {
    let next = 0;
    for (const g of groups) {
      if (next >= MODE_SEQUENCE.length) break;
      const id = identifyMode(g.map(n => n.midi));
      const idx = id ? MODE_SEQUENCE.indexOf(id as typeof MODE_SEQUENCE[number]) : -1;
      const use = idx >= next ? idx : next;
      assigned.push(MODE_SEQUENCE[use]);
      next = use + 1;
    }
    const missing = MODE_SEQUENCE.filter(m => !assigned.includes(m));
    const extra = groups.length - assigned.length;
    const listEs = missing.map(modeNameEs).join(', ');
    const listEn = missing.map(modeNameEn).join(', ');
    errors.push({
      rule: 'MODE_COUNT',
      severity: 'error',
      position: 0,
      titleEs: `Encontré ${groups.length} modo${groups.length === 1 ? '' : 's'}; la tarea pide 7`,
      titleEn: `Found ${groups.length} mode${groups.length === 1 ? '' : 's'}; the assignment asks for 7`,
      detailEs: (missing.length ? `Falta${missing.length > 1 ? 'n' : ''}: ${listEs}. ` : '')
        + (extra > 0 ? `Hay ${extra} grupo${extra > 1 ? 's' : ''} de más. ` : '')
        + 'Son 7 modos desde la misma tónica, en orden: jónico · dórico · frigio · lidio · mixolidio · eólico · locrio.',
      detailEn: (missing.length ? `Missing: ${listEn}. ` : '')
        + (extra > 0 ? `${extra} extra group${extra > 1 ? 's' : ''}. ` : '')
        + 'There are 7 modes from the same tonic, in order: Ionian · Dorian · Phrygian · Lydian · Mixolydian · Aeolian · Locrian.',
    });
  }

  for (let g = 0; g < assigned.length; g++) {
    const modeKey = assigned[g];
    const i = MODE_SEQUENCE.indexOf(modeKey);
    const slice = groups[g];
    const groupMidi = slice.map(n => n.midi);
    const groupSpellings = slice.map(n => n.spelling);
    const nameEs = modeNameEs(modeKey);
    const nameEn = modeNameEn(modeKey);

    // Teoría esperada del core (modo i desde la tónica elegida)
    let expected: ScaleNote[];
    try {
      expected = buildScale(tonicName, modeKey).notes;
    } catch {
      errors.push({
        rule: 'MODE_BUILD_ERROR',
        severity: 'error',
        position: i + 1,
        titleEs: `No se pudo construir ${nameEs} desde ${tonicLabel}`,
        titleEn: `Could not build ${nameEn} from ${tonicLabelEn}`,
        detailEs: `La tónica elegida (${tonicLabel}) genera alteraciones imposibles para este modo. Elige otra tónica.`,
        detailEn: `The chosen tonic (${tonicLabelEn}) produces impossible accidentals for this mode. Pick another tonic.`,
      });
      continue;
    }

    const offsets = [0];
    for (const step of SCALE_FORMULAS[modeKey]) offsets.push(offsets[offsets.length - 1] + step);

    // Cantidad de notas del modo: localizar la nota que falta o sobra.
    if (slice.length !== NOTES_PER_MODE) {
      const exp = expected.map(n => n.pitch), got = groupMidi.map(pcOf);
      const without = (arr: number[], k: number) => arr.filter((_, j) => j !== k);
      const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, j) => v === b[j]);
      let detailEs = `El ${nameEs} tiene ${slice.length} nota${slice.length === 1 ? '' : 's'}; cada modo va de la tónica a su octava: I II III IV V VI VII I'.`;
      let detailEn = `The ${nameEn} mode has ${slice.length} note${slice.length === 1 ? '' : 's'}; each mode runs from the tonic to its octave: I II III IV V VI VII I'.`;
      const lost = got.length === 7 ? exp.findIndex((_, k) => same(without(exp, k), got)) : -1;
      const added = got.length === 9 ? got.findIndex((_, k) => same(without(got, k), exp)) : -1;
      // Antes de decir que el resto está bien, se revisan también la grafía y
      // la octava de cada grado (no basta con que suenen bien).
      const resto = (notes: ParsedNote[], degs: number[]) => {
        const es: string[] = [], en: string[] = [];
        const { fuera } = registro(notes.map(n => n.midi), degs.map(d => offsets[d]), notes.map(() => true));
        notes.forEach((n, j) => {
          const got = parseSpelling(n.spelling), exp = coreNoteToSpelling(expected[degs[j]]);
          if (got && !sameSpelling(got, exp)) {
            es.push(`grado ${DEGREES[degs[j]]}: escribiste ${spellingName(got, 'es')}; corresponde ${spellingName(exp, 'es')}`);
            en.push(`degree ${DEGREES[degs[j]]}: you wrote ${spellingName(got, 'en')}; it should be ${spellingName(exp, 'en')}`);
          } else if (fuera.includes(j)) {
            es.push(`el grado ${DEGREES[degs[j]]} está en otra octava`);
            en.push(`degree ${DEGREES[degs[j]]} is in the wrong octave`);
          }
        });
        return es.length
          ? { es: ` Revisa también: ${es.join('; ')}.`, en: ` Also check: ${en.join('; ')}.` }
          : null;
      };
      if (lost >= 0) {
        const r = resto(slice, DEGREES.map((_, k) => k).filter(k => k !== lost));
        detailEs = `Falta el grado ${DEGREES[lost]} (${spellingName(coreNoteToSpelling(expected[lost]), 'es')}).` + (r ? r.es : ` Los demás grados del ${nameEs} están bien.`);
        detailEn = `Degree ${DEGREES[lost]} (${spellingName(coreNoteToSpelling(expected[lost]), 'en')}) is missing.` + (r ? r.en : ` The other degrees of the ${nameEn} mode are correct.`);
      } else if (added >= 0) {
        const extraNote = slice[added];
        const r = resto(slice.filter((_, k) => k !== added), DEGREES.map((_, k) => k));
        detailEs = `Sobra ${notaConOctava(extraNote.spelling, extraNote.midi, 'es')}, la nota ${added + 1} del ${nameEs}.` + (r ? r.es : ' Sin ella el modo está bien.');
        detailEn = `${notaConOctava(extraNote.spelling, extraNote.midi, 'en')}, note ${added + 1} of the ${nameEn} mode, is extra.` + (r ? r.en : ' Without it the mode is correct.');
      }
      errors.push({
        rule: 'MODE_NOTE_COUNT', severity: 'error', position: i + 1,
        titleEs: `${nameEs}: ${slice.length} nota${slice.length === 1 ? '' : 's'} (se esperan 8)`,
        titleEn: `${nameEn}: ${slice.length} note${slice.length === 1 ? '' : 's'} (expected 8)`,
        detailEs, detailEn,
      });
      continue;
    }

    // Rule 2: Primer grado = tónica (todos los modos parten de la misma nota)
    if (pcOf(groupMidi[0]) !== tonicPc) {
      const wroteEs = notaConOctava(slice[0].spelling, slice[0].midi, 'es');
      const wroteEn = notaConOctava(slice[0].spelling, slice[0].midi, 'en');
      errors.push({
        rule: 'MODE_WRONG_TONIC',
        severity: 'error',
        position: i + 1,
        titleEs: `${nameEs}: no empieza en la tónica`,
        titleEn: `${nameEn}: doesn't start on the tonic`,
        detailEs: `Todos los modos parten de la misma tónica (${tonicLabel}). El ${nameEs} empieza en ${wroteEs}.`,
        detailEn: `All modes start from the same tonic (${tonicLabelEn}). The ${nameEn} mode starts on ${wroteEn}.`,
      });
      continue; // sin la tónica correcta no tiene sentido validar grado por grado
    }

    // Rule 3: Orden — ¿el grupo es en realidad OTRO modo? (notas bien, lugar mal)
    const actualMode = identifyMode(groupMidi);
    if (actualMode && actualMode !== modeKey) {
      errors.push({
        rule: 'MODE_ORDER',
        severity: 'error',
        position: i + 1,
        titleEs: `Posición ${i + 1}: se esperaba ${nameEs}`,
        titleEn: `Position ${i + 1}: expected ${nameEn}`,
        detailEs: `En la posición ${i + 1} va el modo ${nameEs}, pero tocaste el ${modeNameEs(actualMode)}. `
                + `El orden es: jónico · dórico · frigio · lidio · mixolidio · eólico · locrio.`,
        detailEn: `Position ${i + 1} should be ${nameEn}, but you played ${modeNameEn(actualMode)}. `
                + `The order is: Ionian · Dorian · Phrygian · Lydian · Mixolydian · Aeolian · Locrian.`,
      });
      continue; // ya identificamos el problema; no llenamos de errores de nota
    }

    // Rules 4 & 4b: alturas y grafía por grado
    for (let deg = 0; deg < NOTES_PER_MODE; deg++) {
      const gotPc = ((groupMidi[deg] % 12) + 12) % 12;
      const expNote = expected[deg];

      if (gotPc !== expNote.pitch) {
        const gotEs = nombreNota(groupSpellings[deg], groupMidi[deg], 'es');
        const gotEn = nombreNota(groupSpellings[deg], groupMidi[deg], 'en');
        errors.push({
          rule: 'MODE_WRONG_NOTE',
          severity: 'error',
          position: i + 1,
          degree: DEGREES[deg],
          titleEs: `${nameEs}: nota incorrecta en grado ${DEGREES[deg]}`,
          titleEn: `${nameEn}: wrong note on degree ${DEGREES[deg]}`,
          detailEs: `Grado ${DEGREES[deg]}: se esperaba ${spellingName(coreNoteToSpelling(expNote), 'es')} y escribiste ${gotEs}. `
                  + `Revisa el ${nameEs} de ${tonicLabel}.`,
          detailEn: `Degree ${DEGREES[deg]}: expected ${spellingName(coreNoteToSpelling(expNote), 'en')}, got ${gotEn}. `
                  + `Check the ${nameEn} mode of ${tonicLabelEn}.`,
        });
        continue;
      }

      const got = parseSpelling(groupSpellings[deg]);
      if (got) {
        const exp = coreNoteToSpelling(expNote);
        if (!sameSpelling(got, exp)) {
          errors.push({
            rule: 'MODE_ENHARMONIC',
            severity: 'error',
            position: i + 1,
            degree: DEGREES[deg],
            titleEs: `${nameEs}: grafía incorrecta en grado ${DEGREES[deg]}`,
            titleEn: `${nameEn}: wrong spelling on degree ${DEGREES[deg]}`,
            detailEs: `Grado ${DEGREES[deg]}: escribiste ${spellingName(got, 'es')} pero en el ${nameEs} de ${tonicLabel} corresponde ${spellingName(exp, 'es')}. `
                    + `Suenan igual (enarmónicas) pero la grafía correcta es ${spellingName(exp, 'es')}.`,
            detailEn: `Degree ${DEGREES[deg]}: you wrote ${spellingName(got, 'en')} but the ${nameEn} mode of ${tonicLabelEn} requires ${spellingName(exp, 'en')}. `
                    + `They sound the same (enharmonic) but the correct spelling is ${spellingName(exp, 'en')}.`,
          });
        }
      }
    }

    // Rules 5–6: registro de cada grado (el I final, como cierre).
    const pcOk = groupMidi.map((m, k) => pcOf(m) === expected[k].pitch);
    const { base, fuera } = registro(groupMidi, offsets, pcOk);
    const sp = (k: number) => coreNoteToSpelling(expected[k]);
    for (const k of fuera) {
      const expMidi = base! + offsets[k];
      const wrote = (l: 'es' | 'en') => notaConOctava(groupSpellings[k], groupMidi[k], l);
      const should = (l: 'es' | 'en') => notaConOctava(sp(k), expMidi, l);
      const from = (l: 'es' | 'en') => notaConOctava(sp(0), base!, l);
      const to = (l: 'es' | 'en') => notaConOctava(sp(7), base! + 12, l);
      if (k === NOTES_PER_MODE - 1) {
        errors.push({
          rule: 'MODE_TONIC_CLOSURE', severity: 'error', position: i + 1, degree: DEGREES[k],
          titleEs: `${nameEs}: no cierra una octava arriba`,
          titleEn: `${nameEn}: does not close one octave higher`,
          detailEs: `Termina en ${wrote('es')}. El ${nameEs} debe cerrar en ${should('es')}, una octava arriba de la tónica (${from('es')}).`,
          detailEn: `It ends on ${wrote('en')}. The ${nameEn} mode must close on ${should('en')}, one octave above the tonic (${from('en')}).`,
        });
      } else {
        errors.push({
          rule: 'MODE_DIRECTION', severity: 'error', position: i + 1, degree: DEGREES[k],
          titleEs: `${nameEs}: el grado ${DEGREES[k]} está en otra octava`,
          titleEn: `${nameEn}: degree ${DEGREES[k]} is in the wrong octave`,
          detailEs: `Escribiste ${wrote('es')}, ${distancia(groupMidi[k] - expMidi, 'es')} de lo que corresponde. El modo sube por grados conjuntos de ${from('es')} a ${to('es')}: el grado ${DEGREES[k]} es ${should('es')}.`,
          detailEn: `You wrote ${wrote('en')}, ${distancia(groupMidi[k] - expMidi, 'en')}. The mode rises stepwise from ${from('en')} to ${to('en')}: degree ${DEGREES[k]} is ${should('en')}.`,
        });
      }
    }
  }

  return errors;
}
