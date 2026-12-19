/**
 * Aviso de ritmo para L6–L8 (D7, decisión de Luis, 18-dic-2026): estas lecciones
 * enseñan acordes y enlaces, no ritmo, así que un ritmo distinto del que pide la
 * tarea se avisa sin contar como error. El aviso dice qué encontró y dónde
 * (compás y tiempo), y distingue lo que no pudo comprobar.
 */
import type { VoiceData } from './midi-parser';

export type Ritmo = { pulsos: number; es: string; en: string };
export type AvisoRitmo = {
  rule: 'SATB_RHYTHM' | 'MELODY_RHYTHM' | 'LINK_RHYTHM';
  severity: 'info'; position: number;
  titleEs: string; titleEn: string; detailEs: string; detailEn: string;
};

const REGLA = { 'acordes-satb': 'SATB_RHYTHM', melodia: 'MELODY_RHYTHM', 'enlaces-satb': 'LINK_RHYTHM' } as const;
const MAX_DETALLES = 3;

export function avisoRitmo(data: VoiceData, lectura: keyof typeof REGLA, ritmo: Ritmo): AvisoRitmo[] {
  const tpb = data.ticksPerBeat, unidad = ritmo.pulsos * tpb, compas = 4 * tpb;
  const notas = Object.values(data.voices).flatMap(v => v ?? []);
  if (!notas.length) return [];
  const [elEs, elEn, losEs, losEn] = lectura === 'melodia' ? ['la nota', 'note', 'notas', 'notes'] : ['el acorde', 'chord', 'acordes', 'chords'];
  const donde = (t: number, l: 'es' | 'en') => {
    const m = Math.floor(t / compas) + 1, b = (t % compas) / tpb + 1;
    const tiempo = Number.isInteger(b) ? `${b}` : b.toFixed(1);
    return l === 'es' ? `compás ${m}, tiempo ${tiempo}` : `measure ${m}, beat ${tiempo}`;
  };
  const es: string[] = [], en: string[] = [];
  const otros = (data.timeSignatures ?? []).filter(t => t.numerator !== 4 || t.denominator !== 4);
  if (otros.length) {
    es.push(`el compás es de ${otros[0].numerator}/${otros[0].denominator}`);
    en.push(`the time signature is ${otros[0].numerator}/${otros[0].denominator}`);
  }
  // Ataques consecutivos, uno por figura, desde el inicio del compás 1.
  const ataques = [...new Set(notas.map(n => n.tick))].sort((a, b) => a - b);
  if (ataques[0] !== 0) {
    es.push(`${elEs} 1 empieza en ${donde(ataques[0], 'es')}, no al inicio del compás 1`);
    en.push(`${elEn} 1 starts at ${donde(ataques[0], 'en')}, not at the start of measure 1`);
  }
  ataques.slice(1).forEach((t, i) => {
    const antes = ataques[i];
    if (t - antes > unidad) {
      es.push(`hay un silencio entre ${elEs} ${i + 1} (${donde(antes, 'es')}) y ${elEs} ${i + 2} (${donde(t, 'es')})`);
      en.push(`there is a rest between ${elEn} ${i + 1} (${donde(antes, 'en')}) and ${elEn} ${i + 2} (${donde(t, 'en')})`);
    } else if (t - antes < unidad) {
      es.push(`${elEs} ${i + 2} entra antes de tiempo (${donde(t, 'es')})`);
      en.push(`${elEn} ${i + 2} comes in early (${donde(t, 'en')})`);
    }
  });
  // Tolera la pequeña separación que algunos secuenciadores dejan al final de cada nota.
  const largas = notas.filter(n => n.durationTicks !== undefined && Math.abs(n.durationTicks - unidad) > unidad / 8);
  if (largas.length) {
    const primera = largas.reduce((a, b) => (b.tick < a.tick ? b : a));
    es.push(`${largas.length === 1 ? 'una nota no dura' : `${largas.length} notas no duran`} lo que pide la tarea (la primera, en ${donde(primera.tick, 'es')})`);
    en.push(`${largas.length === 1 ? 'one note does not last' : `${largas.length} notes do not last`} as long as the assignment asks (the first at ${donde(primera.tick, 'en')})`);
  }
  const out: AvisoRitmo[] = [];
  const base = { rule: REGLA[lectura], severity: 'info' as const, position: 0 };
  const lista = (items: string[], l: 'es' | 'en') => {
    const shown = items.slice(0, MAX_DETALLES);
    const more = items.length - shown.length;
    const text = shown.join('; ');
    return (text.charAt(0).toUpperCase() + text.slice(1)) + (more ? (l === 'es' ? `; y ${more} más` : `; and ${more} more`) : '') + '.';
  };
  if (es.length) out.push({
    ...base,
    titleEs: 'Revisa también el ritmo.', titleEn: 'Check the rhythm too.',
    detailEs: `${lista(es, 'es')} La tarea pide ${ritmo.es} en compás de 4/4. Esto no cuenta como error.`,
    detailEn: `${lista(en, 'en')} The assignment asks for ${ritmo.en} in 4/4. This does not count as an error.`,
  });
  if (notas.some(n => n.durationTicks === undefined)) out.push({
    ...base,
    titleEs: 'No pude comprobar la duración de todas las notas.', titleEn: 'I could not check the length of every note.',
    detailEs: `El archivo no indica cuándo terminan algunas ${losEs === 'notas' ? 'notas' : `notas de los ${losEs}`}. Los ataques sí se revisaron. Esto no cuenta como error.`,
    detailEn: `The file does not say when some ${losEn === 'notes' ? 'notes' : `notes of the ${losEn}`} end. The attacks were checked. This does not count as an error.`,
  });
  return out;
}
