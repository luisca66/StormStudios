import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getLessonConfig } from '@/data/course/lessons/lesson-configs';
import { CATALOGO, esRegla } from './catalogo';

const DIR = join(process.cwd(), 'lib/maestro-virtual');
const RULE = /(?<=['"`])(?:SCALE|MODE|MINOR|TRIAD|SATB|MELODY|MELODIC|HARMONIC|LINK|CADENCE|PROGRESSION)_[A-Z_]+(?=['"`])/g;
const NOT_RULES = new Set(['HARMONIC_MAJOR', 'HARMONIC_MINOR', 'MELODIC_MINOR', 'MELODIC_MINOR_DESC']);

function files(dir: string, pick: (name: string) => boolean): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path, pick) : pick(name) ? [path] : [];
  });
}

describe('catálogo de reglas', () => {
  it('incluye cada regla que nombran los validadores', () => {
    const sources = files(DIR, n => n.endsWith('.ts') && !n.endsWith('.test.ts') && n !== 'catalogo.ts');
    const used = new Set(sources.flatMap(f => readFileSync(f, 'utf8').match(RULE) ?? []).filter(id => !NOT_RULES.has(id)));
    expect([...used].filter(id => !esRegla(id)).sort()).toEqual([]);
    // Y nada sobra: cada entrada sigue existiendo en el código.
    expect(Object.keys(CATALOGO).filter(id => !used.has(id)).sort()).toEqual([]);
  });

  it('incluye cada regla que llega al alumno en las respuestas de referencia', () => {
    const snapshots = files(join(DIR, '__snapshots__/referencia'), n => n.endsWith('.txt'));
    expect(snapshots.length).toBeGreaterThan(0);
    const seen = new Set(snapshots.flatMap(f => [...readFileSync(f, 'utf8').matchAll(/^(?:ERROR|INFO) ([A-Z_]+) /gm)].map(m => m[1])));
    expect([...seen].filter(id => !esRegla(id))).toEqual([]);
    for (const id of seen) expect(CATALOGO[id as keyof typeof CATALOGO].sinUso, id).toBeUndefined();
  });

  it('las reglas activas de cada lección están en el catálogo', () => {
    for (const lesson of ['02-leccion-1', '03-leccion-2', '04-leccion-3', '05-leccion-4', '07-leccion-6', '08-leccion-7', '09-leccion-8', '10-leccion-9']) {
      const config = getLessonConfig(lesson)!;
      expect(config.activeRules.filter(id => !esRegla(id)), lesson).toEqual([]);
    }
  });
});
