/**
 * minor-scale-validator.ts
 * Valida las 15 tonalidades menores de la Lección 3.
 * Cada tonalidad: natural (8) + armónica (8) + melódica↑ (8) + melódica↓ (7) = 31 notas.
 * Usa key_signature de la relativa mayor para identificar la tonalidad.
 */

import type { ParsedNote, VoiceData } from './midi-parser';
import { distancia, leerUnaVoz, nombreNota, notaConOctava, registro, type AvisoArchivo } from './una-voz';
import {
  parseSpelling,
  sameSpelling,
  spellingName,
  spellingToPc,
  type Letter,
  type Spelling,
} from './spelling';
import { buildScale } from './music-theory-core';

// ── Tipos ────────────────────────────────────────────────────────────────────

export interface MinorScaleError {
  rule: MinorScaleRuleId;
  severity: 'error' | 'warning';
  position: number;       // 1–15
  scaleType?: string;     // 'natural' | 'armónica' | 'melódica↑' | 'melódica↓'
  degree?: string;
  titleEs: string;
  titleEn: string;
  detailEs: string;
  detailEn: string;
}

export type MinorScaleRuleId =
  | 'MINOR_COUNT'
  | 'MINOR_ORDER'
  | 'MINOR_NOTE_COUNT'
  | 'MINOR_WRONG_NOTE'
  | 'MINOR_ENHARMONIC'
  | 'MINOR_DIRECTION'
  | 'MINOR_MISSING_KEYSIG'
  | 'MINOR_SEVERAL_VOICES'
  | 'MINOR_SIMULTANEOUS_NOTES'
  | 'MINOR_MISSING_SPELLING';

// ── Datos de las 15 tonalidades menores ──────────────────────────────────────

const MINOR_KEY_ORDER = [
  'Am','Em','Bm','F#m','C#m','G#m','D#m','A#m',
  'Dm','Gm','Cm','Fm','Bbm','Ebm','Abm',
] as const;

export type MinorKeyRoot = typeof MINOR_KEY_ORDER[number];

interface MinorKeyData {
  tonic: number;    // pitch class 0–11
  rel: string;      // relative major key (matches MIDI key_signature)
  es: string;
  en: string;
}

const MINOR_DATA: Record<MinorKeyRoot, MinorKeyData> = {
  'Am':  { tonic:9,  rel:'C',  es:'La menor', en:'A minor'  },
  'Em':  { tonic:4,  rel:'G',  es:'Mi menor', en:'E minor'  },
  'Bm':  { tonic:11, rel:'D',  es:'Si menor', en:'B minor'  },
  'F#m': { tonic:6,  rel:'A',  es:'Fa sostenido menor', en:'F sharp minor' },
  'C#m': { tonic:1,  rel:'E',  es:'Do sostenido menor', en:'C sharp minor' },
  'G#m': { tonic:8,  rel:'B',  es:'Sol sostenido menor', en:'G sharp minor' },
  'D#m': { tonic:3,  rel:'F#', es:'Re sostenido menor', en:'D sharp minor' },
  'A#m': { tonic:10, rel:'C#', es:'La sostenido menor', en:'A sharp minor' },
  'Dm':  { tonic:2,  rel:'F',  es:'Re menor', en:'D minor'  },
  'Gm':  { tonic:7,  rel:'Bb', es:'Sol menor', en:'G minor'  },
  'Cm':  { tonic:0,  rel:'Eb', es:'Do menor', en:'C minor'  },
  'Fm':  { tonic:5,  rel:'Ab', es:'Fa menor', en:'F minor'  },
  'Bbm': { tonic:10, rel:'Db', es:'Si bemol menor', en:'B flat minor' },
  'Ebm': { tonic:3,  rel:'Gb', es:'Mi bemol menor', en:'E flat minor' },
  'Abm': { tonic:8,  rel:'Cb', es:'La bemol menor', en:'A flat minor' },
};

// Relative major → minor key (used to identify segments from key_signature)
const REL_TO_MINOR: Record<string, MinorKeyRoot> = Object.fromEntries(
  MINOR_KEY_ORDER.map(k => [MINOR_DATA[k].rel, k])
) as Record<string, MinorKeyRoot>;

// ── Scale pitch-class sequences ───────────────────────────────────────────────

type ScaleType = 'natural' | 'harmonic' | 'melodic_asc' | 'melodic_desc';

const CORE_TYPE = { natural: 'NATURAL_MINOR', harmonic: 'HARMONIC_MINOR', melodic_asc: 'MELODIC_MINOR' } as const;
const ALTER: Record<string, number> = { '': 0, '#': 1, '##': 2, 'b': -1, 'bb': -2 };

/**
 * Grafías y distancias a la tónica de cada forma, tomadas del motor común de
 * teoría (`buildScale`, H9). Ascendentes: I…I′ (8 notas). Melódica descendente:
 * VII…I (7 notas), la natural bajando desde la octava sin repetir la tónica.
 */
export function minorScale(key: MinorKeyRoot, type: ScaleType): { spellings: Spelling[]; offsets: number[] } {
  const scale = buildScale(key.slice(0, -1), CORE_TYPE[type === 'melodic_desc' ? 'natural' : type]);
  const notes = scale.notes.map(n => ({
    spelling: { letter: n.letter.toLowerCase() as Letter, alter: ALTER[n.alteration] },
    offset: n.semitoneFromRoot,
  }));
  const ordered = type === 'melodic_desc' ? notes.reverse().slice(1) : notes;
  return { spellings: ordered.map(n => n.spelling), offsets: ordered.map(n => n.offset) };
}

const DEGREES_ASC  = ['I','II','III','IV','V','VI','VII',"I'"] as const;
const DEGREES_DESC = ['VII','VI','V','IV','III','II','I'] as const;

// ── Sub-segment definitions ───────────────────────────────────────────────────
// Each minor key = 4 sub-segments totaling 31 notes

interface SubSegment {
  type: ScaleType;
  labelEs: string;
  labelEn: string;
  noteCount: number;
  degrees: readonly string[];
  ascending: boolean;
  offset: number;   // start index in the 31-note block
}

const SUB_SEGMENTS: SubSegment[] = [
  { type:'natural',      labelEs:'natural',   labelEn:'natural',   noteCount:8, degrees:DEGREES_ASC,  ascending:true,  offset:0  },
  { type:'harmonic',     labelEs:'armónica',  labelEn:'harmonic',  noteCount:8, degrees:DEGREES_ASC,  ascending:true,  offset:8  },
  { type:'melodic_asc',  labelEs:'melódica ascendente', labelEn:'ascending melodic',  noteCount:8, degrees:DEGREES_ASC,  ascending:true,  offset:16 },
  { type:'melodic_desc', labelEs:'melódica descendente', labelEn:'descending melodic',  noteCount:7, degrees:DEGREES_DESC, ascending:false, offset:24 },
];

/** «A♭ harmonic minor»: in English the form goes before «minor». */
const enScale = (nameEn: string, sub: { labelEn: string }) => nameEn.replace(/ minor$/, ` ${sub.labelEn} minor`);


// ── Parser ────────────────────────────────────────────────────────────────────

interface KeySegment {
  relKey: string;
  notes: number[];
  spellings: (string | undefined)[]; // grafía incrustada por nota (paralelo a notes)
}

function extractSegments(voiceData: VoiceData, sopranoNotes: ParsedNote[]): KeySegment[] {
  if (sopranoNotes.length === 0) return [];

  const segments: KeySegment[] = [];
  let currentKey = voiceData.keyChanges[0]?.key ?? 'C';
  let currentNotes: number[] = [];
  let currentSpellings: (string | undefined)[] = [];
  const keyChangeAtTick = new Map<number, string>();

  for (const keyChange of voiceData.keyChanges) {
    // Conserva la semántica de Array#find: el primer cambio en el tick gana.
    if (!keyChangeAtTick.has(keyChange.tick)) {
      keyChangeAtTick.set(keyChange.tick, keyChange.key);
    }
  }

  for (const note of sopranoNotes) {
    const keyAtNote = keyChangeAtTick.get(note.tick);
    if (keyAtNote && keyAtNote !== currentKey) {
      if (currentNotes.length > 0) {
        segments.push({ relKey: currentKey, notes: currentNotes, spellings: currentSpellings });
      }
      currentKey = keyAtNote;
      currentNotes = [];
      currentSpellings = [];
    }
    currentNotes.push(note.midi);
    currentSpellings.push(note.spelling);
  }

  if (currentNotes.length > 0) {
    segments.push({ relKey: currentKey, notes: currentNotes, spellings: currentSpellings });
  }

  return segments;
}

// ── Main validator ────────────────────────────────────────────────────────────

export function validateMinorScales(voiceData: VoiceData): MinorScaleError[] {
  const errors: MinorScaleError[] = [];

  if (voiceData.keyChanges.length === 0) {
    errors.push({
      rule: 'MINOR_MISSING_KEYSIG',
      severity: 'error',
      position: 0,
      titleEs: 'El archivo MIDI no contiene información de tonalidad',
      titleEn: 'MIDI file contains no key signature information',
      detailEs: 'Exporta el ejercicio desde el secuenciador Storm Studios.',
      detailEn: 'Export the exercise from the Storm Studios sequencer.',
    });
    return errors;
  }

  // Lectura de una sola voz: otras voces, notas simultáneas y grafías (D3).
  const lectura = leerUnaVoz(voiceData);
  const ARCHIVO: Record<AvisoArchivo['kind'], MinorScaleRuleId> = {
    'varias-voces': 'MINOR_SEVERAL_VOICES', 'simultaneas': 'MINOR_SIMULTANEOUS_NOTES', 'sin-grafias': 'MINOR_MISSING_SPELLING',
  };
  for (const a of lectura.avisos) {
    errors.push({ rule: ARCHIVO[a.kind], severity: 'error', position: 0, titleEs: a.es, titleEn: a.en, detailEs: a.detailEs, detailEn: a.detailEn });
  }
  if (lectura.detener) return errors;

  const segments = extractSegments(voiceData, lectura.notas);

  // ── Rule 1: Total count ───────────────────────────────────────────────────
  if (segments.length !== 15) {
    const diff = 15 - segments.length;
    errors.push({
      rule: 'MINOR_COUNT',
      severity: 'error',
      position: 0,
      titleEs: `Se encontraron ${segments.length} tonalidades, se esperan 15`,
      titleEn: `Found ${segments.length} keys, expected 15`,
      detailEs: diff > 0
        ? `Faltan ${diff} tonalidad${diff > 1 ? 'es' : ''}. El ejercicio requiere las 15 tonalidades menores.`
        : `Hay ${Math.abs(diff)} tonalidad${Math.abs(diff) > 1 ? 'es' : ''} de más.`,
      detailEn: diff > 0
        ? `Missing ${diff} key${diff > 1 ? 's' : ''}. The exercise requires all 15 minor keys.`
        : `${Math.abs(diff)} extra key${Math.abs(diff) > 1 ? 's' : ''}.`,
    });
  }

  // ── Rules 2–5: Per-key validation ────────────────────────────────────────
  for (let pos = 0; pos < segments.length; pos++) {
    const { relKey, notes, spellings } = segments[pos];
    const actualMinor   = REL_TO_MINOR[relKey];
    const expectedMinor = MINOR_KEY_ORDER[pos] as MinorKeyRoot | undefined;

    const data    = actualMinor ? MINOR_DATA[actualMinor] : null;
    const nameEs  = data?.es ?? relKey;
    const nameEn  = data?.en ?? relKey;

    // Rule 2: Order
    if (expectedMinor && actualMinor !== expectedMinor) {
      const expData = MINOR_DATA[expectedMinor];
      errors.push({
        rule: 'MINOR_ORDER',
        severity: 'error',
        position: pos + 1,
        titleEs: `Posición ${pos + 1}: se esperaba ${expData.es}`,
        titleEn: `Position ${pos + 1}: expected ${expData.en}`,
        detailEs: `En la posición ${pos + 1} está ${nameEs} pero debería ser ${expData.es}. `
                + `Orden correcto: Am·Em·Bm·F#m·C#m·G#m·D#m·A#m (quintas ascendentes), `
                + `luego Dm·Gm·Cm·Fm·Bbm·Ebm·Abm (quintas descendentes).`,
        detailEn: `Position ${pos + 1} has ${nameEn} but should be ${expData.en}. `
                + `Correct order: Am·Em·Bm·F#m·C#m·G#m·D#m·A#m (ascending fifths), `
                + `then Dm·Gm·Cm·Fm·Bbm·Ebm·Abm (descending fifths).`,
      });
    }

    // Rule 3: Note count (must be exactly 31)
    if (notes.length !== 31) {
      errors.push({
        rule: 'MINOR_NOTE_COUNT',
        severity: 'error',
        position: pos + 1,
        titleEs: `${nameEs}: ${notes.length} notas (se esperan 31)`,
        titleEn: `${nameEn}: ${notes.length} notes (expected 31)`,
        detailEs: `Cada tonalidad debe tener: natural (8) + armónica (8) + melódica↑ (8) + melódica↓ (7) = 31 notas. `
                + `${nameEs} tiene ${notes.length}.`,
        detailEn: `Each key must have: natural (8) + harmonic (8) + ascending melodic (8) + descending melodic (7) = 31 notes. `
                + `${nameEn} has ${notes.length}.`,
      });
      continue;
    }

    if (!data) continue;

    // Rules 4 & 5: Validate each sub-segment
    let ascBase: number | undefined;   // tónica de la melódica ascendente: la bajada parte de su octava
    for (const sub of SUB_SEGMENTS) {
      const subNotes     = notes.slice(sub.offset, sub.offset + sub.noteCount);
      const subSpellings = spellings.slice(sub.offset, sub.offset + sub.noteCount);
      const gotPCs       = subNotes.map(n => n % 12);

      // Notas esperadas, del motor común de teoría.
      const { spellings: expected, offsets } = minorScale(actualMinor!, sub.type);
      const expPCs = expected.map(spellingToPc);

      // Rule 4: Correct notes (pitch class) + Rule 4b: enharmonic spelling
      const pcOk = gotPCs.map((pc, deg) => pc === expPCs[deg]);
      for (let deg = 0; deg < sub.noteCount; deg++) {
        if (gotPCs[deg] !== expPCs[deg]) {
          const exp = expected[deg];
          const gotEs = nombreNota(subSpellings[deg], subNotes[deg], 'es');
          const gotEn = nombreNota(subSpellings[deg], subNotes[deg], 'en');
          errors.push({
            rule: 'MINOR_WRONG_NOTE',
            severity: 'error',
            position: pos + 1,
            scaleType: sub.labelEs,
            degree: sub.degrees[deg],
            titleEs: `${nameEs} ${sub.labelEs}: nota incorrecta en grado ${sub.degrees[deg]}`,
            titleEn: `${enScale(nameEn, sub)}: wrong note on degree ${sub.degrees[deg]}`,
            detailEs: `En el grado ${sub.degrees[deg]} escribiste ${gotEs}; en la ${sub.labelEs} de ${nameEs} va ${spellingName(exp, 'es')}.`,
            detailEn: `You wrote ${gotEn} on degree ${sub.degrees[deg]}; the ${enScale(nameEn, sub)} scale has ${spellingName(exp, 'en')} there.`,
          });
          continue; // altura ya incorrecta: no dupliquemos con un error de grafía
        }

        // Rule 4b: misma altura pero ¿grafía enarmónica correcta? (ej. Mi# vs Fa)
        const got = parseSpelling(subSpellings[deg]);
        if (got) {
          const exp = expected[deg];
          if (!sameSpelling(got, exp)) {
            errors.push({
              rule: 'MINOR_ENHARMONIC',
              severity: 'error',
              position: pos + 1,
              scaleType: sub.labelEs,
              degree: sub.degrees[deg],
              titleEs: `${nameEs} ${sub.labelEs}: grafía incorrecta en grado ${sub.degrees[deg]}`,
              titleEn: `${enScale(nameEn, sub)}: wrong spelling on degree ${sub.degrees[deg]}`,
              detailEs: `Grado ${sub.degrees[deg]}: escribiste ${spellingName(got, 'es')} pero corresponde ${spellingName(exp, 'es')}. `
                      + `Suenan igual (enarmónicas) pero la grafía correcta de la ${sub.labelEs} de ${nameEs} es ${spellingName(exp, 'es')}.`,
              detailEn: `Degree ${sub.degrees[deg]}: you wrote ${spellingName(got, 'en')} but it should be ${spellingName(exp, 'en')}. `
                      + `They sound the same (enharmonic) but the correct spelling in the ${enScale(nameEn, sub)} scale is ${spellingName(exp, 'en')}.`,
            });
          }
        }
      }

      // Rule 5: registro y dirección. Cada forma sube de tónica a tónica; la
      // bajada melódica parte de la octava de la melódica ascendente.
      const own = registro(subNotes, offsets, pcOk);
      const spAt = (k: number) => expected[k];
      const push = (degree: string, es: string, en: string, detailEs: string, detailEn: string) => errors.push({
        rule: 'MINOR_DIRECTION', severity: 'error', position: pos + 1, scaleType: sub.labelEs, degree,
        titleEs: `${nameEs} ${sub.labelEs}: ${es}`, titleEn: `${enScale(nameEn, sub)}: ${en}`, detailEs, detailEn,
      });
      // La bajada melódica se mide siempre desde la tónica de llegada de la subida
      // (no por mayoría): así una nota bien escrita nunca recibe una corrección.
      const anchored = sub.type === 'melodic_desc' && ascBase !== undefined;
      const base = anchored ? ascBase : own.base;
      const { fuera: all } = base === undefined ? { fuera: [] as number[] } : registro(subNotes, offsets, pcOk, base);
      let fuera = all;
      if (anchored && all.length) {
        const shiftAt = (k: number) => subNotes[k] - (base! + offsets[k]);
        const checked = pcOk.filter(Boolean).length;
        const top = (l: 'es' | 'en') => notaConOctava(minorScale(actualMinor!, 'melodic_asc').spellings[7], base! + 12, l);
        if (all.length === checked && all.every(k => shiftAt(k) === shiftAt(all[0]))) {
          // La bajada entera quedó en otra octava: un solo aviso, en la unión.
          const should = (l: 'es' | 'en') => notaConOctava(spAt(0), base! + offsets[0], l);
          const wrote = (l: 'es' | 'en') => notaConOctava(subSpellings[0], subNotes[0], l);
          push(sub.degrees[0], 'la bajada empieza en otra octava', 'the descent starts in the wrong octave',
            `Después de ${top('es')}, el final de la melódica ascendente, la bajada debe empezar un grado abajo, en ${should('es')}. Escribiste ${wrote('es')}, ${distancia(shiftAt(all[0]), 'es')}.`,
            `After ${top('en')}, the end of the ascending melodic scale, the descent must start one step lower, on ${should('en')}. You wrote ${wrote('en')}, ${distancia(shiftAt(all[0]), 'en')}.`);
          fuera = [];
        } else {
          // Tramos de notas seguidas desplazadas por igual: un aviso por tramo, desde la primera nota equivocada.
          const runs: number[][] = [];
          for (const k of all) {
            const last = runs.at(-1);
            if (last && last.at(-1) === k - 1 && shiftAt(k) === shiftAt(last[0])) last.push(k); else runs.push([k]);
          }
          fuera = runs.filter(r => r.length === 1).map(r => r[0]);
          for (const run of runs.filter(r => r.length > 1)) {
            const a = run[0], b = run.at(-1)!;
            const wrote = (k: number, l: 'es' | 'en') => notaConOctava(subSpellings[k], subNotes[k], l);
            const should = (k: number, l: 'es' | 'en') => notaConOctava(spAt(k), base! + offsets[k], l);
            push(sub.degrees[a],
              `de ${sub.degrees[a]} a ${sub.degrees[b]} la bajada está en otra octava`,
              `from ${sub.degrees[a]} to ${sub.degrees[b]} the descent is in the wrong octave`,
              `Desde ${wrote(a, 'es')} hasta ${wrote(b, 'es')} (${run.length} notas) escribiste ${distancia(shiftAt(a), 'es')} de lo que corresponde. La bajada parte de ${top('es')} y sigue por grados conjuntos: ${should(a, 'es')} … ${should(b, 'es')}.`,
              `From ${wrote(a, 'en')} to ${wrote(b, 'en')} (${run.length} notes) you wrote ${distancia(shiftAt(a), 'en')}. The descent starts from ${top('en')} and moves stepwise: ${should(a, 'en')} … ${should(b, 'en')}.`);
          }
        }
      }
      for (const k of fuera) {
        const expMidi = base! + offsets[k];
        const wrote = (l: 'es' | 'en') => notaConOctava(subSpellings[k], subNotes[k], l);
        const should = (l: 'es' | 'en') => notaConOctava(spAt(k), expMidi, l);
        const closing = sub.ascending && k === sub.noteCount - 1;
        push(sub.degrees[k],
          closing ? 'no cierra una octava arriba' : `el grado ${sub.degrees[k]} está en otra octava`,
          closing ? 'does not close one octave higher' : `degree ${sub.degrees[k]} is in the wrong octave`,
          closing
            ? `Termina en ${wrote('es')}. La escala debe cerrar en ${should('es')}, una octava arriba de la tónica inicial.`
            : `Escribiste ${wrote('es')}, ${distancia(subNotes[k] - expMidi, 'es')} de lo que corresponde: el grado ${sub.degrees[k]} es ${should('es')}. La escala ${sub.ascending ? 'sube' : 'baja'} por grados conjuntos.`,
          closing
            ? `It ends on ${wrote('en')}. The scale must close on ${should('en')}, one octave above the starting tonic.`
            : `You wrote ${wrote('en')}, ${distancia(subNotes[k] - expMidi, 'en')}: degree ${sub.degrees[k]} is ${should('en')}. The scale ${sub.ascending ? 'rises' : 'falls'} stepwise.`);
      }
      if (sub.type === 'melodic_asc') ascBase = own.base;
    }
  }

  return errors;
}
