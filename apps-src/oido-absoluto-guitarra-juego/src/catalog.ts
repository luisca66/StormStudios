import { t } from "./i18n";

export const PITCHES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

export type Pitch = (typeof PITCHES)[number];
export type StringId = "low-e" | "a" | "d" | "g" | "b" | "high-e";

export type TimbreId = "guitarra" | "piano" | "corno" | "fagot" | "coro" | "cello";
export type RegisterId = "grave" | "medio" | "agudo";
/** Del entorno: cada mundo suena con su instrumento. Aleatorio: cada nota con un timbre al azar (alumnos avanzados). */
export type TimbreMode = "entorno" | "aleatorio";

export interface NoteSample {
  id: string;
  timbre: TimbreId;
  register: RegisterId;
  noteName: string;
  pitch: Pitch;
  octave: number;
  /** Sólo la guitarra: cuerda y traste. */
  stringId?: StringId;
  stringLabel?: string;
  fret?: number;
  /** Guitarra: ruta en el bucket de guitarra. Instrumentos: URL completa. */
  filePath?: string;
  url?: string;
}

export interface TimbreInfo {
  id: TimbreId;
  label: string;
  /** Octavas de cada registro, dentro de la tesitura real del instrumento (hay muestras de la 2 a la 6). */
  registers: Record<RegisterId, number[]>;
}

export const TIMBRES: TimbreInfo[] = [
  { id: "guitarra", label: t("Guitarra", "Guitar"), registers: { grave: [2], medio: [3], agudo: [4, 5] } },
  { id: "piano", label: "Piano", registers: { grave: [2, 3], medio: [4], agudo: [5, 6] } },
  { id: "corno", label: t("Corno", "Horn"), registers: { grave: [2], medio: [3], agudo: [4] } },
  { id: "fagot", label: t("Fagot", "Bassoon"), registers: { grave: [2], medio: [3], agudo: [4] } },
  { id: "coro", label: t("Coro", "Choir"), registers: { grave: [2, 3], medio: [4], agudo: [5] } },
  { id: "cello", label: "Cello", registers: { grave: [2], medio: [3], agudo: [4, 5] } },
];

export const REGISTERS: { id: RegisterId; label: string; hint: string }[] = [
  { id: "grave", label: t("Grave", "Low"), hint: t("Las notas más bajas", "The lowest notes") },
  { id: "medio", label: t("Medio", "Middle"), hint: t("El centro del instrumento", "The middle of the instrument") },
  { id: "agudo", label: t("Agudo", "High"), hint: t("Las notas más altas", "The highest notes") },
];

export const timbreInfo = (id: TimbreId) => TIMBRES.find((t) => t.id === id) ?? TIMBRES[0];

const registerOf = (timbre: TimbreId, octave: number): RegisterId =>
  (Object.entries(timbreInfo(timbre).registers).find(([, octaves]) => octaves.includes(octave))?.[0] as RegisterId) ?? "medio";

interface GuitarString {
  id: StringId;
  label: string;
  shortLabel: string;
  folder: string;
  openMidi: number;
  unavailableFrets?: number[];
}

export const GUITAR_STRINGS: GuitarString[] = [
  { id: "low-e", label: t("6ª · Mi grave", "6th · Low E"), shortLabel: "E₂", folder: "E String low", openMidi: 40 },
  { id: "a", label: t("5ª · La", "5th · A"), shortLabel: "A₂", folder: "A String", openMidi: 45 },
  { id: "d", label: t("4ª · Re", "4th · D"), shortLabel: "D₃", folder: "D String", openMidi: 50 },
  { id: "g", label: t("3ª · Sol", "3rd · G"), shortLabel: "G₃", folder: "G String", openMidi: 55 },
  { id: "b", label: t("2ª · Si", "2nd · B"), shortLabel: "B₃", folder: "B String", openMidi: 59, unavailableFrets: [9] },
  { id: "high-e", label: t("1ª · Mi agudo", "1st · High E"), shortLabel: "E₄", folder: "E String high", openMidi: 64 },
];

const midiToNote = (midi: number) => {
  const pitch = PITCHES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  return { pitch, octave, noteName: `${pitch}${octave}` };
};

const GUITAR_SAMPLES: NoteSample[] = GUITAR_STRINGS.flatMap((string) =>
  Array.from({ length: 13 }, (_, fret) => fret)
    .filter((fret) => !string.unavailableFrets?.includes(fret))
    .map((fret) => {
      const note = midiToNote(string.openMidi + fret);
      return {
        id: `${string.id}-${fret}`,
        timbre: "guitarra" as const,
        register: registerOf("guitarra", note.octave),
        stringId: string.id,
        stringLabel: string.label,
        fret,
        ...note,
        filePath: `${string.folder}/${note.noteName}.mp3`,
      };
    }),
);

// Instrumentos del sitio (bucket samples): {Inst}/{nota}{octava}.mp3, p. ej. Cello/C%233.mp3.
const INSTRUMENT_BASE = "https://samples.stormstudios.com.mx";
const INSTRUMENT_FOLDERS: Record<TimbreId, string> = { guitarra: "", piano: "Piano", corno: "Corno", fagot: "Fagot", coro: "Coro", cello: "Cello" };

const INSTRUMENT_SAMPLES: NoteSample[] = TIMBRES.filter((t) => t.id !== "guitarra").flatMap((timbre) =>
  (Object.entries(timbre.registers) as [RegisterId, number[]][]).flatMap(([register, octaves]) =>
    octaves.flatMap((octave) => PITCHES.map((pitch) => ({
      id: `${timbre.id}-${pitch}${octave}`,
      timbre: timbre.id,
      register,
      pitch,
      octave,
      noteName: `${pitch}${octave}`,
      url: `${INSTRUMENT_BASE}/${INSTRUMENT_FOLDERS[timbre.id]}/${encodeURIComponent(pitch)}${octave}.mp3`,
    }))),
  ),
);

export const ALL_SAMPLES: NoteSample[] = [...GUITAR_SAMPLES, ...INSTRUMENT_SAMPLES];

export interface LevelDefinition {
  id: number;
  name: string;
  place: string;
  description: string;
  groups: Pitch[][];
  accent: string;
}

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    name: t("El puente", "The bridge"),
    place: t("Primera resonancia", "First resonance"),
    description: t("Dos familias de altura separadas por tritono.", "Two pitch classes a tritone apart."),
    accent: "#74c7c9",
    groups: [["C", "F#"], ["C#", "G"], ["D", "G#"], ["D#", "A"], ["E", "A#"], ["F", "B"]],
  },
  {
    id: 2,
    name: t("La tapa armónica", "The soundboard"),
    place: t("Círculos aumentados", "Augmented circles"),
    description: t("Tres alturas relacionadas por terceras mayores.", "Three pitches related by major thirds."),
    accent: "#d8a64b",
    groups: [["C", "E", "G#"], ["C#", "F", "A"], ["D", "F#", "A#"], ["D#", "G", "B"]],
  },
  {
    id: 3,
    name: t("La roseta", "The rosette"),
    place: t("Simetría disminuida", "Diminished symmetry"),
    description: t("Cuatro alturas relacionadas por terceras menores.", "Four pitches related by minor thirds."),
    accent: "#cf6d82",
    groups: [["C", "D#", "F#", "A"], ["C#", "E", "G", "A#"], ["D", "F", "G#", "B"]],
  },
  {
    id: 4,
    name: t("El mástil", "The neck"),
    place: t("Dos senderos enteros", "Two whole-tone paths"),
    description: t("Seis alturas dentro de una escala de tonos enteros.", "Six pitches within a whole-tone scale."),
    accent: "#8ea4dd",
    groups: [["C", "D", "E", "F#", "G#", "A#"], ["C#", "D#", "F", "G", "A", "B"]],
  },
  {
    id: 5,
    name: t("El clavijero", "The headstock"),
    place: t("Diapasón completo", "The full fretboard"),
    description: t("Las doce alturas cromáticas sin referencia previa.", "All twelve chromatic pitches with no prior reference."),
    accent: "#e8d8b5",
    groups: [[...PITCHES]],
  },
];

export interface SoundSelection {
  mode: TimbreMode;
  /** El timbre del entorno elegido (modo «Del entorno»). */
  timbre: TimbreId;
  strings: Set<StringId>;
  registers: Set<RegisterId>;
}

/** La guitarra del entorno se elige por cuerdas; cualquier otro caso, por registro. */
export const usesStrings = (selection: SoundSelection) => selection.mode === "entorno" && selection.timbre === "guitarra";

export function samplesFor(selection: SoundSelection, pitches: Pitch[]) {
  const byStrings = usesStrings(selection);
  return ALL_SAMPLES.filter((sample) =>
    pitches.includes(sample.pitch)
    && (selection.mode === "aleatorio" || sample.timbre === selection.timbre)
    && (byStrings ? selection.strings.has(sample.stringId!) : selection.registers.has(sample.register)));
}

export function pickSample(pool: NoteSample[], previous: NoteSample | null) {
  if (pool.length === 0) return null;
  const withoutExactRepeat = pool.filter((sample) => sample.id !== previous?.id);
  const withoutPitchRepeat = withoutExactRepeat.filter((sample) => sample.pitch !== previous?.pitch);
  const candidates = withoutPitchRepeat.length ? withoutPitchRepeat : withoutExactRepeat.length ? withoutExactRepeat : pool;
  // En aleatorio se sortea primero el timbre (así la guitarra, con más muestras, no domina) y luego la nota.
  const timbres = [...new Set(candidates.map((sample) => sample.timbre))];
  const timbre = timbres[Math.floor(Math.random() * timbres.length)];
  const ofTimbre = candidates.filter((sample) => sample.timbre === timbre);
  return ofTimbre[Math.floor(Math.random() * ofTimbre.length)] ?? candidates[0];
}
