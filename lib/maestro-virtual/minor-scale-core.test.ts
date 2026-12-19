/**
 * H9: la Lección 3 toma sus escalas del motor común de teoría (`buildScale`).
 * Esta prueba compara, nota por nota, con el cálculo independiente que usaba
 * antes (fórmula de semitonos + letras consecutivas) en las 15 tonalidades y
 * las 4 formas, incluidas las dobles alteraciones.
 */
import { describe, expect, it } from 'vitest';
import { minorScale } from './minor-scale-validator';
import { spellWithLetter, letterIndex, spellingName, type Letter } from './spelling';

const KEYS = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'A#m', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm', 'Abm'] as const;
const TONIC_PC: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
// Oráculo: el cálculo anterior de minor-scale-validator.ts.
const OFFSETS = {
  natural: [0, 2, 3, 5, 7, 8, 10, 12],
  harmonic: [0, 2, 3, 5, 7, 8, 11, 12],
  melodic_asc: [0, 2, 3, 5, 7, 9, 11, 12],
  melodic_desc: [10, 8, 7, 5, 3, 2, 0],
} as const;
function oracle(key: string, type: keyof typeof OFFSETS) {
  const tonic = TONIC_PC[key.slice(0, -1)];
  const letter = letterIndex(key[0].toLowerCase() as Letter);
  const offsets = OFFSETS[type];
  return offsets.map((o, i) => spellWithLetter(type === 'melodic_desc' ? letter + (6 - i) : letter + i, (tonic + o) % 12));
}

describe('H9 · escalas menores desde el motor común', () => {
  for (const key of KEYS) for (const type of Object.keys(OFFSETS) as (keyof typeof OFFSETS)[]) {
    it(`${key} ${type}`, () => {
      const got = minorScale(key, type);
      expect(got.spellings).toEqual(oracle(key, type));
      expect(got.offsets).toEqual([...OFFSETS[type]]);
    });
  }
  it('conserva las dobles alteraciones', () => {
    expect(spellingName(minorScale('A#m', 'harmonic').spellings[6], 'es')).toBe('Sol doble sostenido');
    expect(spellingName(minorScale('D#m', 'melodic_asc').spellings[6], 'en')).toBe('C double sharp');
    expect(spellingName(minorScale('Abm', 'natural').spellings[5], 'es')).toBe('Fa bemol');
  });
});
