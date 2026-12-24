// Los seis paisajes de Resonancia, cada uno con su instrumento a escala de monumento: la misma pedagogía y el mismo laberinto en lugares distintos.
// El arte vive en src/worlds/ (geometría y materia por código) y la luz en src/art/worlds.ts.
import { t } from "./i18n";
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
    id: "guitarra", instrument: t("Guitarra", "Guitar"), name: t("El patio", "The courtyard"), place: t("Una guitarra gigante bajo la luna", "A giant guitar under the moon"),
    levelNames: [t("El puente", "The bridge"), t("La tapa armónica", "The soundboard"), t("La roseta", "The rosette"), t("El mástil", "The neck"), t("El clavijero", "The headstock")],
    where: t("en el patio de la guitarra", "in the guitar’s courtyard"), enter: t("Entrar al patio", "Enter the courtyard"), thumb: guitarra,
  },
  {
    id: "corno", instrument: t("Corno", "Horn"), name: t("El bosque", "The forest"), place: t("Un corno enroscado entre los árboles", "A horn coiled among the trees"),
    levelNames: [t("La boquilla", "The mouthpiece"), t("El tudel", "The leadpipe"), t("Las válvulas", "The valves"), t("Los tubos enroscados", "The coiled tubing"), t("La campana", "The bell")],
    where: t("en el bosque del corno", "in the horn’s forest"), enter: t("Entrar al bosque", "Enter the forest"), thumb: corno,
  },
  {
    id: "piano", instrument: "Piano", name: t("El lago", "The lake"), place: t("Un piano de cola preso en el hielo", "A grand piano trapped in the ice"),
    levelNames: [t("Las teclas", "The keys"), t("Los martillos", "The hammers"), t("Las cuerdas", "The strings"), t("La tabla armónica", "The soundboard"), t("La tapa abierta", "The open lid")],
    where: t("sobre el lago helado del piano", "on the piano’s frozen lake"), enter: t("Entrar al lago", "Enter the lake"), thumb: piano,
  },
  {
    id: "fagot", instrument: t("Fagot", "Bassoon"), name: t("El cañaveral", "The reed bed"), place: t("Un fagot que se alza entre los juncos", "A bassoon rising from the reeds"),
    levelNames: [t("La caña", "The reed"), t("El tudel", "The bocal"), t("Las llaves", "The keys"), t("La bota", "The boot joint"), t("El pabellón", "The bell")],
    where: t("en el cañaveral del fagot", "in the bassoon’s reed bed"), enter: t("Entrar al cañaveral", "Enter the reed bed"), thumb: fagot,
  },
  {
    id: "coro", instrument: t("Coro", "Choir"), name: t("La catedral", "The cathedral"), place: t("Atriles y sillas sobre las nubes", "Music stands and chairs above the clouds"),
    levelNames: [t("El aliento", "The breath"), t("Las voces", "The voices"), t("Los atriles", "The music stands"), t("Las bóvedas", "The vaults"), t("El rosetón", "The rose window")],
    where: t("en la catedral del coro", "in the choir’s cathedral"), enter: t("Entrar a la catedral", "Enter the cathedral"), thumb: coro,
  },
  {
    id: "cello", instrument: "Cello", name: t("El cañón", "The canyon"), place: t("Bajo el puente de un cello de piedra y arce", "Beneath the bridge of a cello made of stone and maple"),
    levelNames: [t("El arco", "The bow"), t("Las cuerdas", "The strings"), t("El puente", "The bridge"), t("El alma", "The soundpost"), t("Las efes", "The f-holes")],
    where: t("en el cañón del cello", "in the cello’s canyon"), enter: t("Entrar al cañón", "Enter the canyon"), thumb: cello,
  },
];
