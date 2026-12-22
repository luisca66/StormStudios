/** Figuras de nota ('d' = con punto). */
export type Nota = "w" | "h" | "hd" | "q" | "qd" | "8" | "8d" | "16";
/** Silencios: misma duración que su nota homónima. */
export type Silencio = "wr" | "hr" | "hdr" | "qr" | "qdr" | "8r" | "8dr" | "16r";
export type Figura = Nota | Silencio;
export type Compas = "2/4" | "3/4" | "4/4";
export type Locale = "es" | "en";
export type Texto = Record<Locale, string>;

/** Duración en dieciseisavos: aritmética entera, sin errores de redondeo. */
export const DURACION: Record<Nota, number> = { w: 16, hd: 12, h: 8, qd: 6, q: 4, "8d": 3, "8": 2, "16": 1 };
/** Dieciseisavos que dura un tiempo (el cuarto). */
export const PULSO = 4;

export interface Evento {
  figura: Figura;
  /** La nota se liga con la siguiente: suena una sola vez. */
  liga?: boolean;
  /** Célula de la que viene (texto del catálogo), para repasar las que fallan. */
  celula: string;
}

export interface Patron {
  compas: Compas;
  compases: Evento[][];
}

/** Lo que de verdad suena: las ligaduras ya están sumadas. En dieciseisavos. */
export interface Sonido {
  inicio: number;
  duracion: number;
  /** Índice del evento (plano) donde se ataca la nota. */
  evento: number;
}

export const esSilencio = (f: Figura): f is Silencio => f.endsWith("r");
export const duracionDe = (f: Figura): number => DURACION[(esSilencio(f) ? f.slice(0, -1) : f) as Nota];
export const tiemposDe = (c: Compas): number => Number(c[0]);
export const largoCompas = (c: Compas): number => tiemposDe(c) * PULSO;
export const largoPatron = (p: Patron): number => p.compases.length * largoCompas(p.compas);

/** Convierte "q~ 8 8" en eventos. '~' liga con la nota siguiente. */
export function leerCelula(texto: string): Evento[] {
  return texto.split(" ").map((t) => {
    const liga = t.endsWith("~");
    const figura = (liga ? t.slice(0, -1) : t) as Figura;
    if (!duracionDe(figura)) throw new Error(`Figura desconocida: ${t}`);
    return { figura, celula: texto, ...(liga ? { liga: true } : {}) };
  });
}

export const largoCelula = (texto: string): number =>
  leerCelula(texto).reduce((s, e) => s + duracionDe(e.figura), 0);

/** Patrón escrito a mano: compases separados por '|'. */
export function leerPatron(compas: Compas, texto: string): Patron {
  return { compas, compases: texto.split("|").map((c) => leerCelula(c.trim())) };
}

export function sonidosDe(p: Patron): Sonido[] {
  const out: Sonido[] = [];
  let t = 0;
  let ligada = false;
  p.compases.flat().forEach((e, i) => {
    const d = duracionDe(e.figura);
    if (!esSilencio(e.figura)) {
      if (ligada) out[out.length - 1].duracion += d;
      else out.push({ inicio: t, duracion: d, evento: i });
    }
    ligada = !!e.liga;
    t += d;
  });
  return out;
}

export const firmaDe = (p: Patron): string =>
  `${p.compas}:${p.compases.map((c) => c.map((e) => e.figura + (e.liga ? "~" : "")).join(" ")).join("|")}`;
