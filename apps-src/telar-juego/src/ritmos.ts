// Los ejercicios de cada nivel. Salen de las etapas de Lectura Rítmica (1 a 4 para el nivel 1; 5 y 6 para el 2; los dieciseisavos, para el 3), con
// patrones propios. El orden sigue un principio: pocos puntos firmes, una sola novedad por ejercicio, todo lo demás ya
// visto, y al final la mezcla. Cada patrón tiene cuatro compases y se queda hasta juntar 16 compases
// correctos; el primero, que solo presenta el pulso, pide 8.
import { duracionDe, esSilencio, leerPatron, PULSO, tiemposDe, type Compas, type Figura } from "@ritmo/tipos";

export type Bi = [string, string];
/** Compases correctos que hacen falta para cambiar de patrón, si el ejercicio no pide otra cosa. */
const META = 16;
export interface Suceso { en: number; dur: number; fig: Figura; suena: boolean; /** Le sigue un silencio, aunque sea en otro compás: se sostiene hasta ahí y se suelta a tiempo. */ corta: boolean }
export interface Ejercicio { nombre: Bi; nuevo: Bi; compas: Compas; tiempos: number; compases: Suceso[][]; /** Compases correctos para pasar al siguiente. */ meta: number; /** Tiempos que suenan en esos compases: cada uno teje un cuarto de pasada. */ pulsos: number }
export interface Nivel { nombre: Bi; lema: Bi; /** Pulso a velocidad media y lo que cambian Lento, Medio y Rápido. Cada nivel el suyo: los dieciseisavos no caben al pulso de los octavos. */ bpm: number; vels: [number, number, number]; ejercicios: Ejercicio[]; fin: Bi }

function ej(compas: Compas, texto: string, nombre: Bi, nuevo: Bi, meta = META): Ejercicio {
  const tiempos = tiemposDe(compas);
  const compases = leerPatron(compas, texto).compases.map((c) => { let t = 0; const s = c.map((e): Suceso => { const dur = duracionDe(e.figura) / PULSO, x = { en: t, dur, fig: e.figura, suena: !esSilencio(e.figura), corta: false }; t += dur; return x; }); if (t !== tiempos) throw new Error(`Compás mal medido: ${texto}`); return s; });
  const fila = compases.flat(); fila.forEach((x, i) => { x.corta = x.suena && !fila[(i + 1) % fila.length].suena; });
  return { nombre, nuevo, compas, tiempos, compases, meta, pulsos: (meta / compases.length) * compases.flat().reduce((s, x) => s + (x.suena ? x.dur : 0), 0) };
}

export const NIVEL: Nivel[] = [
  { nombre: ["Cuartos, mitades y enteras", "Quarters, halves and wholes"], lema: ["24 ejercicios, una sola figura", "24 exercises, one great design"], bpm: 76, vels: [0.84, 1, 1.26], ejercicios: [
    ej("4/4", "q q q q | q q q q | q q q q | q q q q", ["El pulso", "The beat"], ["Un toque por tiempo. Cada cuarto teje un cuarto de la tela", "One tap per beat. Each quarter weaves a quarter of the cloth"], 8),
    ej("4/4", "h h | q q q q | h q q | q q h", ["La mitad", "The half note"], ["No es un golpe: mantén presionado dos tiempos, hasta media tela", "Not just a tap: keep holding for two beats, half the cloth"]),
    ej("4/4", "q h q | h h | q q h | h q q", ["La mitad se mueve", "The half note moves"], ["Ahora también puede empezar en el dos", "Now it can also start on beat two"]),
    ej("4/4", "w | q q q q | w | h h", ["La entera", "The whole note"], ["Mantén presionado cuatro tiempos: el hilo cruza la tela entera", "Keep holding for four beats: the thread crosses the whole cloth"]),
    ej("4/4", "w | h h | h h | w", ["Notas largas", "Long notes"], ["Nada de cuartos: cuenta por dentro mientras sostienes", "No quarters here: count inside while you hold"]),
    ej("4/4", "q q h | w | h q q | q q q q", ["Las tres juntas", "All three together"], ["Nada nuevo: lee antes de tocar", "Nothing new: read ahead before you play"]),
    ej("4/4", "h q q | q h q | w | q q h", ["Leer adelante", "Reading ahead"], ["Mientras suena una nota larga, mira la que sigue", "While a long note sounds, look at the next one"]),
    ej("4/4", "q q q qr | q q q q | q qr q qr | q q h", ["Silencio de cuarto", "Quarter rest"], ["Sostén la nota de antes y suelta justo en el silencio", "Hold the note before it and let go right on the rest"]),
    ej("4/4", "q qr q q | q q q qr | h q qr | q q h", ["Un hueco en medio", "A gap in the middle"], ["Después del silencio vuelves a entrar a tiempo", "After the rest, come back in on time"]),
    ej("4/4", "qr q q q | q q qr q | h q qr | q q q q", ["El silencio se mueve", "The rest moves"], ["Ahora puede caer en cualquier tiempo, también en el uno", "Now it can fall on any beat, even beat one"]),
    ej("4/4", "qr q h | qr q q q | q qr h | w", ["Empezar callado", "Starting in silence"], ["Siente el uno aunque no lo toques", "Feel beat one even when you don't play it"]),
    ej("4/4", "h hr | q q h | hr q q | w", ["Silencio de mitad", "Half rest"], ["Dos tiempos callados. Suelta y sigue contando", "Two silent beats. Let go and keep counting"]),
    ej("4/4", "q q hr | hr h | h q q | hr q q", ["Mitades que callan", "Silent halves"], ["El mismo silencio, al principio y al final del compás", "The same rest, at the start and at the end of the measure"]),
    ej("4/4", "h q qr | q q hr | q q q q | w", ["Uno o dos tiempos", "One beat or two"], ["Fíjate cuál silencio es: el de cuarto o el de mitad", "Check which rest it is: a quarter or a half"]),
    ej("4/4", "w | wr | q q h | h hr", ["Silencio de entera", "Whole rest"], ["Todo el compás callado: el telar espera contigo", "A whole silent measure: the loom waits with you"]),
    ej("4/4", "q q q q | wr | h h | wr", ["Contar sin tocar", "Counting without playing"], ["Un compás suena y otro calla. El pulso sigue en ti", "One measure sounds, the next is silent. Keep the beat inside"]),
    ej("4/4", "q h qr | w | q q h | q qr q q", ["Repaso", "Review"], ["Todo lo de cuatro por cuatro, mezclado", "Everything in four-four time, mixed"]),
    ej("3/4", "q q q | h q | q q q | hd", ["Tres por cuatro", "Three-four time"], ["Tres tiempos por compás. La mitad con punto se sostiene los tres", "Three beats per measure. Hold the dotted half for all three"]),
    ej("3/4", "q h | q q q | h q | hd", ["Del uno al dos", "From one to two"], ["La mitad empieza en el dos y llena el compás", "The half note starts on beat two and fills the measure"]),
    ej("3/4", "hd | q qr q | h q | q q qr", ["Tres por cuatro con silencios", "Three-four with rests"], ["Lo mismo, con aire en medio", "The same, with air in between"]),
    ej("3/4", "qr q q | h qr | q h | hd", ["El uno callado", "A silent beat one"], ["El primer tiempo se siente; entras en el dos", "You feel beat one and come in on two"]),
    ej("2/4", "q q | h | q q | q qr", ["Dos por cuatro", "Two-four time"], ["Dos tiempos por compás. Aquí la mitad lo llena", "Two beats per measure. Here a half note fills it"]),
    ej("2/4", "q qr | qr q | h | q q", ["Dos por cuatro con silencios", "Two-four with rests"], ["El silencio cambia de lugar de un compás a otro", "The rest changes place from one measure to the next"]),
    ej("4/4", "h q q | q qr q q | w | qr q h", ["Todo junto", "Everything together"], ["El último. Con esto se cierra la figura", "The last one. It completes the design"]),
  ], fin: ["Empezó en una orilla de perlas y tu lectura la llevó por el agua, la caravana y las aves reales hasta el simurgh.", "It began as a border of pearls, and your reading carried it through the water, past the caravan and the royal birds, up to the simurgh."] },
  { nombre: ["Octavos", "Eighth notes"], lema: ["24 ejercicios, otra figura", "24 exercises, another design"], bpm: 72, vels: [0.84, 1, 1.26], ejercicios: [
    ej("4/4", "q q q q | 8 8 8 8 8 8 8 8 | q q q q | 8 8 8 8 8 8 8 8", ["Octavos", "Eighth notes"], ["Dos toques iguales por tiempo: uno y, dos y", "Two equal taps per beat: one and, two and"]),
    ej("4/4", "q q q 8 8 | q q q q | 8 8 q q q | q q q q", ["Un tiempo partido", "One split beat"], ["Solo un tiempo se parte en dos; los demás no cambian", "Only one beat splits in two; the others stay the same"]),
    ej("4/4", "q 8 8 q 8 8 | q q 8 8 q | 8 8 q 8 8 q | q 8 8 q q", ["Cuartos y octavos", "Quarters and eighths"], ["El pulso no cambia: solo se parte", "The beat doesn't change: it only splits"]),
    ej("4/4", "q 8 8 q q | 8 8 q q 8 8 | q q 8 8 8 8 | q q q q", ["Dónde se parte", "Where it splits"], ["Busca el par antes de llegar a él", "Find the pair before you reach it"]),
    ej("4/4", "h 8 8 q | 8 8 8 8 h | q 8 8 h | w", ["Con notas largas", "With long notes"], ["Mantén presionada la nota larga y sigue contando por dentro", "Keep holding the long note and count inside"]),
    ej("4/4", "h 8 8 8 8 | 8 8 h q | w | 8 8 8 8 q q", ["De largo a corto", "From long to short"], ["La mitad también cae en el dos", "The half note also falls on beat two"]),
    ej("4/4", "8 8 q qr q | q 8 8 q qr | qr 8 8 q q | 8 8 8 8 h", ["Con silencios", "With rests"], ["Sostén la nota de antes y suelta justo en el silencio", "Hold the note before it and let go right on the rest"]),
    ej("4/4", "qr 8 8 qr 8 8 | 8 8 qr q q | q q qr 8 8 | h h", ["Callar y entrar", "Rest and come in"], ["Después del silencio, dos toques parejos", "After the rest, two even taps"]),
    ej("4/4", "8 8 q hr | hr 8 8 q | 8 8 8 8 hr | h 8 8 q", ["Silencio de mitad", "Half rest"], ["Dos tiempos callados y vuelves a entrar", "Two silent beats, then come back in"]),
    ej("4/4", "h hr | 8 8 8 8 hr | hr q 8 8 | w", ["Sonar y esperar", "Play and wait"], ["Medio compás suena y medio calla", "Half the measure sounds, half is silent"]),
    ej("4/4", "8 8 q 8 8 q | wr | q 8 8 hr | w", ["Un compás callado", "A silent measure"], ["El pulso sigue en ti hasta volver a entrar", "Keep the beat inside until you come back in"]),
    ej("3/4", "q 8 8 q | 8 8 q q | h 8 8 | hd", ["Tres por cuatro", "Three-four time"], ["Tres tiempos por compás", "Three beats per measure"]),
    ej("3/4", "8 8 8 8 q | q 8 8 8 8 | 8 8 h | hd", ["Cuatro seguidos", "Four in a row"], ["Dos pares juntos, sin correr", "Two pairs together, without rushing"]),
    ej("3/4", "q qr 8 8 | 8 8 q qr | qr 8 8 q | h qr", ["Tres por cuatro con silencios", "Three-four with rests"], ["El silencio pasa por los tres tiempos", "The rest moves through all three beats"]),
    ej("2/4", "8 8 q | q 8 8 | 8 8 8 8 | h", ["Dos por cuatro", "Two-four time"], ["Dos tiempos por compás", "Two beats per measure"]),
    ej("2/4", "8 8 qr | qr 8 8 | q 8 8 | h", ["Dos por cuatro con silencios", "Two-four with rests"], ["El par antes o después del silencio", "The pair before or after the rest"]),
    ej("4/4", "q 8r 8 q q | q q q q | q q q 8r 8 | h h", ["Tocar en el «y»", "Playing on the “and”"], ["El tiempo se calla y tocas a la mitad", "The beat stays silent and you tap halfway through"]),
    ej("4/4", "q 8r 8 q 8r 8 | q q 8 8 q | 8r 8 q 8r 8 q | h q q", ["Contratiempo", "Offbeats"], ["Ahora también en el uno", "Now on beat one too"]),
    ej("4/4", "8 8 8 8 qr q | q 8 8 q 8 8 | qr q 8 8 q | h qr q", ["Un respiro", "A breather"], ["Nada nuevo: afirma lo que ya lees", "Nothing new: firm up what you can already read"]),
    ej("4/4", "8r 8 8r 8 q q | q 8 8 8r 8 q | 8 8 q 8r 8 qr | h h", ["Más contratiempo", "More offbeats"], ["Dos seguidos. Apóyate en el pandero", "Two in a row. Lean on the drum"]),
    ej("4/4", "8r 8 qr 8r 8 q | q 8r 8 hr | 8 8 8r 8 q qr | w", ["Entre silencios", "Between rests"], ["Un solo toque suelto: cuenta todo el tiempo", "A single tap on its own: count all the way through"]),
    ej("3/4", "q 8r 8 q | 8r 8 q q | q 8r 8 8r 8 | hd", ["Contratiempo en tres", "Offbeats in three"], ["El «y» de cada tiempo, en tres por cuatro", "The “and” of each beat, in three-four"]),
    ej("2/4", "q 8r 8 | 8 8 q | 8r 8 q | h", ["Contratiempo en dos", "Offbeats in two"], ["Compases cortos: lee uno adelante", "Short measures: read one ahead"]),
    ej("4/4", "q 8 8 8r 8 q | 8 8 q h | 8r 8 q 8 8 q | w", ["Todo junto", "Everything together"], ["El último. Con esto se cierra la figura", "The last one. It completes the design"]),
  ], fin: ["Con octavos el hilo cambia más seguido, y por eso caben la caravana de estrellas y el gran medallón.", "With eighths the thread turns more often, and that makes room for the star caravan and the great medallion."] },
  { nombre: ["Dieciseisavos", "Sixteenth notes"], lema: ["24 ejercicios, pulso más lento", "24 exercises, a slower beat"], bpm: 50, vels: [0.8, 1, 1.24], ejercicios: [
    ej("4/4", "q q 16 16 16 16 q | q q q q | q 16 16 16 16 q q | h h", ["Dieciseisavos", "Sixteenth notes"], ["Cuatro toques iguales por tiempo, sin correr", "Four even taps per beat, without rushing"]),
    ej("2/4", "8 8 q | 16 16 16 16 q | 8 8 16 16 16 16 | h", ["De dos a cuatro", "From two to four"], ["El tiempo dura lo mismo: solo caben más toques", "The beat stays the same: it just holds more taps"]),
    ej("3/4", "16 16 16 16 q 8 8 | q 16 16 16 16 q | 8 8 16 16 16 16 q | hd", ["Dónde se parte", "Where it splits"], ["Busca los cuatro antes de llegar a ellos", "Find the group of four before you reach it"]),
    ej("4/4", "16 16 16 16 16 16 16 16 q q | q 16 16 16 16 16 16 16 16 q | 8 8 8 8 16 16 16 16 q | h h", ["Ocho seguidos", "Eight in a row"], ["Dos tiempos llenos. Apóyate en el primero de cada cuatro", "Two full beats. Lean on the first of each group"]),
    ej("4/4", "8 16 16 q 8 16 16 q | q 8 16 16 q q | 8 16 16 8 16 16 q q | h h", ["Largo y dos cortos", "One long, two short"], ["Un octavo y dos dieciseisavos: los cortos van al final", "An eighth and two sixteenths: the short ones come last"]),
    ej("2/4", "8 16 16 8 8 | 16 16 16 16 q | 8 16 16 16 16 16 16 | h", ["Comparar", "Comparing"], ["Nada nuevo: cuenta cuántos toques trae cada tiempo", "Nothing new: count how many taps each beat holds"]),
    ej("4/4", "16 16 8 q 16 16 8 q | q 16 16 8 q q | 16 16 8 16 16 8 q q | h h", ["Dos cortos y largo", "Two short, one long"], ["Ahora los cortos van al principio", "Now the short ones come first"]),
    ej("2/4", "8 16 16 16 16 8 | q q | 16 16 8 8 16 16 | h", ["Al derecho y al revés", "Forward and backward"], ["Mira de qué lado está la barra doble", "See which side the double beam is on"]),
    ej("4/4", "16 16 16 16 qr 16 16 16 16 q | q 8 16 16 qr q | 16 16 8 qr q q | h hr", ["Con silencios", "With rests"], ["Sostén la última nota y suelta justo en el silencio", "Hold the last note and let go right on the rest"]),
    ej("4/4", "8d 16 q 8d 16 q | q 8d 16 q q | 8d 16 8d 16 q q | h h", ["El galope", "The gallop"], ["Octavo con punto y dieciseisavo: el corto se pega al tiempo que sigue", "Dotted eighth and sixteenth: the short note leans into the next beat"]),
    ej("2/4", "8d 16 8 8 | 8d 16 q | 16 16 16 16 8d 16 | h", ["Galope y trote", "Gallop and trot"], ["Compara el galope con dos octavos parejos", "Compare the gallop with two even eighths"]),
    ej("3/4", "16 16 16 16 q q | q 8 16 16 q | 16 16 8 q q | hd", ["Tres por cuatro", "Three-four time"], ["Tres tiempos por compás", "Three beats per measure"]),
    ej("3/4", "8d 16 8d 16 q | q 16 16 16 16 8 8 | 8 16 16 16 16 8 q | h q", ["Mezcla en tres", "A mix in three"], ["Lee el tiempo completo, no nota por nota", "Read the whole beat, not note by note"]),
    ej("3/4", "16 16 16 16 qr q | q 8d 16 qr | qr 8 16 16 q | hd", ["Tres por cuatro con silencios", "Three-four with rests"], ["El silencio pasa por los tres tiempos", "The rest moves through all three beats"]),
    ej("2/4", "16 16 16 16 q | q 16 16 8 | 8 16 16 8 8 | h", ["Dos por cuatro", "Two-four time"], ["Compases cortos: lee uno adelante", "Short measures: read one ahead"]),
    ej("2/4", "16 16 8 8d 16 | 16 16 16 16 q | 8 16 16 8d 16 | h", ["Sin descanso", "No breaks"], ["Cada tiempo es distinto del anterior", "Every beat is different from the last"]),
    ej("4/4", "16 8 16 q 16 8 16 q | q 16 8 16 q q | 16 8 16 16 8 16 q q | h h", ["La síncopa", "Syncopation"], ["Corto, largo, corto: el largo suena entre los tiempos", "Short, long, short: the long one sounds between the beats"]),
    ej("2/4", "16 8 16 8 8 | 16 16 16 16 q | 8 16 16 16 8 16 | h", ["Síncopa y pulso", "Syncopation and the beat"], ["Siente el tiempo aunque no caiga un toque en el «y»", "Feel the beat even with no tap on the “and”"]),
    ej("4/4", "8r 16 16 q q q | q 8r 16 16 q q | q q 8r 16 16 q | h h", ["Entrar a la mitad", "Coming in halfway"], ["Medio tiempo callado y dos toques rápidos", "Half a beat of silence, then two quick taps"]),
    ej("4/4", "16 8d q 16 8d q | q 16 8d q q | 8d 16 16 8d q q | h h", ["El galope al revés", "The gallop, reversed"], ["El corto cae en el tiempo y el largo lo sigue", "The short note lands on the beat and the long one follows"]),
    ej("4/4", "16 16 16 16 q hr | q 16 16 8 qr q | hr 8 16 16 q | 8d 16 q qr q", ["Tocar y esperar", "Play and wait"], ["El pulso sigue en ti mientras el telar calla", "Keep the beat inside while the loom is silent"]),
    ej("4/4", "16r 16 16 16 q q q | q 16r 16 16 16 q q | q q q 16r 16 16 16 | q 16r 16 16 16 h", ["Callar el primero", "Skip the first"], ["Silencio de dieciseisavo: el tiempo suena solo en el pandero", "Sixteenth rest: only the drum plays the beat"]),
    ej("4/4", "8 16 16 16 16 8 8d 16 q | 16 8 16 8 8 16 16 16 16 q | q 8d 16 qr q | w", ["Repaso", "Review"], ["Todas las formas de partir un tiempo", "Every way to split a beat"]),
    ej("4/4", "16 16 16 16 8 16 16 16 16 8 q | 8d 16 16 8 16 q q | q 8r 16 16 16 8d q | w", ["Todo junto", "Everything together"], ["El último. Con esto se cierra la figura", "The last one. It completes the design"]),
  ], fin: ["Galopaste por la estepa y cruzaste la puerta de Samarcanda: adentro te esperaban los caballos alados.", "You galloped across the steppe and through the gate of Samarkand, where the winged horses were waiting."] },
];
/** Melodía en re dórico: cada nota a tiempo es la siguiente, así que solo suena completa si el telar avanza. */
export const MELODIA = [
  62, 65, 67, 69, 72, 69, 67, 69, 67, 65, 64, 65, 62, 62, 60, 62, 69, 72, 74, 72, 74, 76, 77, 74, 72, 69, 67, 72, 69, 67, 69, 69,
  74, 77, 76, 74, 72, 74, 72, 69, 67, 69, 72, 69, 67, 65, 64, 62, 62, 64, 65, 69, 67, 65, 64, 67, 65, 64, 62, 60, 62, 57, 62, 62,
];
