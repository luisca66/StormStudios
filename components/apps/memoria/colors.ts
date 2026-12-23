/**
 * Un color de muro por dígito. Es el mismo en los cuartos del palacio y en las
 * letras de cada palabra; el dígito siempre va escrito, así que el color ayuda
 * a recordar pero nunca es la única pista.
 */
export const INK = "#2a1a33";
export const LIME = "#f7f1ee";

export const DIGIT_COLORS: Record<string, { wall: string; on: string }> = {
  "0": { wall: "#6f6577", on: LIME },
  "1": { wall: "#cf2a70", on: LIME },
  "2": { wall: "#e2a01c", on: INK },
  "3": { wall: "#2f52a6", on: LIME },
  "4": { wall: "#a23a26", on: LIME },
  "5": { wall: "#a585c8", on: INK },
  "6": { wall: "#3f7047", on: LIME },
  "7": { wall: "#e56b2c", on: INK },
  "8": { wall: "#1f7a80", on: LIME },
  "9": { wall: "#692044", on: LIME },
};

export const isCodeRange = (range: string) => range === "Código" || range === "Code";

/** Decena del rango ("40-49" → "4"); null para el código y para 0-9. */
export function rangeDigit(range: string): string | null {
  const match = /^(\d)0-\d9$/.exec(range);
  return match ? match[1] : null;
}

export function sortRanges(ranges: string[]): string[] {
  return [...ranges].sort((a, b) => {
    if (isCodeRange(a)) return -1;
    if (isCodeRange(b)) return 1;
    return a.localeCompare(b);
  });
}
