import type { Compas, Texto } from "./tipos";

/**
 * Las 12 etapas de P02. Regla de diseño: una sola novedad por etapa y todo lo
 * demás ya visto. Se lee por células (grupos que llenan pulsos completos), nunca
 * por figuras sueltas sorteadas.
 */
export interface Etapa {
  n: number;
  bloque: "A" | "B";
  nombre: Texto;
  explica: Texto;
  compases: Compas[];
  nuevas: string[];
  repaso: string[];
  bpm: number;
  /** En el bloque A se mantiene la tecla lo que dura la nota. */
  sostener: boolean;
}

const A = { bloque: "A" as const, sostener: true };
const B = { bloque: "B" as const, sostener: false };

export const ETAPAS: Etapa[] = [
  { n: 1, ...A, sostener: false, bpm: 72, compases: ["4/4"], nuevas: ["q"], repaso: [],
    nombre: { es: "El pulso", en: "The beat" },
    explica: { es: "Toca parejo con el clic. En algunos compases el clic se calla: sigue tú solo.", en: "Tap evenly with the click. In some measures the click goes silent: keep going on your own." } },
  { n: 2, ...A, bpm: 66, compases: ["4/4"], nuevas: ["q", "h", "w"], repaso: [],
    nombre: { es: "Cuarto, mitad y entera", en: "Quarter, half and whole notes" },
    explica: { es: "El cuarto dura un tiempo, la mitad dos y la entera cuatro. Mantén presionado lo que dura la nota.", en: "A quarter note lasts one beat, a half note two, and a whole note four. Hold for as long as the note lasts." } },
  { n: 3, ...A, bpm: 66, compases: ["4/4"], nuevas: ["qr", "hr", "wr"], repaso: ["q", "h", "w"],
    nombre: { es: "Silencios", en: "Rests" },
    explica: { es: "El silencio también se cuenta. Suelta y no toques hasta la siguiente nota.", en: "Rests are counted too. Release and do not tap until the next note." } },
  { n: 4, ...A, bpm: 69, compases: ["3/4", "2/4"], nuevas: ["hd"], repaso: ["q", "h", "qr"],
    nombre: { es: "3/4, 2/4 y mitad con punto", en: "3/4, 2/4 and the dotted half note" },
    explica: { es: "El punto suma la mitad del valor: dos tiempos más uno son tres. Llena un compás de 3/4.", en: "The dot adds half the value: two beats plus one make three. It fills a 3/4 measure." } },
  { n: 5, ...B, bpm: 66, compases: ["4/4", "3/4", "2/4"], nuevas: ["8 8"], repaso: ["q", "h", "qr"],
    nombre: { es: "Octavos en pareja", en: "Paired eighth notes" },
    explica: { es: "Dos sonidos iguales en cada tiempo: «uno y, dos y».", en: "Two equal sounds in each beat: “one and, two and”." } },
  { n: 6, ...B, bpm: 66, compases: ["4/4", "3/4"], nuevas: ["8r 8"], repaso: ["q", "8 8", "qr", "h"],
    nombre: { es: "Contratiempo", en: "Offbeats" },
    explica: { es: "El tiempo queda en silencio y tocas en el «y».", en: "The beat stays silent and you tap on the “and”." } },
  { n: 7, ...B, bpm: 66, compases: ["4/4", "3/4"], nuevas: ["q~ 8 8", "qd 8"], repaso: ["q", "8 8", "8r 8", "h"],
    nombre: { es: "Ligadura y cuarto con punto", en: "Ties and the dotted quarter note" },
    explica: { es: "La ligadura une dos notas en un solo sonido. El cuarto con punto suena igual y se escribe con una figura.", en: "A tie joins two notes into one sound. The dotted quarter note sounds the same, written as a single note." } },
  { n: 8, ...B, bpm: 66, compases: ["4/4", "3/4"], nuevas: ["8 q 8"], repaso: ["q", "8 8", "8r 8", "qd 8"],
    nombre: { es: "Síncopa", en: "Syncopation" },
    explica: { es: "Octavo, cuarto, octavo: la nota larga entra en el «y» y cruza el tiempo.", en: "Eighth, quarter, eighth: the long note enters on the “and” and crosses the beat." } },
  { n: 9, ...B, bpm: 56, compases: ["4/4", "2/4", "3/4"], nuevas: ["16 16 16 16"], repaso: ["q", "8 8", "h"],
    nombre: { es: "Dieciseisavos", en: "Sixteenth notes" },
    explica: { es: "Cuatro sonidos iguales en cada tiempo: «pi-pa-pa-pa».", en: "Four equal sounds in each beat: “pi-pa-pa-pa”." } },
  { n: 10, ...B, bpm: 56, compases: ["4/4", "2/4", "3/4"], nuevas: ["8 16 16", "16 16 8"], repaso: ["q", "8 8", "16 16 16 16"],
    nombre: { es: "Octavo con dos dieciseisavos", en: "One eighth and two sixteenths" },
    explica: { es: "Dentro de un tiempo, una mitad queda entera y la otra se parte en dos.", en: "Inside one beat, one half stays whole and the other splits in two." } },
  { n: 11, ...B, bpm: 56, compases: ["4/4", "2/4", "3/4"], nuevas: ["8d 16", "16 8 16"], repaso: ["q", "8 8", "16 16 16 16", "8 16 16", "16 16 8"],
    nombre: { es: "Octavo con punto", en: "The dotted eighth note" },
    explica: { es: "El octavo con punto dura tres dieciseisavos. En «dieciseisavo, octavo, dieciseisavo» la nota larga queda en medio.", en: "A dotted eighth lasts three sixteenths. In “sixteenth, eighth, sixteenth” the long note sits in the middle." } },
  { n: 12, ...B, bpm: 56, compases: ["4/4", "3/4"], nuevas: ["16r 16 16 16"], repaso: ["q", "8 8", "8r 8", "qd 8", "8 q 8", "16 16 16 16", "8 16 16", "16 16 8", "8d 16", "16 8 16"],
    nombre: { es: "Silencio de dieciseisavo y lectura larga", en: "Sixteenth rest and long reading" },
    explica: { es: "Todo junto. El último ejercicio de lectura tiene ocho compases.", en: "Everything together. The last reading exercise is eight measures long." } },
];

export const etapaDe = (n: number): Etapa => ETAPAS[n - 1] ?? ETAPAS[0];
