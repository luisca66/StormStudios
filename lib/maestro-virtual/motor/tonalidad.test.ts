import { describe, expect, it } from 'vitest';
import type { VoiceData } from '../midi-parser';
import { MAJOR_KEY_MODELS } from '../satb-chords-validator';
import { armaduraVigente, grafiasCoincidentes, mejorPorPrioridades } from './tonalidad';

const data = (keyChanges: VoiceData['keyChanges']): VoiceData => ({ ticksPerBeat: 128, keyChanges, beats: [], voices: {} });
const modelo = (key: string) => MAJOR_KEY_MODELS.find(m => m.key === key)!;

describe('H7 · criterios comunes de tonalidad', () => {
  it('la armadura vigente es la última escrita en o antes del momento', () => {
    const d = data([{ tick: 512, key: 'F' }, { tick: 0, key: 'G' }]);
    expect(armaduraVigente(d, 0, MAJOR_KEY_MODELS)?.key).toBe('G');
    expect(armaduraVigente(d, 511, MAJOR_KEY_MODELS)?.key).toBe('G');
    expect(armaduraVigente(d, 512, MAJOR_KEY_MODELS)?.key).toBe('F');
    expect(armaduraVigente(data([]), 0, MAJOR_KEY_MODELS)).toBeUndefined();
  });
  it('las grafías distinguen Fa♯ mayor de Sol♭ mayor aunque suenen igual', () => {
    const notas = [{ midi: 66, spelling: 'f#' }, { midi: 70, spelling: 'a#' }, { midi: 73, spelling: 'c#' }];
    expect(grafiasCoincidentes(notas, modelo('F#').triads.flat())).toBe(3);
    expect(grafiasCoincidentes(notas, modelo('Gb').triads.flat())).toBe(0);
  });
  it('con mismaAltura no cuenta una grafía que no corresponde a la nota que suena', () => {
    const notas = [{ midi: 61, spelling: 'd' }];
    expect(grafiasCoincidentes(notas, modelo('C').triads.flat())).toBe(1);
    expect(grafiasCoincidentes(notas, modelo('C').triads.flat(), true)).toBe(0);
  });
  it('gana el primer criterio que distinga; en empate total, el primer candidato', () => {
    const puntos: Record<string, number[]> = { a: [2, 0, 0], b: [2, 1, 0], c: [1, 9, 9] };
    expect(mejorPorPrioridades(['a', 'b', 'c'], k => puntos[k])).toBe('b');
    expect(mejorPorPrioridades(['a', 'a2'], () => [1, 1])).toBe('a');
  });
});
