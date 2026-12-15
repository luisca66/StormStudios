// Generates content/storyboards/es/05-leccion-4.json from the ElevenLabs script of lesson 4.
// Usage: node scripts/sequencer/generar-storyboard-leccion-4.mjs content/storyboards/es/05-leccion-4.json
import { readFileSync, writeFileSync } from "node:fs";

const pos = k => ({ measure: k <= 4 ? 1 : 2, beat: ((k - 1) % 4) + 1 });
const at = (k, color, label) => { const p = pos(k); return { ...p, endBeat: p.beat + 1, color, label }; };
const reveal = k => (k >= 8 ? undefined : pos(k + 1));
const chordText = chords => `voz melody\ncompas 1\n${chords.slice(0, 4).map(c => `[${c}] cuarto`).join("; ")}\ncompas 2\n${chords.slice(4).map(c => `[${c}] cuarto`).join("; ")}`;
const scaleText = notes => `voz melody\ncompas 1\n${notes.slice(0, 4).map(n => `${n} cuarto`).join("; ")}\ncompas 2\n${notes.slice(4).map(n => `${n} cuarto`).join("; ")}`;
const romans = list => list.map((text, i) => ({ ...pos(i + 1), text, kind: "roman" }));
const setup = (title, measures = 2, key = "C") => ({ mode: "single", title, key, time: [4, 4], measures, tempo: 72 });

const MAYOR = ["C4 E4 G4", "D4 F4 A4", "E4 G4 B4", "F4 A4 C5", "G4 B4 D5", "A4 C5 E5", "B4 D5 F5", "C5 E5 G5"];
const MAYOR_ARM = ["C4 E4 G4", "D4 F4 Ab4", "E4 G4 B4", "F4 Ab4 C5", "G4 B4 D5", "Ab4 C5 E5", "B4 D5 F5", "C5 E5 G5"];
const MENOR_NAT = ["C4 Eb4 G4", "D4 F4 Ab4", "Eb4 G4 Bb4", "F4 Ab4 C5", "G4 Bb4 D5", "Ab4 C5 Eb5", "Bb4 D5 F5", "C5 Eb5 G5"];
const MENOR_ARM = ["C4 Eb4 G4", "D4 F4 Ab4", "Eb4 G4 B4", "F4 Ab4 C5", "G4 B4 D5", "Ab4 C5 Eb5", "B4 D5 F5", "C5 Eb5 G5"];
const MENOR_MEL = ["C4 Eb4 G4", "D4 F4 A4", "Eb4 G4 B4", "F4 A4 C5", "G4 B4 D5", "A4 C5 Eb5", "B4 D5 F5", "C5 Eb5 G5"];
const MENOR_MEL_DESC = ["C5 Eb5 G5", "Bb4 D5 F5", "Ab4 C5 Eb5", "G4 Bb4 D5", "F4 Ab4 C5", "Eb4 G4 Bb4", "D4 F4 Ab4", "C4 Eb4 G4"];

const projects = {
  "ejemplos": { setup: setup("Ejemplos de acordes", 1), text: "voz melody\ncompas 1\n[C4 G4] cuarto; [D4 F#4 A4] cuarto; [E4 G4 B4 D5] cuarto; [F4 G4 A4] cuarto" },
  "fundamental": { setup: setup("Acorde sobre Do"), text: chordText(["C4", ...MAYOR.slice(1)]) },
  "tercera": { setup: setup("Acorde sobre Do"), text: chordText(["C4 E4", ...MAYOR.slice(1)]) },
  "escala-mayor": { setup: setup("Do mayor natural"), text: scaleText(["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"]) },
  "mayor": { setup: setup("Acordes de Do mayor natural"), text: chordText(MAYOR), annotations: romans(["I", "ii", "iii", "IV", "V", "vi", "vii°", "I"]) },
  "escala-mayor-arm": { setup: setup("Do mayor armónica"), text: scaleText(["C4", "D4", "E4", "F4", "G4", "Ab4", "B4", "C5"]) },
  "mayor-arm": { setup: setup("Acordes de Do mayor armónica"), text: chordText(MAYOR_ARM), annotations: romans(["I", "ii°", "iii", "iv", "V", "VI+", "vii°", "I"]) },
  "escala-menor-nat": { setup: setup("Do menor natural", 2, "Cm"), text: scaleText(["C4", "D4", "Eb4", "F4", "G4", "Ab4", "Bb4", "C5"]) },
  "menor-nat": { setup: setup("Acordes de Do menor natural", 2, "Cm"), text: chordText(MENOR_NAT), annotations: romans(["i", "ii°", "III", "iv", "v", "VI", "VII", "i"]) },
  "escala-menor-arm": { setup: setup("Do menor armónica", 2, "Cm"), text: scaleText(["C4", "D4", "Eb4", "F4", "G4", "Ab4", "B4", "C5"]) },
  "menor-arm": { setup: setup("Acordes de Do menor armónica", 2, "Cm"), text: chordText(MENOR_ARM), annotations: romans(["i", "ii°", "III+", "iv", "V", "VI", "vii°", "i"]) },
  "escala-menor-mel": { setup: setup("Do menor melódica ascendente", 2, "Cm"), text: scaleText(["C4", "D4", "Eb4", "F4", "G4", "A4", "B4", "C5"]) },
  "menor-mel": { setup: setup("Acordes de Do menor melódica ascendente", 2, "Cm"), text: chordText(MENOR_MEL), annotations: romans(["i", "ii", "III+", "IV", "V", "vi°", "vii°", "i"]) },
  "menor-mel-desc": { setup: setup("Do menor melódica descendente", 2, "Cm"), text: chordText(MENOR_MEL_DESC), annotations: romans(["i", "VII", "VI", "v", "iv", "III", "ii°", "i"]) },
  "cuatro-tipos": { setup: setup("Los cuatro tipos de acordes de quinta", 4), text: "voz melody\ncompas 1\n[C4 E4 G4] entera\ncompas 2\n[C4 Eb4 G4] entera\ncompas 3\n[C4 Eb4 Gb4] entera\ncompas 4\n[C4 E4 G#4] entera",
    annotations: [{ measure: 1, beat: 1, text: "Mayor", kind: "text" }, { measure: 2, beat: 1, text: "menor", kind: "text" }, { measure: 3, beat: 1, text: "disminuido", kind: "text" }, { measure: 4, beat: 1, text: "aumentado", kind: "text" }] },
};

const stills = [];
const add = still => { stills.push({ duration: 5, ...still }); };
const chords = (project, k, extra = {}) => ({ project, measures: [1, 2], showCiphers: false, reveal: reveal(k), ...extra });

// --- Introducción ---
add({ id: "titulo", kind: "title", heading: "Acordes de quinta", caption: "Lección 4 · Curso de Armonía · Storm Studios Learning",
  duration: 12 });
add({ id: "escalas-basicas", kind: "title", heading: "Las escalas básicas", caption: "Mayor natural · menor natural · menor armónica · menor melódica" });
add({ id: "intro-mayor-arm", project: "escala-mayor-arm", heading: "Una escala más: Do mayor armónica", caption: "La mayor natural con el sexto grado descendido", marks: [{ measure: 2, beat: 2, color: "rose", label: "La♭" }] });
add({ id: "intro-segunda-aum", project: "escala-mayor-arm", heading: "Segunda aumentada", caption: "La♭ – Si: el intervalo característico de la menor armónica", highlights: [{ measure: 2, beat: 2, endBeat: 4, color: "violet", label: "2ª aum" }] });
add({ id: "intro-escuchar", project: "escala-mayor-arm", heading: "Do mayor armónica", cursor: { measure: 1, beat: 1 }, audio: true });
add({ id: "cinco-escalas", kind: "title", heading: "Cinco escalas", caption: "Mayor natural · mayor armónica · menor natural · menor armónica · menor melódica" });
add({ id: "que-es-acorde", kind: "title", heading: "¿Qué es un acorde?", caption: "Toda simultaneidad de sonidos diferentes, dos o más.",
  duration: 8 });
add({ id: "ejemplos", project: "ejemplos", heading: "Ejemplos de acordes", caption: "Dos, tres o más sonidos diferentes al mismo tiempo",
  duration: 5 });
add({ id: "armonia", kind: "title", heading: "La armonía", caption: "Estructura interválica de los acordes y leyes de su enlace",
  duration: 10 });
add({ id: "armonias", kind: "title", heading: "Armonías, en plural", caption: "Época · género · corriente estilística · compositor",
  duration: 11 });
add({ id: "construccion", kind: "title", heading: "Construcción de acordes", caption: "Fundamental + terceras superpuestas",
  duration: 15 });
add({ id: "plan", kind: "title", heading: "Acordes de quinta", caption: "Dos terceras sobre cada grado de las escalas básicas en Do",
  duration: 13 });

// --- Do mayor natural ---
add({ id: "escala-mayor", project: "escala-mayor", heading: "Do mayor natural", caption: "Cada nota puede ser fundamental de un acorde",
  duration: 10 });
add({ id: "do-fundamental", ...chords("fundamental", 1), heading: "Sobre Do", marks: [{ measure: 1, beat: 1, color: "amber", label: "fundamental" }],
  duration: 3 });
add({ id: "do-tercera", ...chords("tercera", 1), heading: "Sobre Do", highlights: [at(1, "cyan", "3ª")],
  duration: 3 });
add({ id: "do-quinta", ...chords("mayor", 1), heading: "Do · Mi · Sol", highlights: [at(1, "amber", "3ª + 3ª")],
  duration: 5 });
add({ id: "acorde-de-quinta", ...chords("mayor", 1), heading: "Acorde de quinta o tríada", caption: "Mi es la tercera y Sol es la quinta de Do",
  highlights: [at(1, "amber", "3ª y 5ª")],
  duration: 13, audio: true });
add({ id: "sobre-re", ...chords("mayor", 2), heading: "Sobre Re", highlights: [at(2, "amber", "Re · Fa · La")],
  duration: 9 });
for (const [k, heading] of [
  [3, "Sobre Mi"], [4, "Sobre Fa"], [5, "Sobre Sol"],
  [6, "Sobre La"], [7, "Sobre Si"],
]) add({ id: `sobre-${heading.split(" ")[1].toLowerCase()}`, ...chords("mayor", k), heading, highlights: [at(k, "amber")], duration: 3 });
add({ id: "mayor-escuchar", ...chords("mayor", 8), heading: "Acordes de Do mayor natural", cursor: { measure: 1, beat: 1 },
  duration: 10, audio: true });
add({ id: "mayor-tipo-mayor", ...chords("mayor", 8), heading: "Acorde mayor", caption: "Tercera mayor y quinta justa", highlights: [at(1, "amber", "3M + 5J")],
  duration: 13 });
add({ id: "mayor-tipo-menor", ...chords("mayor", 8), heading: "Acorde menor", caption: "Tercera menor y quinta justa", highlights: [at(2, "cyan", "3m + 5J")],
  duration: 6 });
add({ id: "mayor-tipo-disminuido", ...chords("mayor", 8), heading: "Acorde disminuido", caption: "Tercera menor y quinta disminuida", highlights: [at(7, "rose", "3m + 5dis")],
  duration: 7 });
add({ id: "grados", ...chords("mayor", 8), showCiphers: true, heading: "Cada acorde es un grado", highlights: [at(1, "amber", "primer grado"), at(6, "cyan", "sexto grado")],
  duration: 11 });
add({ id: "mayor-resumen", ...chords("mayor", 8), showCiphers: true, heading: "Do mayor natural", caption: "I mayor · ii menor · iii menor · IV mayor · V mayor · vi menor · vii° disminuido",
  duration: 14 });

// --- Do mayor armónica ---
add({ id: "escala-mayor-arm", project: "escala-mayor-arm", heading: "Do mayor armónica", caption: "El sexto grado desciende: La bemol",
  marks: [{ measure: 2, beat: 2, color: "rose", label: "La♭" }],
  duration: 17 });
add({ id: "arm-1", ...chords("mayor-arm", 1), heading: "I · Do Mi Sol", highlights: [at(1, "green", "sin cambio")],
  duration: 5 });
add({ id: "arm-2", ...chords("mayor-arm", 2), heading: "ii° · Re Fa La♭", highlights: [at(2, "rose", "disminuido")],
  duration: 7 });
add({ id: "arm-3", ...chords("mayor-arm", 3), heading: "iii · Mi Sol Si", highlights: [at(3, "green", "menor")],
  duration: 5 });
add({ id: "arm-4", ...chords("mayor-arm", 4), heading: "iv · Fa La♭ Do", highlights: [at(4, "rose", "ahora menor")],
  duration: 5 });
add({ id: "arm-5", ...chords("mayor-arm", 5), heading: "V · Sol Si Re", highlights: [at(5, "green", "mayor")],
  duration: 4 });
add({ id: "arm-6", ...chords("mayor-arm", 6), heading: "VI+ · La♭ Do Mi", caption: "Tercera mayor y quinta aumentada", highlights: [at(6, "violet", "aumentado")],
  duration: 13 });
add({ id: "arm-7", ...chords("mayor-arm", 7), heading: "vii° · Si Re Fa", highlights: [at(7, "green", "disminuido")],
  duration: 4 });
add({ id: "arm-escuchar", ...chords("mayor-arm", 8), showCiphers: true, heading: "Acordes de Do mayor armónica", cursor: { measure: 1, beat: 1 },
  duration: 10, audio: true });
add({ id: "arm-cambios", ...chords("mayor-arm", 8), showCiphers: true, heading: "Cambió una nota, cambiaron tres acordes",
  highlights: [at(2, "rose"), at(4, "rose"), at(6, "rose")],
  duration: 6 });

// --- Do menor natural ---
add({ id: "escala-menor-nat", project: "escala-menor-nat", heading: "Do menor natural", caption: "Do · Re · Mi♭ · Fa · Sol · La♭ · Si♭ · Do",
  marks: [{ measure: 1, beat: 3, color: "violet" }, { measure: 2, beat: 2, color: "violet" }, { measure: 2, beat: 3, color: "violet" }],
  duration: 11 });
for (const [k, heading, color, label] of [
  [1, "i · Do Mi♭ Sol", "cyan", "menor"],
  [2, "ii° · Re Fa La♭", "rose", "disminuido"],
  [3, "III · Mi♭ Sol Si♭", "amber", "mayor"],
  [4, "iv · Fa La♭ Do", "cyan", "menor"],
  [5, "v · Sol Si♭ Re", "cyan", "menor"],
  [6, "VI · La♭ Do Mi♭", "amber", "mayor"],
  [7, "VII · Si♭ Re Fa", "amber", "mayor"],
]) add({ id: `nat-${k}`, ...chords("menor-nat", k), heading, highlights: [at(k, color, label)], duration: 5 });
add({ id: "nat-escuchar", ...chords("menor-nat", 8), showCiphers: true, heading: "Acordes de Do menor natural", cursor: { measure: 1, beat: 1 },
  duration: 10, audio: true });

// --- Do menor armónica ---
add({ id: "escala-menor-arm", project: "escala-menor-arm", heading: "Do menor armónica", caption: "El séptimo grado sube: Si♭ → Si",
  marks: [{ measure: 2, beat: 3, color: "rose", label: "Si♮" }],
  duration: 15 });
add({ id: "marm-3", ...chords("menor-arm", 8), heading: "III+ · Mi♭ Sol Si", highlights: [at(3, "violet", "aumentado")],
  duration: 9 });
add({ id: "marm-5", ...chords("menor-arm", 8), heading: "V · Sol Si Re", highlights: [at(5, "amber", "mayor")],
  duration: 8 });
add({ id: "marm-7", ...chords("menor-arm", 8), heading: "vii° · Si Re Fa", highlights: [at(7, "rose", "disminuido")],
  duration: 7 });
add({ id: "marm-resumen", ...chords("menor-arm", 8), showCiphers: true, heading: "Do menor armónica", caption: "i · ii° · III+ · iv · V · VI · vii°", cursor: { measure: 1, beat: 1 },
  duration: 18, audio: true });

// --- Do menor melódica ---
add({ id: "escala-menor-mel", project: "escala-menor-mel", heading: "Do menor melódica ascendente", caption: "También sube el sexto grado: La♭ → La",
  marks: [{ measure: 2, beat: 2, color: "rose", label: "La♮" }, { measure: 2, beat: 3, color: "rose", label: "Si♮" }],
  duration: 13 });
add({ id: "mel-2", ...chords("menor-mel", 8), heading: "ii · Re Fa La", highlights: [at(2, "cyan", "menor")],
  duration: 8 });
add({ id: "mel-4", ...chords("menor-mel", 8), heading: "IV · Fa La Do", highlights: [at(4, "amber", "mayor")],
  duration: 4 });
add({ id: "mel-6", ...chords("menor-mel", 8), heading: "vi° · La Do Mi♭", highlights: [at(6, "rose", "disminuido")],
  duration: 7 });
add({ id: "mel-resumen", ...chords("menor-mel", 8), showCiphers: true, heading: "Do menor melódica ascendente", caption: "i · ii · III+ · IV · V · vi° · vii°", cursor: { measure: 1, beat: 1 },
  duration: 16, audio: true });
add({ id: "mel-descenso", project: "menor-mel-desc", measures: [1, 2], showCiphers: true, heading: "Al descender: menor natural", caption: "Recuperamos Si♭ y La♭",
  highlights: [at(2, "violet", "Si♭"), at(3, "violet", "La♭")],
  duration: 16, audio: true });

// --- Recapitulación y tarea ---
add({ id: "cuatro-tipos", project: "cuatro-tipos", heading: "Los cuatro tipos de acordes de quinta", showCiphers: true,
  highlights: [
    { measure: 1, beat: 1, endBeat: 5, color: "amber", label: "3M + 5J" }, { measure: 2, beat: 1, endBeat: 5, color: "cyan", label: "3m + 5J" },
    { measure: 3, beat: 1, endBeat: 5, color: "rose", label: "3m + 5dis" }, { measure: 4, beat: 1, endBeat: 5, color: "violet", label: "3M + 5aum" },
  ],
  duration: 17, audio: true });
add({ id: "regla", kind: "title", heading: "Cada grado, una fundamental", caption: "Superponemos terceras respetando las notas de la escala",
  duration: 16 });
add({ id: "tarea", kind: "title", heading: "Tu tarea", caption: "Un solo archivo MIDI",
  duration: 17 });
add({ id: "tarea-tonicas", kind: "title", heading: "Doce tónicas", caption: "Do · Do♯ · Re · Mi♭ · Mi · Fa · Fa♯ · Sol · La♭ · La · Si♭ · Si" });
add({ id: "tarea-series", kind: "title", heading: "En cada tónica", caption: "Mayor natural · mayor armónica · menor natural · menor armónica · menor melódica ascendente y descendente" });
add({ id: "tarea-maestro", kind: "title", heading: "Maestro Virtual", caption: "Solo la fundamental, su tercera y su quinta" });
add({ id: "despedida", kind: "title", heading: "Te veo en la próxima lección", caption: "Lección 4 · Acordes de quinta", duration: 5 });
add({ id: "suerte", kind: "title", heading: "¡Suerte!", duration: 2 });

const script = "content/storyboards/es/05-leccion-4.guion-v2.txt";
const paragraphs = readFileSync(script, "utf8").trim().split(/\r?\n\s*\r?\n/).map(p => p.trim());
if (paragraphs.length !== 128) throw new Error(`Expected 128 Spanish paragraphs, got ${paragraphs.length}`);
const ranges = {
  "titulo": [1, 2],
  "que-es-acorde": [12, 13],
  "ejemplos": [14, 14],
  "armonia": [15, 15],
  "armonias": [16, 16],
  "construccion": [17, 19],
  "plan": [20, 21],
  "escala-mayor": [22, 23],
  "do-fundamental": [24, 24],
  "do-tercera": [24, 24],
  "do-quinta": [24, 25],
  "acorde-de-quinta": [26, 29],
  "sobre-re": [30, 32],
  "sobre-mi": [33, 33],
  "sobre-fa": [34, 34],
  "sobre-sol": [35, 35],
  "sobre-la": [36, 36],
  "sobre-si": [37, 37],
  "mayor-escuchar": [38, 38],
  "mayor-tipo-mayor": [39, 41],
  "mayor-tipo-menor": [42, 43],
  "mayor-tipo-disminuido": [44, 45],
  "grados": [46, 47],
  "mayor-resumen": [48, 50],
  "escala-mayor-arm": [51, 54],
  "arm-1": [55, 56],
  "arm-2": [57, 57],
  "arm-3": [58, 58],
  "arm-4": [59, 59],
  "arm-5": [60, 60],
  "arm-6": [61, 63],
  "arm-7": [64, 64],
  "arm-escuchar": [65, 65],
  "arm-cambios": [66, 66],
  "escala-menor-nat": [67, 68],
  "nat-1": [69, 70],
  "nat-2": [71, 72],
  "nat-3": [73, 74],
  "nat-4": [75, 76],
  "nat-5": [77, 78],
  "nat-6": [79, 80],
  "nat-7": [81, 82],
  "nat-escuchar": [83, 83],
  "escala-menor-arm": [84, 87],
  "marm-3": [88, 89],
  "marm-5": [90, 92],
  "marm-7": [93, 94],
  "marm-resumen": [95, 96],
  "escala-menor-mel": [97, 99],
  "mel-2": [100, 102],
  "mel-4": [103, 104],
  "mel-6": [105, 106],
  "mel-resumen": [107, 108],
  "mel-descenso": [109, 111],
  "cuatro-tipos": [112, 116],
  "regla": [117, 118],
  "tarea": [119, 120],
  "tarea-tonicas": [121, 121],
  "tarea-series": [122, 123],
  "tarea-maestro": [124, 125],
  "despedida": [126, 127],
  "suerte": [128, 128],
  "escalas-basicas": [3, 4],
  "intro-mayor-arm": [5, 6],
  "intro-segunda-aum": [7, 8],
  "intro-escuchar": [9, 9],
  "cinco-escalas": [10, 11],
};
// Clip 24 names root, third and fifth while the score reveals them in three steps.
const parts = /^(.*?\.)\s*(.*?,)\s*(.*)$/.exec(paragraphs[23]);
if (!parts) throw new Error("Spanish clip 24 changed; review the three reveals");
for (const still of stills) {
  const [start, end] = ranges[still.id];
  still.narration = paragraphs.slice(start - 1, end).join(" ");
  if (still.id === "do-fundamental") still.narration = parts[1];
  if (still.id === "do-tercera") still.narration = parts[2];
  if (still.id === "do-quinta") still.narration = `${parts[3]} ${paragraphs[24]}`;
}

const storyboard = {
  version: 1, lesson: "05-leccion-4", locale: "es", title: "Lección 4 — Acordes de quinta",
  source: "content/storyboards/es/05-leccion-4.guion-v2.txt",
  format: { aspect: "16:9", width: 1920, theme: "storm" }, projects, stills,
};
for (const s of stills) if (s.reveal === undefined) delete s.reveal;
writeFileSync(process.argv[2] ?? "content/storyboards/es/05-leccion-4.json", JSON.stringify(storyboard, null, 2) + "\n");
console.log(stills.length, "stills");
