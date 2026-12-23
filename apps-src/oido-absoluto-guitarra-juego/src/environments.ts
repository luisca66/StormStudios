// Los seis paisajes de Resonancia, cada uno con su instrumento a escala de monumento: la misma pedagogía y el mismo laberinto en lugares distintos.
// El arte vive en src/worlds/ (geometría y materia por código) y la luz en src/art/worlds.ts.
import guitarra from "./assets/miniaturas/guitarra.webp";
import corno from "./assets/miniaturas/corno.webp";
import piano from "./assets/miniaturas/piano.webp";
import fagot from "./assets/miniaturas/fagot.webp";
import coro from "./assets/miniaturas/coro.webp";
import cello from "./assets/miniaturas/cello.webp";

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
  /** Captura del mundo para la tarjeta del menú; se rehace si cambia el paisaje. */
  thumb: string;
}

export const ENVIRONMENTS: EnvironmentInfo[] = [
  {
    id: "guitarra", instrument: "Guitarra", name: "El patio", place: "Una guitarra gigante bajo la luna",
    levelNames: ["El puente", "La tapa armónica", "La roseta", "El mástil", "El clavijero"],
    where: "en el patio de la guitarra", enter: "Entrar al patio", thumb: guitarra,
  },
  {
    id: "corno", instrument: "Corno", name: "El bosque", place: "Un corno enroscado entre los árboles",
    levelNames: ["La boquilla", "El tudel", "Las válvulas", "Los tubos enroscados", "La campana"],
    where: "en el bosque del corno", enter: "Entrar al bosque", thumb: corno,
  },
  {
    id: "piano", instrument: "Piano", name: "El lago", place: "Un piano de cola preso en el hielo",
    levelNames: ["Las teclas", "Los martillos", "Las cuerdas", "La tabla armónica", "La tapa abierta"],
    where: "sobre el lago helado del piano", enter: "Entrar al lago", thumb: piano,
  },
  {
    id: "fagot", instrument: "Fagot", name: "El cañaveral", place: "Un fagot que se alza entre los juncos",
    levelNames: ["La caña", "El tudel", "Las llaves", "La bota", "El pabellón"],
    where: "en el cañaveral del fagot", enter: "Entrar al cañaveral", thumb: fagot,
  },
  {
    id: "coro", instrument: "Coro", name: "La catedral", place: "Atriles y sillas sobre las nubes",
    levelNames: ["El aliento", "Las voces", "Los atriles", "Las bóvedas", "El rosetón"],
    where: "en la catedral del coro", enter: "Entrar a la catedral", thumb: coro,
  },
  {
    id: "cello", instrument: "Cello", name: "El cañón", place: "Bajo el puente de un cello de piedra y arce",
    levelNames: ["El arco", "Las cuerdas", "El puente", "El alma", "Las efes"],
    where: "en el cañón del cello", enter: "Entrar al cañón", thumb: cello,
  },
];
