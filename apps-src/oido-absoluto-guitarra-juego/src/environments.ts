// Los seis paisajes de Resonancia, cada uno con su instrumento a escala de monumento: la misma pedagogía y el mismo laberinto en lugares distintos.
// El arte vive en src/worlds/ (geometría y materia por código) y la luz en src/art/worlds.ts.
export type EnvironmentId = "guitarra" | "corno" | "piano" | "fagot" | "coro" | "cello";

export interface EnvironmentInfo {
  id: EnvironmentId;
  /** Instrumento que suena en este mundo. */
  instrument: string;
  name: string;
  /** Hora y clima, para la tarjeta del menú. */
  place: string;
  /** Nombres de los 5 niveles: un viaje por el camino del sonido en ese instrumento (aprobados por Luis). */
  levelNames: [string, string, string, string, string];
  /** Dónde se resuelve el laberinto, para la frase de introducción del menú. */
  where: string;
  /** Texto del botón para empezar. */
  enter: string;
  /** Colores de la tarjeta del menú: cielo, horizonte y suelo. */
  swatch: [string, string, string];
}

export const ENVIRONMENTS: EnvironmentInfo[] = [
  {
    id: "guitarra", instrument: "Guitarra", name: "El patio", place: "Una guitarra gigante bajo la luna",
    levelNames: ["El puente", "La tapa armónica", "La roseta", "El mástil", "El clavijero"],
    where: "en el patio de la guitarra", enter: "Entrar al patio", swatch: ["#142a5c", "#6f7fb4", "#8a4a30"],
  },
  {
    id: "corno", instrument: "Corno", name: "El bosque", place: "Un corno enroscado entre los árboles",
    levelNames: ["La boquilla", "El tudel", "Las válvulas", "Los tubos enroscados", "La campana"],
    where: "en el bosque del corno", enter: "Entrar al bosque", swatch: ["#6c9cc8", "#f3c190", "#a3421a"],
  },
  {
    id: "piano", instrument: "Piano", name: "El lago", place: "Un piano de cola preso en el hielo",
    levelNames: ["Las teclas", "Los martillos", "Las cuerdas", "La tabla armónica", "La tapa abierta"],
    where: "sobre el lago helado del piano", enter: "Entrar al lago", swatch: ["#0b1c42", "#2fae86", "#b9d3ea"],
  },
  {
    id: "fagot", instrument: "Fagot", name: "El cañaveral", place: "Un fagot que se alza entre los juncos",
    levelNames: ["La caña", "El tudel", "Las llaves", "La bota", "El pabellón"],
    where: "en el cañaveral del fagot", enter: "Entrar al cañaveral", swatch: ["#48698c", "#f49a48", "#4a4a1e"],
  },
  {
    id: "coro", instrument: "Coro", name: "La catedral", place: "Atriles y sillas sobre las nubes",
    levelNames: ["El aliento", "Las voces", "Los atriles", "Las bóvedas", "El rosetón"],
    where: "en la catedral del coro", enter: "Entrar a la catedral", swatch: ["#5b86d2", "#f8bda8", "#e9dccb"],
  },
  {
    id: "cello", instrument: "Cello", name: "El cañón", place: "Bajo el puente de un cello de piedra y arce",
    levelNames: ["El arco", "Las cuerdas", "El puente", "El alma", "Las efes"],
    where: "en el cañón del cello", enter: "Entrar al cañón", swatch: ["#2f86b4", "#d98a50", "#8c3b1e"],
  },
];
