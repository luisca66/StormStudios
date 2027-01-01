// La seda canta: la melodía de cada ejercicio sale del dibujo que se está tejiendo, como en una caja de música.
// Cada nota lee el pedazo de tela por donde pasa su hilo: lo claro sube, lo oscuro baja. La misma seda da siempre la misma melodía.
// El oficio pone lo demás: escala del nivel, pasos cortos, notas firmes en los tiempos fuertes y frases que preguntan y responden.
import { FINURA, HILOS, SEDAS, type Tramo } from "./seda";
import type { Ejercicio } from "./ritmos";

/** Escala de cada nivel, en semitonos desde re. Todas llevan la quinta, para que el bajo sirva en cualquiera. El nivel 1 conserva su melodía escrita. */
export const ESCALAS: (number[] | null)[] = [
  null,
  [0, 1, 4, 5, 7, 8, 10], // hijaz: huerto persa
  [0, 3, 5, 7, 10], // pentatónica menor: caballos de la estepa
  [0, 2, 4, 7, 9], // pentatónica mayor: dragones
  [0, 2, 5, 7, 10], // pentatónica sin tercera: Dunhuang
  [0, 2, 4, 5, 7, 9, 10], // mixolidio: el giro sogdiano
  [0, 1, 4, 5, 7, 8, 11], // doble armónica: el elefante
  [0, 2, 3, 5, 7, 9, 10], // dórico: de regreso a casa
];
const RE = 62;
/** Tercera de la escala del nivel, o la cuarta si no tiene. */
export const colorDe = (nivel: number): number => (ESCALAS[nivel] ?? [0, 3]).find((x) => x >= 3) ?? 5;
const LUZ = SEDAS.map((h) => [1, 3, 5].reduce((t, i, k) => t + parseInt(h.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0));

/** Qué tan claro es el pedazo de tela que cruza una nota: `l` es la línea, con su parte ya tejida. */
function luz(t: Tramo, l: number, filasPorLinea: number): number {
  const W = HILOS * FINURA, x0 = Math.floor((l % 1) * W), ancho = Math.floor(W / 7); let s = 0, n = 0;
  for (let f = 0; f < filasPorLinea * FINURA; f += 2) { const y = Math.min(t.filas * FINURA - 1, Math.floor(l) * filasPorLinea * FINURA + f); for (let x = 0; x < ancho; x += 3) { s += LUZ[t.casillas[y * W + ((x0 + x) % W)]]; n++; } }
  return s / n;
}
/** La melodía de un ejercicio: [vuelta][compás][nota] en midi; 0 donde no se toca. Cuatro vueltas: pregunta, respuesta, viaje y regreso. */
export function componer(nivel: number, e: Ejercicio, t: Tramo, filasPorLinea: number, de: number, a: number): number[][][] | null {
  const esc = ESCALAS[nivel]; if (!esc) return null; const n = esc.length, midi = (g: number): number => RE + 12 * Math.floor(g / n) + esc[((g % n) + n) % n];
  const firme = (g: number): boolean => [0, colorDe(nivel), 7].includes(esc[((g % n) + n) % n]), V = esc.indexOf(7), techo = n + (n > 5 ? 2 : 1), piso = n > 5 ? -2 : -1;
  const notas = e.compases.flatMap((c, m) => c.flatMap((x, i) => (x.suena ? [{ m, i, x, en: e.inicios[m] + x.en }] : [])));
  return [0, 1, 2, 3].map((v) => {
    // La respuesta y el regreso repiten la pregunta con otro final; el viaje lee la otra mitad de la tela.
    const otra = v === 2, ini = de + (otra ? (a - de) / 2 : 0), largo = (a - de) / 2, lee = notas.map((z) => luz(t, ini + (z.en / e.vuelta) * largo, filasPorLinea)), orden = [...new Set(lee)].sort((p, q) => p - q), meta = lee.map((y) => piso + (orden.length > 1 ? orden.indexOf(y) / (orden.length - 1) : 0.5) * (techo - piso) + (otra ? 1 : 0));
    const sal: number[][] = e.compases.map((c) => c.map(() => 0)), fin = v === 1 || v === 3 ? 0 : V; let g = otra ? V : 0, rumbo = 1, igual = 0;
    notas.forEach((z, k) => {
      const antes = g, ult = k === notas.length - 1, pen = k === notas.length - 2, fuerte = z.x.en === 0 || (z.x.en % 1 === 0 && z.x.dur >= 1);
      if (ult) { g = [fin - n, fin, fin + n].filter((y) => y >= piso && y <= techo).sort((p, q) => Math.abs(p - g) - Math.abs(q - g))[0]; }
      else if (k) {
        const salto = z.x.dur < 0.5 ? 1 : 2, d = Math.round(meta[k]) - g; g += Math.max(-salto, Math.min(salto, d)); if (g === antes && (igual || z.x.dur < 1)) g += g >= techo ? -1 : g <= piso ? 1 : rumbo;
        if (fuerte && !firme(g)) { const c = [g - 1, g + 1].filter((y) => firme(y) && y >= piso && y <= techo && y !== antes); if (c.length) g = c.sort((p, q) => Math.abs(p - meta[k]) - Math.abs(q - meta[k]))[0]; }
        // La penúltima se acerca al final por el lado de donde venía, para caer por grado y sin saltos.
        if (pen) { const c = [fin - n, fin, fin + n].filter((y) => y >= piso && y <= techo).sort((p, q) => Math.abs(p - antes) - Math.abs(q - antes))[0]; if (Math.abs(c - g) !== 1 || Math.abs(g - antes) > 2) g = antes > c || (antes === c && c <= 0) ? c + 1 : c - 1; if (g > techo) g = c - 1; if (g < piso) g = c + 1; }
      }
      if (g !== antes) { rumbo = Math.sign(g - antes); igual = 0; } else if (k) igual++; sal[z.m][z.i] = midi(g);
    });
    return sal;
  });
}
