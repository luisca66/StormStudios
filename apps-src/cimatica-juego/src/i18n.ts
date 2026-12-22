export const lang: "es" | "en" = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "es";
const T: Record<string, [string, string]> = {
  title: ["Cimática", "Cymatics"], tagline: ["Cada grado tiene su figura. Escúchalo y la arena la dibuja.", "Every degree has its figure. Hear it and the sand will draw it."],
  key: ["Tonalidad", "Key"], timbre: ["Timbre", "Timbre"], speed: ["Tiempo para responder", "Time to answer"], degrees: ["Elige los grados que quieres practicar", "Choose the degrees you want to practice"], volume: ["Volumen", "Volume"], grains: ["Granos de arena", "Grains of sand"],
  FREE: ["Tiempo libre", "No time limit"], SLOW: ["Lento", "Slow"], NORMAL: ["Normal", "Normal"], FAST: ["Rápido", "Fast"], MASTER: ["Maestro", "Master"],
  Piano: ["Piano", "Piano"], Cello: ["Cello", "Cello"], Corno: ["Corno", "Horn"], Coro: ["Coro", "Choir"], Fagot: ["Fagot", "Bassoon"], Aleatorio: ["Aleatorio", "Random"],
  start: ["Comenzar", "Begin"], seals: ["Mis sellos", "My seals"], min2: ["Elige al menos dos grados.", "Choose at least two degrees."],
  noIVly: ["En A#m el IV lidio no tiene sample, así que no se preguntará.", "In A#m the Lydian IV has no sample, so it won't be asked."],
  loading: ["Preparando los sonidos…", "Preparing the sounds…"], loadError: ["No se pudieron cargar los sonidos. Revisa tu conexión e inténtalo de nuevo.", "The sounds could not be loaded. Check your connection and try again."],
  cadence: ["Escucha la tonalidad", "Hear the key"], listen: ["¿Qué grado es?", "Which degree is it?"],
  right: ["Sí: {d} ({n})", "Yes: {d} ({n})"], wrong: ["Era {d} ({n})", "It was {d} ({n})"], timeout: ["Se acabó el tiempo. Era {d} ({n})", "Time ran out. It was {d} ({n})"],
  sisters: ["Compara: primero {a}, después {b}", "Compare: first {a}, then {b}"], gate: ["Llevas {n} de 20", "{n} of 20"],
  repeat: ["Repetir", "Repeat"], tonic: ["Tónica", "Tonic"], space: ["Espacio", "Space"], exit: ["Pausa", "Pause"],
  points: ["Puntos", "Points"], streak: ["Racha", "Streak"],
  paused: ["Pausa", "Paused"], resume: ["Seguir", "Resume"], quit: ["Salir al inicio", "Back to start"],
  finalT: ["Tu sello", "Your seal"], finalP: ["Tus últimos siete aciertos, del centro al borde. Los pétalos son el número del grado; el círculo es la tónica.", "Your last seven right answers, from center to edge. Petals are the degree's number; the circle is the tonic."],
  gold: ["Oro", "Gold"], silver: ["Plata", "Silver"], bronze: ["Bronce", "Bronze"], perfect: ["sin errores ni ayudas", "no mistakes, no help"],
  accuracy: ["Precisión", "Accuracy"], best: ["Mejor racha", "Best streak"], errors: ["Errores", "Mistakes"], again: ["Jugar otra vez", "Play again"], save: ["Guardar imagen", "Save image"], home: ["Inicio", "Home"],
  empty: ["Aquí se guardará el sello de cada partida que termines.", "The seal of every game you finish will be kept here."], credit: ["Desarrollado por Luis Cárdenas para Storm Studios Learning", "Developed by Luis Cárdenas for Storm Studios Learning"],
  noGpu: ["Este juego necesita WebGL 2 con texturas flotantes. Prueba en otra computadora o navegador.", "This game needs WebGL 2 with float textures. Try another computer or browser."],
};
export function t(k: string, v: Record<string, string | number> = {}): string {
  return (T[k]?.[lang === "es" ? 0 : 1] ?? k).replace(/\{(\w+)\}/g, (_, x: string) => String(v[x] ?? ""));
}
