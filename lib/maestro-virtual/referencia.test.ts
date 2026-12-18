/**
 * Pruebas de referencia del Maestro Virtual («fotografías»).
 *
 * Guardan la respuesta exacta que ve el alumno (resumen, errores y
 * descripciones, en español e inglés) para cada MIDI de prueba de las
 * lecciones con tarea. Sirven para migrar al motor único sin cambiar nada
 * sin querer: si una respuesta cambia, esta prueba falla y muestra la
 * diferencia. Ver docs/maestro-virtual/REGLAS.md, sección 6.
 *
 * Un cambio intencional y aprobado se registra con `npx vitest run -u`
 * y se revisa en el diff de `__snapshots__/referencia/`.
 */
import { NextRequest } from 'next/server';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { POST } from '@/app/api/maestro-virtual/check/route';
import type { MaestroFeedback } from '@/types/course';

const FIXTURES = join(process.cwd(), 'lib/maestro-virtual/__fixtures__');

const LESSONS: Record<string, string> = {
  'leccion-1': '02-leccion-1',
  'leccion-2': '03-leccion-2',
  'leccion-3': '04-leccion-3',
  'leccion-4': '05-leccion-4',
  'leccion-6': '07-leccion-6',
  'leccion-7': '08-leccion-7',
  'leccion-8': '09-leccion-8',
  'leccion-9': '10-leccion-9',
};

/** Archivos de prueba: los de `referencia/leccion-N/` y los sueltos de `__fixtures__/`. */
function cases(): { lesson: string; file: string; path: string }[] {
  const out: { lesson: string; file: string; path: string }[] = [];
  for (const folder of readdirSync(join(FIXTURES, 'referencia')).sort()) {
    for (const file of readdirSync(join(FIXTURES, 'referencia', folder)).sort()) {
      out.push({ lesson: folder, file, path: join(FIXTURES, 'referencia', folder, file) });
    }
  }
  for (const file of readdirSync(FIXTURES).filter(f => f.endsWith('.mid')).sort()) {
    const n = /^lecci[oó]n[_-]?(\d)/i.exec(file)?.[1];
    if (n) out.push({ lesson: `leccion-${n}`, file, path: join(FIXTURES, file) });
  }
  return out;
}

let ip = 0;
async function review(path: string, lessonId: string): Promise<MaestroFeedback> {
  const form = new FormData();
  form.append('midi', new Blob([new Uint8Array(readFileSync(path))]), 'tarea.mid');
  form.append('lessonId', lessonId);
  form.append('locale', 'es');
  ip++;
  const response = await POST(new NextRequest('http://localhost/api/maestro-virtual/check', {
    method: 'POST', body: form,
    // Una dirección por archivo para no tocar el límite de peticiones.
    headers: { origin: 'http://localhost', 'x-forwarded-for': `198.18.${ip >> 8}.${ip & 255}` },
  }));
  expect(response.status).toBe(200);
  return response.json();
}

type Item = { ruleId: string; measure: number; ruleName: { es: string; en: string }; message: { es: string; en: string } };
const line = (kind: string, f: Item) =>
  [`${kind} ${f.ruleId} @${f.measure}`, `  es: ${f.ruleName.es} | ${f.message.es}`, `  en: ${f.ruleName.en} | ${f.message.en}`].join('\n');

function render(feedback: MaestroFeedback): string {
  const out = [
    `passed: ${feedback.passed}`,
    `errorCount: ${feedback.errorCount}`,
    `es: ${feedback.summary.es}`,
    `en: ${feedback.summary.en}`,
    '',
    ...feedback.violations.map(v => line('ERROR', v as Item)),
    ...feedback.suggestions.map(s => line('AVISO', s as Item)),
    ...(feedback.descriptions ?? []).map(d => line('INFO', d as Item)),
  ];
  return out.join('\n') + '\n';
}

describe('respuestas de referencia del Maestro Virtual', () => {
  for (const { lesson, file, path } of cases()) {
    it(`${lesson}/${file}`, async () => {
      const lessonId = LESSONS[lesson];
      expect(lessonId, `lección sin ruta: ${lesson}`).toBeDefined();
      const text = render(await review(path, lessonId));
      await expect(text).toMatchFileSnapshot(`__snapshots__/referencia/${lesson}/${file.replace(/\.mid$/, '')}.txt`);
    });
  }
});
