// Same visual sequence and music as ES, aligned to the English ElevenLabs script.
// Usage: node scripts/sequencer/generar-storyboard-leccion-4-en.mjs [script.guion-v2.txt]
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { validateAudioMap } from "./video-utils.mjs";
import { buildAudioMap } from "./mapa-audio.mjs";

const script = path.resolve(process.argv[2] ?? "content/storyboards/en/05-leccion-4.guion-v2.txt");
const paragraphs = (await readFile(script, "utf8")).trim().split(/\r?\n\s*\r?\n/).map(p => p.trim());
if (paragraphs.length !== 148) throw new Error(`Expected 148 English paragraphs, got ${paragraphs.length}`);
const board = JSON.parse(await readFile("content/storyboards/es/05-leccion-4.json", "utf8"));
board.locale = "en";
board.title = "Lesson 4 — Fifth Chords";
board.source = script.replaceAll("\\", "/");

const translations = {
  "Un solo archivo MIDI": "A single MIDI file",
  "Doce tónicas": "Twelve tonics",
  "Do · Do♯ · Re · Mi♭ · Mi · Fa · Fa♯ · Sol · La♭ · La · Si♭ · Si": "C · C♯ · D · E♭ · E · F · F♯ · G · A♭ · A · B♭ · B",
  "En cada tónica": "On each tonic",
  "Mayor natural · mayor armónica · menor natural · menor armónica · menor melódica ascendente y descendente": "Natural major · harmonic major · natural minor · harmonic minor · melodic minor ascending and descending",
  "Maestro Virtual": "Virtual Teacher",
  "Solo la fundamental, su tercera y su quinta": "Only the root, its third, and its fifth",

  "Las escalas básicas": "The basic scales",
  "Mayor natural · menor natural · menor armónica · menor melódica": "Natural major · natural minor · harmonic minor · melodic minor",
  "Una escala más: Do mayor armónica": "One more scale: C harmonic major",
  "La mayor natural con el sexto grado descendido": "The natural major with a lowered sixth degree",
  "Segunda aumentada": "Augmented second",
  "La♭ – Si: el intervalo característico de la menor armónica": "A♭ – B: the characteristic interval of the harmonic minor",
  "2ª aum": "A2",
  "Cinco escalas": "Five scales",
  "Mayor natural · mayor armónica · menor natural · menor armónica · menor melódica": "Natural major · harmonic major · natural minor · harmonic minor · melodic minor",

  "Acordes de quinta": "Fifth chords",
  "Lección 4 · Curso de Armonía · Storm Studios Learning": "Lesson 4 · Harmony Course · Storm Studios Learning",
  "¿Qué es un acorde?": "What is a chord?",
  "Toda simultaneidad de sonidos diferentes, dos o más.": "Two or more different notes sounding at the same time.",
  "Ejemplos de acordes": "Examples of chords",
  "Dos, tres o más sonidos diferentes al mismo tiempo": "Two, three or more different notes at the same time",
  "La armonía": "Harmony",
  "Estructura interválica de los acordes y leyes de su enlace": "The intervallic structure of chords and how they connect",
  "Armonías, en plural": "Harmonies, in the plural",
  "Época · género · corriente estilística · compositor": "Historical period · genre · musical style · composer",
  "Construcción de acordes": "Building chords",
  "Fundamental + terceras superpuestas": "Root + stacked thirds",
  "Dos terceras sobre cada grado de las escalas básicas en Do": "Two thirds on each degree of the basic scales in C",
  "Cada nota puede ser fundamental de un acorde": "Every note can be the root of a chord",
  "Acorde de quinta o tríada": "Fifth chord or triad",
  "Mi es la tercera y Sol es la quinta de Do": "E is the third and G is the fifth above C",
  "Acorde mayor": "Major chord",
  "Tercera mayor y quinta justa": "Major third and perfect fifth",
  "Acorde menor": "Minor chord",
  "Tercera menor y quinta justa": "Minor third and perfect fifth",
  "Acorde disminuido": "Diminished chord",
  "Tercera menor y quinta disminuida": "Minor third and diminished fifth",
  "Cada acorde es un grado": "A chord on each degree",
  "I mayor · ii menor · iii menor · IV mayor · V mayor · vi menor · vii° disminuido": "I major · ii minor · iii minor · IV major · V major · vi minor · vii° diminished",
  "El sexto grado desciende: La bemol": "The sixth degree is lowered: A-flat",
  "Tercera mayor y quinta aumentada": "Major third and augmented fifth",
  "Cambió una nota, cambiaron tres acordes": "One note changed, three chords changed",
  "El séptimo grado sube: Si♭ → Si": "The seventh degree is raised: B♭ → B",
  "También sube el sexto grado: La♭ → La": "The sixth degree is also raised: A♭ → A",
  "Al descender: menor natural": "Descending: natural minor",
  "Recuperamos Si♭ y La♭": "Return to B♭ and A♭",
  "Los cuatro tipos de acordes de quinta": "The four types of fifth chords",
  "Cada grado, una fundamental": "Each degree becomes a root",
  "Superponemos terceras respetando las notas de la escala": "Stack thirds using the notes of the scale",
  "Tu tarea": "Your assignment",
  "¡Suerte!": "Good luck!",
  "Te veo en la próxima lección": "See you in the next lesson",
  "Lección 4 · Acordes de quinta": "Lesson 4 · Fifth chords",
  "fundamental": "root", "3ª": "3rd", "3ª + 3ª": "3rd + 3rd", "3ª y 5ª": "3rd and 5th",
  "3M + 5J": "M3 + P5", "3m + 5J": "m3 + P5", "3m + 5dis": "m3 + dim5", "3M + 5aum": "M3 + aug5",
  "primer grado": "first degree", "sexto grado": "sixth degree",
  "sin cambio": "unchanged", "disminuido": "diminished", "menor": "minor", "ahora menor": "now minor", "mayor": "major", "aumentado": "augmented",
};
function translate(text) {
  if (!text) return text;
  if (translations[text]) return translations[text];
  return text
    .replaceAll("Acordes de ", "Chords of ").replaceAll("Acorde sobre ", "Chord on ").replaceAll("Sobre ", "On ")
    .replaceAll("mayor natural", "natural major").replaceAll("mayor armónica", "harmonic major")
    .replaceAll("menor natural", "natural minor").replaceAll("menor armónica", "harmonic minor")
    .replaceAll("menor melódica ascendente", "ascending melodic minor").replaceAll("menor melódica descendente", "descending melodic minor")
    .replace(/\b(Do|Re|Mi|Fa|Sol|La|Si)\b/g, note => ({ Do: "C", Re: "D", Mi: "E", Fa: "F", Sol: "G", La: "A", Si: "B" })[note]);
}
const annotationText = { Mayor: "Major", menor: "minor", disminuido: "diminished", aumentado: "augmented" };
for (const project of Object.values(board.projects)) {
  project.setup.title = translate(project.setup.title);
  for (const a of project.annotations ?? []) if (a.kind === "text") {
    if (!annotationText[a.text]) throw new Error(`Untranslated annotation: ${a.text}`);
    a.text = annotationText[a.text];
  }
}
for (const still of board.stills) {
  still.heading = translate(still.heading);
  if (still.caption) still.caption = translate(still.caption);
  for (const item of [...(still.highlights ?? []), ...(still.marks ?? [])]) if (item.label) item.label = translate(item.label);
}

// The English script separates degree lists into individual paragraphs.
// Clip 25 still spans the third and fifth reveals, so split its exact spoken text.
const ranges = [
  [1, 2],[3, 4],[5, 6],[7, 8],[9, 9],[10, 11],[12, 13],
  [14, 14],[15, 15],[16, 16],[17, 19],[20, 21],[22, 23],[24, 24],
  [25, 25],[25, 26],[27, 30],[31, 33],[34, 34],[35, 35],[36, 36],
  [37, 37],[38, 38],[39, 39],[40, 42],[43, 44],[45, 46],[47, 48],
  [49, 57],[58, 61],[62, 63],[64, 65],[66, 67],[68, 69],[70, 70],
  [71, 73],[74, 74],[75, 75],[76, 76],[77, 79],[80, 81],[82, 83],
  [84, 85],[86, 87],[88, 89],[90, 91],[92, 93],[94, 94],[95, 98],
  [99, 101],[102, 104],[105, 106],[107, 115],[116, 118],[119, 121],[122, 123],
  [124, 125],[126, 127],[128, 130],[131, 135],[136, 138],[139, 140],[141, 141],[142, 143],[144, 145],[146, 147],[148, 148],
];
if (ranges.length !== board.stills.length) throw new Error("Visual sequence length changed");
const thirdAndFifth = /^(.*?,)\s*(and a third above E is G\.)$/.exec(paragraphs[24]);
if (!thirdAndFifth) throw new Error("English clip 25 changed; review the two reveals");
board.stills.forEach((still, i) => {
  const [start, end] = ranges[i];
  still.narration = paragraphs.slice(start - 1, end).join(" ");
  if (still.id === "do-tercera") still.narration = thirdAndFifth[1];
  if (still.id === "do-quinta") still.narration = `${thirdAndFifth[2]} ${paragraphs[25]}`;
});
const map = {
  lesson: board.lesson,
  source: {
    directory: ".local-work/leccion-4-v2-audio-en",
    durations: ".local-work/leccion-4-v2-audio-en/Duraciones_Video_Secuenciador.txt", script: board.source,
    clipPattern: "{n}_Chapter_1.mp3", clips: paragraphs.length,
  },
  note: "English narration, same 66 visual steps and music as Spanish. Split clip 25 at the detected pause; partialText preserves the exact subtitles.",
  stills: buildAudioMap(board, paragraphs),
};
for (const entry of map.stills) {
  if (entry.id === "do-tercera") entry.partialText = { 25: thirdAndFifth[1] };
  if (entry.id === "do-quinta") entry.partialText = { 25: thirdAndFifth[2] };
}
validateAudioMap(board, map);
await mkdir("content/storyboards/en", { recursive: true });
await writeFile("content/storyboards/en/05-leccion-4.json", JSON.stringify(board, null, 2) + "\n");
await writeFile("content/storyboards/en/05-leccion-4.audio.json", JSON.stringify(map, null, 2) + "\n");
console.log(`English: ${board.stills.length} stills, ${paragraphs.length} clips; original music preserved.`);
