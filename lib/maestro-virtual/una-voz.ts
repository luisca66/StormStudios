/**
 * Piezas comunes de las tareas de una voz (L1–L3): lectura de la voz, avisos de
 * archivo (otras voces, notas simultáneas, grafías ausentes según D3), nombres
 * de nota por idioma y comprobación del registro de cada grado.
 */
import type { ParsedNote, VoiceData } from './midi-parser';
import { parseSpelling, spellingName, spellingSymbol, type Spelling } from './spelling';

export type Locale = 'es' | 'en';
export type AvisoArchivo = { kind: 'varias-voces' | 'simultaneas' | 'sin-grafias'; es: string; en: string; detailEs: string; detailEn: string };

const CHROMATIC: Record<Locale, string[]> = {
  es: ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'],
  en: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
};
const VOICE_NAMES: Record<string, Record<Locale, string>> = {
  ALTO: { es: 'contralto', en: 'alto' }, TENOR: { es: 'tenor', en: 'tenor' }, BASS: { es: 'bajo', en: 'bass' },
};

const pcOf = (midi: number) => ((midi % 12) + 12) % 12;

/** Nombre de la nota escrita (grafía del alumno; si falta, nombre cromático aproximado). */
export function nombreNota(spelling: string | undefined, midi: number, locale: Locale): string {
  const s = parseSpelling(spelling);
  return s ? spellingName(s, locale) : CHROMATIC[locale][pcOf(midi)];
}

/** Nota con octava (Do4 = 60): «Mi♭5», «E♭5». */
export function notaConOctava(spelling: Spelling | string | undefined, midi: number, locale: Locale): string {
  const s = typeof spelling === 'object' ? spelling : parseSpelling(spelling);
  if (!s) return CHROMATIC[locale][pcOf(midi)] + (Math.floor(midi / 12) - 1);
  return spellingSymbol(s, locale) + (Math.floor((midi - s.alter) / 12) - 1);
}

/** Voz de soprano ordenada y los avisos de archivo de una tarea de una sola voz. */
export function leerUnaVoz(data: VoiceData): { notas: ParsedNote[]; avisos: AvisoArchivo[]; detener: boolean } {
  const notas = [...(data.voices.SOPRANO ?? [])].sort((a, b) => a.tick - b.tick || a.midi - b.midi);
  const avisos: AvisoArchivo[] = [];

  const otras = (['ALTO', 'TENOR', 'BASS'] as const).filter(v => (data.voices[v]?.length ?? 0) > 0);
  if (otras.length) {
    const list = (l: Locale) => otras.map(v => `${VOICE_NAMES[v][l]} (${data.voices[v]!.length})`).join(', ');
    avisos.push({
      kind: 'varias-voces',
      es: 'Hay notas fuera de la voz de soprano.', en: 'There are notes outside the soprano voice.',
      detailEs: `Encontré notas en ${list('es')}. Esta tarea se escribe únicamente en el pentagrama de soprano, una nota a la vez: borra las notas de las otras voces.`,
      detailEn: `Found notes in the ${list('en')}. This assignment is written only on the soprano staff, one note at a time: delete the notes in the other voices.`,
    });
  }

  for (let i = 1; i < notas.length; i++) {
    if (notas[i].tick !== notas[i - 1].tick) continue;
    const a = notas[i - 1], b = notas[i];
    avisos.push({
      kind: 'simultaneas',
      es: `Nota ${i}: hay dos notas al mismo tiempo.`, en: `Note ${i}: two notes sound at the same time.`,
      detailEs: `${notaConOctava(a.spelling, a.midi, 'es')} y ${notaConOctava(b.spelling, b.midi, 'es')} empiezan juntas. Una escala se escribe una nota a la vez; borra la sobrante y vuelve a enviar la tarea.`,
      detailEn: `${notaConOctava(a.spelling, a.midi, 'en')} and ${notaConOctava(b.spelling, b.midi, 'en')} start together. A scale is written one note at a time; delete the extra note and submit again.`,
    });
    return { notas, avisos, detener: true };
  }

  if (notas.some(n => !parseSpelling(n.spelling))) {
    avisos.push({
      kind: 'sin-grafias',
      es: 'No puedo comprobar cómo escribiste las notas.', en: 'I cannot check how you spelled the notes.',
      detailEs: 'El archivo no trae la grafía de todas las notas (por ejemplo, si escribiste Fa♯ o Sol♭). Vuelve a exportar el MIDI desde Storm Sequencer.',
      detailEn: 'The file does not include the spelling of every note (for example, whether you wrote F♯ or G♭). Export the MIDI again from Storm Sequencer.',
    });
  }
  return { notas, avisos, detener: false };
}

/**
 * Registro de cada grado. `offsets` = semitonos de cada grado sobre la tónica
 * de abajo; `pcOk` marca los grados de altura correcta (los demás ya tienen su
 * error). La tónica de referencia es la que explica más grados, así que solo se
 * señalan las notas que quedaron en otra octava.
 */
export function registro(notas: number[], offsets: number[], pcOk: boolean[], baseFija?: number) {
  let base = baseFija;
  if (base === undefined) {
    const votes = new Map<number, number>();
    notas.forEach((m, i) => { if (pcOk[i]) votes.set(m - offsets[i], (votes.get(m - offsets[i]) ?? 0) + 1); });
    let best = -1;
    for (const [b, v] of votes) if (v > best) { best = v; base = b; }
  }
  if (base === undefined) return { base: undefined, fuera: [] as number[] };
  const fuera = notas.map((m, i) => (pcOk[i] && m - offsets[i] !== base ? i : -1)).filter(i => i >= 0);
  return { base, fuera };
}

/** «una octava más arriba», «dos octavas más abajo». */
export function distancia(semitonos: number, locale: Locale): string {
  const n = Math.round(Math.abs(semitonos) / 12);
  if (locale === 'en') return `${n === 1 ? 'one octave' : `${n} octaves`} too ${semitonos > 0 ? 'high' : 'low'}`;
  return `${n === 1 ? 'una octava' : n === 2 ? 'dos octavas' : `${n} octavas`} más ${semitonos > 0 ? 'arriba' : 'abajo'}`;
}

/**
 * Armadura vigente en cada momento: la última escrita en o antes del ataque
 * (en un mismo tick gana la primera escrita). Así una escala cuya primera nota
 * falta sigue separada por su armadura (L1, L3).
 */
export function armaduraEnCadaNota(keyChanges: readonly { tick: number; key: string }[]) {
  const changes = keyChanges.map((k, i) => ({ ...k, i }))
    .sort((a, b) => a.tick - b.tick || a.i - b.i)
    .filter((k, i, all) => i === 0 || all[i - 1].tick !== k.tick);
  return (tick: number) => changes.filter(k => k.tick <= tick).at(-1)?.key;
}
