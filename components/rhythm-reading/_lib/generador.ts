import type { Etapa } from "./etapas";
import { duracionDe, esSilencio, firmaDe, largoCelula, largoCompas, leerCelula, PULSO, sonidosDe, tiemposDe } from "./tipos";
import type { Compas, Evento, Figura, Patron } from "./tipos";

/** mulberry32: pequeño, determinista y con semillas consecutivas bien repartidas. */
export function azar(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const nuevaSemilla = (): number => Math.floor(Math.random() * 0xffffff) + 1;

/** ¿Puede esta célula empezar en ese tiempo? Reglas de escritura que dejan ver el pulso. */
export function cabeEn(celula: string, compas: Compas, tiempo: number): boolean {
  const pulsos = largoCelula(celula) / PULSO;
  const total = tiemposDe(compas);
  if (tiempo + pulsos > total) return false;
  if (pulsos === 1) return true;
  // Los silencios largos solo se escriben en 4/4, sin cruzar la mitad del compás.
  if (esSilencio(leerCelula(celula)[0].figura)) return compas === "4/4" && tiempo % pulsos === 0;
  if (pulsos === 2) return compas === "3/4" || tiempo % 2 === 0;
  return tiempo === 0;
}

export type Fallos = Record<string, number>;

function elegir(r: () => number, opciones: string[], fallos: Fallos): string {
  // Lo que falla vuelve más: hasta cuatro veces más probable.
  const pesos = opciones.map((c) => 1 + Math.min(fallos[c] ?? 0, 6) / 2);
  let x = r() * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < opciones.length; i++) if ((x -= pesos[i]) < 0) return opciones[i];
  return opciones[opciones.length - 1];
}

/** Dos tercios de células nuevas y un tercio de repaso. */
const PROPORCION_NUEVAS = 0.66;

function intento(r: () => number, etapa: Etapa, compases: number, fallos: Fallos): Patron {
  const posibles = etapa.compases.filter((c) => etapa.nuevas.some((x) => cabeEn(x, c, 0)) || etapa.n === 4);
  const compas = posibles[Math.floor(r() * posibles.length)];
  const salida: Evento[][] = [];
  for (let m = 0; m < compases; m++) {
    const eventos: Evento[] = [];
    let t = 0;
    while (t < tiemposDe(compas)) {
      const nuevas = etapa.nuevas.filter((c) => cabeEn(c, compas, t));
      const repaso = etapa.repaso.filter((c) => cabeEn(c, compas, t));
      const grupo = nuevas.length && (!repaso.length || r() < PROPORCION_NUEVAS) ? nuevas : repaso;
      const celula = elegir(r, grupo, fallos);
      eventos.push(...leerCelula(celula));
      t += largoCelula(celula) / PULSO;
    }
    salida.push(eventos);
  }
  return { compas, compases: salida };
}

/** Un patrón sirve si trae la novedad, tiene algo que tocar y no es monótono. */
export function sirve(p: Patron, etapa: Etapa): boolean {
  const celulas = p.compases.flat().map((e) => e.celula);
  const trae = celulas.some((c) => etapa.nuevas.includes(c)) || (etapa.n === 4 && p.compas === "2/4");
  const variado = new Set(celulas).size > 1;
  const mudos = p.compases.filter((c) => c.every((e) => esSilencio(e.figura))).length;
  const primeroSuena = p.compases[0].some((e) => !esSilencio(e.figura));
  return trae && variado && primeroSuena && mudos <= p.compases.length / 4 + 0.5 &&
    sonidosDe(p).length >= p.compases.length + 1;
}

/** Misma semilla, etapa y fallos → mismo patrón. `evitar` impide repetir los recientes. */
export function generar(semilla: number, etapa: Etapa, compases: number, fallos: Fallos = {}, evitar: string[] = []): Patron {
  const r = azar(semilla);
  let reserva: Patron | null = null;
  for (let i = 0; i < 400; i++) {
    const p = intento(r, etapa, compases, fallos);
    // Con un solo compás basta con que traiga la novedad y suene algo.
    const ok = compases > 1 ? sirve(p, etapa)
      : p.compases[0].some((e) => etapa.nuevas.includes(e.celula) || (etapa.n === 4 && p.compas === "2/4")) && sonidosDe(p).length >= 1;
    if (!ok) continue;
    if (!evitar.includes(firmaDe(p))) return p;
    reserva ??= p;
  }
  if (!reserva) throw new Error(`Sin patrón para la etapa ${etapa.n}`);
  return reserva;
}

/** El pulso de la etapa 1: cuartos parejos; `mudos` son los compases sin clic. */
export function patronPulso(): { patron: Patron; mudos: number[] } {
  return { patron: { compas: "4/4", compases: Array.from({ length: 4 }, () => leerCelula("q q q q")) }, mudos: [1, 3] };
}

export interface Hueco {
  patron: Patron;
  /** Evento que falta. */
  indice: number;
  opciones: Figura[];
  respuesta: Figura;
}

/** «Completa»: a un compás le falta una figura y hay que hallarla por aritmética. */
export function generarHueco(semilla: number, etapa: Etapa, evitar: string[] = []): Hueco {
  const r = azar(semilla);
  const orden: Figura[] = ["w", "hd", "h", "qd", "q", "8d", "8", "16"];
  const vistas = new Set<Figura>();
  for (const c of [...etapa.nuevas, ...etapa.repaso]) for (const e of leerCelula(c)) vistas.add(e.figura);
  // Las figuras largas ya se conocen desde la etapa 2 y sirven de distractores.
  for (const f of ["h", "q"] as Figura[]) vistas.add(f);
  if (etapa.n >= 4) vistas.add("hd");
  for (let i = 0; ; i++) {
    const patron = generar(semilla + i * 7919, etapa, 1, {}, i < 40 ? evitar : []);
    const eventos = patron.compases[0];
    if (eventos.length < 2 && i < 200) continue;
    const candidatos = eventos.map((_, k) => k).filter((k) => !eventos[k].liga && !eventos[k - 1]?.liga);
    if (!candidatos.length) continue;
    const nuevos = candidatos.filter((k) => etapa.nuevas.includes(eventos[k].celula));
    const lista = nuevos.length ? nuevos : candidatos;
    const indice = lista[Math.floor(r() * lista.length)];
    const respuesta = eventos[indice].figura;
    const silencio = esSilencio(respuesta);
    const d = duracionDe(respuesta);
    const base = orden.filter((f) => vistas.has(f) || (silencio && vistas.has(`${f}r` as Figura)));
    const otras = base.filter((f) => duracionDe(f) !== d)
      .sort((a, b) => Math.abs(duracionDe(a) - d) - Math.abs(duracionDe(b) - d)).slice(0, 3);
    const opciones = [...otras.map((f) => (silencio ? `${f}r` : f) as Figura), respuesta]
      .sort((a, b) => duracionDe(b) - duracionDe(a));
    return { patron, indice, opciones, respuesta };
  }
}

/** Células que el alumno puede usar en el dictado de ese compás. */
export const fichasDe = (etapa: Etapa, compas: Compas): string[] =>
  [...etapa.nuevas, ...etapa.repaso].filter((c) => Array.from({ length: tiemposDe(compas) }, (_, t) => t).some((t) => cabeEn(c, compas, t)));

/**
 * Compara un dictado por lo que se oye. Con notas sostenidas cuentan ataque y
 * duración; con percusión solo el ataque, porque «q 8r 8» y «qd 8» suenan igual.
 */
export function mismoSonido(a: Patron, b: Patron, sostener: boolean): boolean {
  const f = (p: Patron) => sonidosDe(p).map((s) => (sostener ? `${s.inicio}/${s.duracion}` : s.inicio)).join(",");
  return a.compas === b.compas && a.compases.length === b.compases.length && f(a) === f(b);
}

export const compasLleno = (eventos: Evento[], compas: Compas): boolean =>
  eventos.reduce((s, e) => s + duracionDe(e.figura), 0) === largoCompas(compas);
