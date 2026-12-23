/**
 * El código nemotécnico hecho visible: qué letras de una palabra valen qué dígito.
 *
 * Funciona también con las palabras que escribe el alumno. Si una palabra no
 * sigue el código, devuelve null y la interfaz la muestra sin marcas.
 */

export type DecodedSegment = { text: string; digit: string | null };

type Sound = { start: number; end: number; digits: string };

const normalize = (char: string) => {
  const lower = char.toLowerCase();
  // La ñ cuenta como N; las vocales acentuadas, como su vocal.
  const plain = lower.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return plain.length === 1 ? plain : lower.charAt(0);
};

const PAIRS: Record<"es" | "en", Record<string, string>> = {
  es: { rr: "4", ch: "6", qu: "7" },
  en: { th: "1", sh: "6", ch: "6", ph: "8", ck: "7", rr: "4", ff: "8", ll: "5", tt: "1", ss: "0", mm: "3", nn: "2", pp: "9", bb: "9", dd: "1", zz: "0", gg: "67" },
};

const SINGLE: Record<string, string> = {
  s: "0", z: "0", t: "1", d: "1", n: "2", m: "3", r: "4", l: "5",
  j: "6", k: "7", q: "7", v: "8", f: "8", p: "9", b: "9",
};

function sounds(word: string, locale: "es" | "en"): Sound[] {
  const chars = Array.from(word);
  const plain = chars.map(normalize);
  const result: Sound[] = [];
  for (let i = 0; i < plain.length; i++) {
    const next = plain[i + 1] ?? "";
    const pair = PAIRS[locale][plain[i] + next];
    if (pair) {
      result.push({ start: i, end: i + 2, digits: pair });
      i++;
      continue;
    }
    // En español la LL suena distinta de la L y no está en el código.
    if (locale === "es" && plain[i] === "l" && next === "l") {
      i++;
      continue;
    }
    const soft = /[eiy]/.test(next);
    let digits = SINGLE[plain[i]];
    if (plain[i] === "c") digits = soft ? "0" : "7";
    // La G inglesa puede sonar de las dos formas ante e/i (Gem, Get).
    if (plain[i] === "g") digits = soft ? (locale === "en" ? "67" : "6") : locale === "en" ? "76" : "7";
    if (digits) result.push({ start: i, end: i + 1, digits });
  }
  return result;
}

export function decodeWord(word: string, number: string, locale: string): DecodedSegment[] | null {
  const found: { sound: Sound; digit: string }[] = [];
  const all = sounds(word, locale === "en" ? "en" : "es");
  let cursor = 0;
  for (const digit of number) {
    while (cursor < all.length && !all[cursor].digits.includes(digit)) cursor++;
    if (cursor === all.length) return null;
    found.push({ sound: all[cursor], digit });
    cursor++;
  }

  const chars = Array.from(word);
  const segments: DecodedSegment[] = [];
  let position = 0;
  for (const { sound, digit } of found) {
    if (sound.start > position) segments.push({ text: chars.slice(position, sound.start).join(""), digit: null });
    segments.push({ text: chars.slice(sound.start, sound.end).join(""), digit });
    position = sound.end;
  }
  if (position < chars.length) segments.push({ text: chars.slice(position).join(""), digit: null });
  return segments;
}
