/**
 * Explicaciones compartidas de los movimientos melódicos y armónicos (L8, L9):
 * nombran las voces, las notas y la regla concreta que se rompió, en vez de
 * enumerar todas las prohibiciones.
 */
import { spellingSymbol } from './spelling';
import { intervalName, type HarmonicIssue, type MelodicIssue, type Pitch } from './voice-leading';

type Locale = 'es' | 'en';
type VoiceNames = Record<string, { es: string; en: string }>;
export type Texto = { titleEs: string; titleEn: string; detailEs: string; detailEn: string };

export const notaPitch = (p: Pitch, l: Locale) => spellingSymbol(p.spelling, l) + (Math.floor((p.midi - p.spelling.alter) / 12) - 1);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const ARTICLE: Record<string, string> = { soprano: 'la soprano', contralto: 'la contralto', tenor: 'el tenor', bajo: 'el bajo' };
/** «la contralto», «el tenor». */
const conArticulo = (v: { es: string }) => ARTICLE[v.es] ?? v.es;
/** «una 4a justa», «un unísono». */
const unIv = (name: string) => (name.startsWith('unísono') ? `un ${name}` : `una ${name}`);
/** «a unison», «an augmented 4th», «a perfect octave». */
const aIv = (name: string) => (/^(augmented|unison)/.test(name) ? (name.startsWith('unison') ? `a ${name}` : `an ${name}`) : `a ${name}`);
const pair = (lo: Pitch, hi: Pitch, l: Locale) => `${notaPitch(lo, l)}–${notaPitch(hi, l)}`;
const moveEs = (a: Pitch, b: Pitch) => (b.midi > a.midi ? 'sube' : b.midi < a.midi ? 'baja' : 'repite');
const moveEn = (a: Pitch, b: Pitch) => (b.midi > a.midi ? 'rises' : b.midi < a.midi ? 'falls' : 'repeats');

/** Movimiento armónico entre dos voces de dos acordes seguidos. */
export function textoArmonico<V extends string>(issue: HarmonicIssue<V>, before: Partial<Record<V, Pitch>>, after: Partial<Record<V, Pitch>>, names: VoiceNames): Texto {
  const U = names[issue.upper], L = names[issue.lower];
  const u0 = before[issue.upper]!, u1 = after[issue.upper]!, l0 = before[issue.lower]!, l1 = after[issue.lower]!;
  const voicesEs = `${cap(U.es)} y ${L.es}`, voicesEn = `${cap(U.en)} and ${L.en}`;
  const path = (l: Locale) => `${pair(l0, u0, l)} → ${pair(l1, u1, l)}`;
  const ivs = (l: Locale) => `${intervalName(issue.before, l)} → ${intervalName(issue.after, l)}`;
  const compound = issue.before.number > 8 || issue.after.number > 8;
  switch (issue.rule) {
    case 'HARMONIC_PARALLEL_OCTAVES':
    case 'HARMONIC_CONTRARY_OCTAVES': {
      const parallel = issue.rule === 'HARMONIC_PARALLEL_OCTAVES';
      return {
        titleEs: `${voicesEs}: ${parallel ? 'octavas paralelas' : 'octavas por movimiento contrario'}.`,
        titleEn: `${voicesEn}: ${parallel ? 'parallel octaves' : 'octaves by contrary motion'}.`,
        detailEs: `${path('es')}. ${cap(U.es)} y ${L.es} pasan de ${unIv(intervalName(issue.before, 'es'))} a ${unIv(intervalName(issue.after, 'es'))}${parallel ? ': dos voces no pueden seguir en octavas (o unísonos)' : ' por movimiento contrario, y eso tampoco se permite'}. Cambia una de las dos notas de llegada.`,
        detailEn: `${path('en')}. The ${U.en} and ${L.en} move from ${aIv(intervalName(issue.before, 'en'))} to ${aIv(intervalName(issue.after, 'en'))}${parallel ? ': two voices may not stay in octaves (or unisons)' : ' in contrary motion, which is not allowed either'}. Change one of the two arrival notes.`,
      };
    }
    case 'HARMONIC_PARALLEL_FIFTHS':
    case 'HARMONIC_CONTRARY_FIFTHS': {
      const parallel = issue.rule === 'HARMONIC_PARALLEL_FIFTHS';
      return {
        titleEs: `${voicesEs}: ${parallel ? 'quintas paralelas' : 'quintas por movimiento contrario entre las voces extremas'}.`,
        titleEn: `${voicesEn}: ${parallel ? 'parallel fifths' : 'fifths by contrary motion in the outer voices'}.`,
        detailEs: `${path('es')} (${ivs('es')}${compound ? ', quintas compuestas' : ''}). ${parallel
          ? 'Las quintas paralelas se prohíben cuando las dos son justas, como aquí.'
          : 'Entre soprano y bajo no se permiten quintas por movimiento contrario; en las voces interiores sí.'}`,
        detailEn: `${path('en')} (${ivs('en')}${compound ? ', compound fifths' : ''}). ${parallel
          ? 'Parallel fifths are forbidden when both are perfect, as here.'
          : 'Fifths by contrary motion are not allowed between soprano and bass; they are allowed in the inner voices.'}`,
      };
    }
    case 'HARMONIC_SIMULTANEOUS_LEAPS':
      return {
        titleEs: `${voicesEs}: saltos simultáneos en la misma dirección.`,
        titleEn: `${voicesEn}: simultaneous leaps in the same direction.`,
        detailEs: `${cap(conArticulo(U))} ${moveEs(u0, u1)} ${unIv(intervalName(issue.before, 'es'))} (${notaPitch(u0, 'es')}–${notaPitch(u1, 'es')}) y ${conArticulo(L)} ${moveEs(l0, l1)} ${unIv(intervalName(issue.after, 'es'))} (${notaPitch(l0, 'es')}–${notaPitch(l1, 'es')}) al mismo tiempo. Dos voces solo pueden saltar juntas en la misma dirección si ambas hacen 4a justa.`,
        detailEn: `The ${U.en} ${moveEn(u0, u1)} a ${intervalName(issue.before, 'en')} (${notaPitch(u0, 'en')}–${notaPitch(u1, 'en')}) while the ${L.en} ${moveEn(l0, l1)} a ${intervalName(issue.after, 'en')} (${notaPitch(l0, 'en')}–${notaPitch(l1, 'en')}). When two voices leap in the same direction, both leaps must be perfect fourths.`,
      };
  }
}

/** Movimiento melódico de una voz: `line` es la línea revisada y `issue.index` el inicio del intervalo. */
export function textoMelodico(issue: MelodicIssue, line: Pitch[], voice: { es: string; en: string }, aislado = false): Texto {
  const a = line[issue.index], b = line[issue.index + 1];
  const iv = (l: Locale) => intervalName(issue.interval, l);
  const notes = (l: Locale) => `${notaPitch(a, l)}–${notaPitch(b, l)}`;
  const V = voice;
  switch (issue.rule) {
    case 'MELODIC_FORBIDDEN_INTERVAL':
      return {
        titleEs: `${cap(V.es)}: ${iv('es')} no permitida.`, titleEn: `${cap(V.en)}: ${iv('en')} not allowed.`,
        detailEs: `${cap(conArticulo(V))} ${moveEs(a, b)} ${unIv(iv('es'))} (${notes('es')}). Una voz solo puede hacer 2as, 3as, 4a justa, 5a justa, 6as u 8a justa.`,
        detailEn: `The ${V.en} ${moveEn(a, b)} a ${iv('en')} (${notes('en')}). A voice may only move by 2nds, 3rds, a perfect 4th or 5th, 6ths or a perfect octave.`,
      };
    case 'MELODIC_LEADING_TONE_OCTAVE':
      return {
        titleEs: `${cap(V.es)}: salto de octava con la sensible.`, titleEn: `${cap(V.en)}: octave leap on the leading tone.`,
        detailEs: `${cap(conArticulo(V))} salta una octava con la sensible (${notes('es')}). La sensible no salta octava.`,
        detailEn: `The ${V.en} leaps an octave on the leading tone (${notes('en')}). The leading tone does not leap an octave.`,
      };
    case 'MELODIC_DIMINISHED_UNRESOLVED':
      return {
        titleEs: `${cap(V.es)}: ${iv('es')} sin compensar.`, titleEn: `${cap(V.en)}: uncompensated ${iv('en')}.`,
        detailEs: aislado
          ? `${cap(conArticulo(V))} ${moveEs(a, b)} ${unIv(iv('es'))} (${notes('es')}). En un enlace suelto no hay nota siguiente que compense el intervalo disminuido con un cambio de dirección.`
          : `${cap(conArticulo(V))} ${moveEs(a, b)} ${unIv(iv('es'))} (${notes('es')}) y no cambia de dirección en la nota siguiente. Después de un intervalo disminuido la voz debe moverse en sentido contrario.`,
        detailEn: aislado
          ? `The ${V.en} ${moveEn(a, b)} a ${iv('en')} (${notes('en')}). An isolated connection has no following note to compensate the diminished interval by reversing direction.`
          : `The ${V.en} ${moveEn(a, b)} a ${iv('en')} (${notes('en')}) and does not change direction on the next note. After a diminished interval the voice must move the opposite way.`,
      };
    case 'MELODIC_SUCCESSIVE_LEAPS': {
      const prev = (l: Locale) => (issue.previous ? intervalName(issue.previous, l) : '');
      const p0 = line[issue.index - 1];
      const three = (l: Locale) => `${p0 ? notaPitch(p0, l) + '–' : ''}${notes(l)}`;
      return {
        titleEs: `${cap(V.es)}: dos saltos seguidos en la misma dirección.`, titleEn: `${cap(V.en)}: two successive leaps in the same direction.`,
        detailEs: `${cap(conArticulo(V))} hace ${unIv(prev('es'))} y luego ${unIv(iv('es'))} (${three('es')}) sin cambiar de dirección. Solo se permiten 4a justa + 5a justa o 5a justa + 4a justa.`,
        detailEn: `The ${V.en} moves a ${prev('en')} and then a ${iv('en')} (${three('en')}) without changing direction. Only a perfect 4th + perfect 5th (or 5th + 4th) is allowed.`,
      };
    }
    default:
      return {
        titleEs: `${cap(V.es)}: nota repetida.`, titleEn: `${cap(V.en)}: repeated note.`,
        detailEs: `${cap(conArticulo(V))} repite ${notaPitch(a, 'es')}. No repitas la misma nota inmediatamente.`,
        detailEn: `The ${V.en} repeats ${notaPitch(a, 'en')}. Do not repeat the same note immediately.`,
      };
  }
}
