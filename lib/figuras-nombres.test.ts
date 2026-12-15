import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * El método nombra las figuras por su fracción: entera, mitad, cuarto, octavo,
 * dieciseisavo, treintaidosavo (en inglés whole, half, quarter, eighth...).
 * Nada de redonda/blanca/negra/corchea ni semibreve/minim/crotchet/quaver en lo
 * que lee el alumno. El analizador del secuenciador sí los acepta como sinónimos.
 */
const TRADITIONAL =
  /\b(redondas?|blancas?|negras?|corcheas?|semicorcheas?|fusas?|semifusas?|semibreves?|minims?|crotchets?|quavers?|semiquavers?)\b/gi;
// Teclas del piano, no figuras: «las teclas blancas», «solo las notas blancas».
const ALLOWED = /\b(teclas?|notas?)\s+(blancas?|negras?)\b/gi;

const ROOT = path.resolve(__dirname, "..");

function walk(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full, exts);
    return exts.some((ext) => entry.name.endsWith(ext)) ? [full] : [];
  });
}

function offenders(text: string): string[] {
  return [...text.replace(ALLOWED, "").matchAll(TRADITIONAL)].map((m) => m[0]);
}

const files = [
  ...walk(path.join(ROOT, "content"), [".mdx", ".md", ".json", ".txt"]),
  path.join(ROOT, "lib/sequencer/examples.ts"),
  ...walk(path.join(ROOT, "messages"), [".json"]),
];

describe("nombres de figuras", () => {
  it.each(files.map((f) => [path.relative(ROOT, f), f]))("%s usa los nombres del método", (_name, file) => {
    expect(offenders(fs.readFileSync(file, "utf8"))).toEqual([]);
  });
});
