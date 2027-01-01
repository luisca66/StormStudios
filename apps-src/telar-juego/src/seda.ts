// La seda: el dibujo, y cómo se convierte en tarjetas perforadas.
//
// Igual que en un Jacquard: el dibujo se pasa a una cuadrícula (una columna por hilo de urdimbre, una fila por
// pasada), cada casilla se resuelve con un ligamento y de ahí sale qué hilos levanta cada tarjeta. Los agujeros de las
// tarjetas, los hilos que suben, los cordones del arnés y la tela salen todos de aquí; nada se anima por separado.
//
// El dibujo es propio, inspirado en las sedas sogdianas, persas y bizantinas de la Ruta de la Seda: medallones de
// perlas con dos aves enfrentadas ante el árbol de la vida.

/** Hilos de urdimbre: 8 filas × 48 columnas, un agujero posible por hilo. */
export const HILOS = 384;
export const RAPORT = 192;
export const CENEFA = 32;
/** Filas del dibujo que teje cada golpe. */
export const POR_GOLPE = 2;
/** Hilos reales por casilla: cada gancho levanta dos y cada fila lleva dos tramas, para que las curvas salgan finas. */
export const FINURA = 2;
/** La tela es una sola y no se borra: caben los ocho niveles completos (588 filas cada uno). Va en dos capas de cuatro tapetes, para
 *  no pasar del alto que aceptan todas las gráficas; el corte entre capas cae siempre en la orilla de un tapete. */
export const CAPAS = 2, POR_CAPA = 588 * 4, MEMORIA = POR_CAPA * CAPAS;

/** Sedas: fondo grana, oro, marfil, añil, jade y sombra. */
export const SEDAS = ["#7a1a26", "#c9963f", "#e6d5b0", "#22305f", "#3f8074", "#2a0f14"] as const;
const [GRANA, ORO, MARFIL, ANIL, JADE, SOMBRA] = SEDAS;

type P = [number, number];
type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const disco = (c: C, x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poli = (c: C, ps: P[], col: string): void => { c.fillStyle = col; c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };

/** Curva suave que pasa por los puntos (Catmull-Rom). */
function curva(ps: P[], n = 60): P[] {
  const q = [ps[0], ...ps, ps[ps.length - 1]], out: P[] = [], tr = ps.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * tr, k = Math.min(tr - 1, Math.floor(u)), t = u - k, [a, b, c, d] = [q[k], q[k + 1], q[k + 2], q[k + 3]];
    const f = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    out.push([f(0), f(1)]);
  }
  return out;
}
/** Cinta que sigue una curva: `ancho(t)` a cada lado y franjas a lo largo, de −1 a 1. */
function cinta(c: C, eje: P[], ancho: (t: number) => number, franjas: [number, number, string][]): (t: number, lado: number) => P {
  const n = eje.length - 1;
  const en = (t: number, lado: number): P => {
    const i = Math.min(n, Math.max(0, Math.round(t * n))), a = eje[Math.max(0, i - 1)], b = eje[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = ancho(i / n) * lado;
    return [eje[i][0] - ((b[1] - a[1]) / l) * w, eje[i][1] + ((b[0] - a[0]) / l) * w];
  };
  for (const [x, y, col] of franjas) {
    const ida: P[] = [], vuelta: P[] = [];
    for (let i = 0; i <= n; i++) { ida.push(en(i / n, x)); vuelta.unshift(en(i / n, y)); }
    poli(c, [...ida, ...vuelta], col);
  }
  return en;
}
const hoja = (c: C, x: number, y: number, ang: number, largo: number, ancho: number, col: string, vena?: string): void => {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0);
  c.bezierCurveTo(largo * 0.25, -ancho * 1.25, largo * 0.75, -ancho * 0.9, largo, 0); c.bezierCurveTo(largo * 0.75, ancho * 0.9, largo * 0.25, ancho * 1.25, 0, 0); c.fill();
  if (vena) { c.fillStyle = vena; c.fillRect(largo * 0.18, -0.8, largo * 0.52, 1.6); }
  c.restore();
};
/** Palmeta: abanico de hojas sobre dos volutas. */
function palmeta(c: C, x: number, y: number, ang: number, r: number, a: string, b: string): void {
  c.save(); c.translate(x, y); c.rotate(ang);
  for (const [g, l] of [[-1.12, 0.72], [1.12, 0.72], [-0.58, 0.9], [0.58, 0.9]] as P[]) hoja(c, 0, 0, g, r * l, r * 0.17, a);
  hoja(c, 0, 0, 0, r, r * 0.22, b, SOMBRA); disco(c, 0, 0, r * 0.2, a); disco(c, 0, 0, r * 0.1, SOMBRA);
  c.restore();
}
function roseta(c: C, x: number, y: number, r: number, n: number, a: string, b: string): void {
  disco(c, x, y, r, ORO); disco(c, x, y, r - 1.6, ANIL);
  for (let i = 0; i < n; i++) { const g = (i / n) * TAU; disco(c, x + Math.cos(g) * r * 0.56, y + Math.sin(g) * r * 0.56, r * 0.23, a); }
  disco(c, x, y, r * 0.3, b); disco(c, x, y, r * 0.13, SOMBRA);
}

/** Ave real que mira a la derecha, con el centro del medallón en (0, 0). */
function ave(c: C): void {
  // Cola: cae en abanico y vuelve a subir, con ojos de pavo real.
  const colas: [P[], number, string, string][] = [
    [[[-40, 15], [-50, 21], [-57, 15], [-60, 2], [-58, -10]], 3.4, JADE, MARFIL],
    [[[-39, 13], [-47, 15], [-52, 8], [-53.5, -4], [-51, -17]], 3.4, ORO, ANIL],
    [[[-37, 11], [-43, 10], [-46, 2], [-46.5, -11], [-43, -25]], 3.3, JADE, MARFIL],
    [[[-40, 18], [-49, 27], [-56, 26], [-61, 19]], 3.2, ORO, ANIL],
  ];
  for (const [ps, w, col, ojo] of colas) {
    const e = curva(ps), f = (t: number): number => w * (0.45 + 0.75 * t) * Math.min(1, (1 - t) * 7 + 0.35);
    cinta(c, e, (t) => f(t) + 1.1, [[-1, 1, SOMBRA]]); const en = cinta(c, e, f, [[-1, 1, col], [-0.2, 0.2, SOMBRA]]);
    const [x, y] = en(0.9, 0); disco(c, x, y, w * 1.35, SOMBRA); disco(c, x, y, w * 1.08, col); disco(c, x, y, w * 0.72, ojo); disco(c, x, y, w * 0.32, GRANA);
  }
  // Patas.
  for (const [x0, x1] of [[-31, -29], [-25, -21]] as P[]) {
    c.strokeStyle = SOMBRA; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x0, 18); c.lineTo(x1, 31); c.lineTo(x1 - 1, 41); c.stroke();
    c.strokeStyle = ORO; c.lineWidth = 2.4; c.stroke();
    for (const d of [-5, 0.5, 6]) { c.beginPath(); c.moveTo(x1 - 1, 39.5); c.lineTo(x1 - 1 + d, 43.4); c.stroke(); }
  }
  // Cuerpo y cuello en una sola curva, con plumas de escama.
  const eje = curva([[-43, 14], [-34, 14], [-25, 8], [-19.5, -4], [-20.5, -17], [-19, -28]], 90);
  const w = (t: number): number => (t < 0.32 ? 3.5 + 9.3 * Math.sin((t / 0.32) * Math.PI * 0.5) : 12.8 - 8.4 * Math.min(1, (t - 0.32) / 0.42) ** 0.85);
  cinta(c, eje, (t) => w(t) + 1.4, [[-1, 1, SOMBRA]]); const cuerpo = cinta(c, eje, w, [[-1, 1, ORO]]);
  for (let f = 0; f < 15; f++) for (let k = -2; k <= 2; k++) {
    const t = 0.2 + f * 0.036, s = (k + (f % 2) * 0.5) * 0.4; if (Math.abs(s) > 0.86 || t > 0.7) continue;
    const [x, y] = cuerpo(t, s); disco(c, x, y, 1.75, f % 3 === 1 ? ANIL : GRANA); disco(c, x + 0.7, y - 0.9, 1.25, ORO);
  }
  // Collar de perlas con listones al viento.
  for (const [a, b] of [[[-25, -14], [-33, -19]], [[-25, -12], [-34, -13]]] as [P, P][]) {
    const e = curva([a, [(a[0] + b[0]) / 2, a[1] - 5], b, [b[0] - 5, b[1] + 3]]); cinta(c, e, (t) => 1.6 + t * 1.7, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 0.8 + t * 1.5, [[-1, 1, GRANA], [-0.25, 0.25, MARFIL]]);
  }
  { const [ax, ay] = cuerpo(0.72, -1.15), [bx, by] = cuerpo(0.72, 1.15); c.strokeStyle = SOMBRA; c.lineWidth = 6; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); for (const s of [-0.85, 0, 0.85]) { const [x, y] = cuerpo(0.72, s); disco(c, x, y, 1.75, MARFIL); } }
  // Cabeza, pico y penacho.
  for (const [x, y] of [[-26, -44], [-19.5, -48], [-13, -46]] as P[]) { c.strokeStyle = ORO; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-19, -34); c.quadraticCurveTo((x - 19) / 2, -41, x, y); c.stroke(); disco(c, x, y, 2.9, SOMBRA); disco(c, x, y, 2.1, MARFIL); disco(c, x, y, 0.9, GRANA); }
  disco(c, -18, -31, 7, SOMBRA); poli(c, [[-13, -36], [-3.6, -29], [-13, -26]], SOMBRA); disco(c, -18, -31, 5.6, ORO); poli(c, [[-13.4, -33.6], [-6, -29.2], [-13.4, -28]], MARFIL);
  disco(c, -16.6, -32, 2.2, MARFIL); disco(c, -16.3, -32, 1.15, SOMBRA);
  // Ala levantada: hombro de roseta y remeras que se enroscan.
  const plumas: [P[], string][] = [
    [[[-29, 7], [-37, 4], [-44, -3], [-47, -13], [-42, -17]], JADE], [[[-29, 5], [-36, 0], [-41, -8], [-42, -19], [-36.5, -23]], MARFIL],
    [[[-28, 3], [-34, -4], [-37, -13], [-37, -25], [-31, -29]], ANIL], [[[-27, 2], [-31, -7], [-32, -16], [-31, -27], [-26, -30]], JADE],
  ];
  for (const [ps, col] of plumas) { const e = curva(ps), f = (t: number): number => 3.1 * Math.min(1, 0.6 + t) * Math.min(1, (1 - t) * 3.2 + 0.28); cinta(c, e, (t) => f(t) + 1.05, [[-1, 1, SOMBRA]]); cinta(c, e, f, [[-1, 1, col], [0.35, 1, ORO]]); }
  disco(c, -29, 6, 8.2, SOMBRA); disco(c, -29, 6, 7, MARFIL); disco(c, -29, 6, 5.2, GRANA);
  for (let i = 0; i < 6; i++) disco(c, -29 + Math.cos((i / 6) * TAU) * 3.3, 6 + Math.sin((i / 6) * TAU) * 3.3, 1.35, ORO); disco(c, -29, 6, 1.5, MARFIL);
}

/** Mitad izquierda del árbol de la vida. */
function arbol(c: C): void {
  c.fillStyle = SOMBRA; c.fillRect(-3.4, -34, 3.4, 78); c.fillStyle = JADE; c.fillRect(-2.2, -34, 2.2, 78);
  for (const y of [-22, -6, 10, 26]) { c.fillStyle = ORO; c.fillRect(-4, y, 4, 2.4); }
  for (const [y, l, col] of [[24, 13, JADE], [8, 10, ORO], [-8, 9, JADE]] as [number, number, string][]) { hoja(c, -1, y, Math.PI * 1.17, l + 1.6, 4.1, SOMBRA); hoja(c, -1.4, y, Math.PI * 1.17, l, 3, col, SOMBRA); }
  // Copa con granada.
  for (const [g, l, col] of [[-2.95, 15, JADE], [-2.5, 17, ORO], [-2.05, 19, JADE]] as [number, number, string][]) { hoja(c, 0, -38, g, l + 1.6, 4.8, SOMBRA); hoja(c, 0, -38, g, l, 3.6, col, SOMBRA); }
  disco(c, 0, -45, 9, SOMBRA); disco(c, 0, -45, 7.7, ORO); disco(c, 0, -45, 5.6, GRANA); for (const [x, y] of [[0, -45], [-2.9, -46.5], [-2.2, -42.4], [0, -48.6]] as P[]) disco(c, x, y, 1.2, MARFIL);
  poli(c, [[0, -53], [-4.4, -60], [-1.8, -57.6], [0, -62]], ORO);
  // Pedestal de palmetas.
  c.fillStyle = SOMBRA; c.fillRect(-44, 42.4, 44, 7); c.fillStyle = ORO; c.fillRect(-43, 43.4, 43, 1.8); c.fillRect(-42, 47, 42, 1.4);
  for (let i = 0; i < 9; i++) disco(c, -2.6 - i * 4.8, 46, 1.35, MARFIL);
  palmeta(c, 0, 50, Math.PI / 2, 14, JADE, ORO); palmeta(c, -17, 50, Math.PI * 0.6, 11, ORO, JADE); palmeta(c, -31, 49, Math.PI * 0.72, 8, JADE, MARFIL);
}

function medallon(c: C): void {
  disco(c, 0, 0, 91, ORO); disco(c, 0, 0, 89, SOMBRA); disco(c, 0, 0, 88, ANIL); disco(c, 0, 0, 70.4, ORO); disco(c, 0, 0, 68.4, SOMBRA); disco(c, 0, 0, 67.2, GRANA);
  for (let i = 0; i < 32; i++) if (i % 8) { const g = (i / 32) * TAU, x = Math.cos(g) * 79.2, y = Math.sin(g) * 79.2; disco(c, x, y, 6.6, SOMBRA); disco(c, x, y, 5.7, MARFIL); disco(c, x, y, 2, i % 2 ? GRANA : JADE); }
  for (let i = 0; i < 4; i++) roseta(c, Math.cos((i * TAU) / 4) * 79.2, Math.sin((i * TAU) / 4) * 79.2, 9.6, 8, MARFIL, ORO);
  // Campo interior sembrado de puntos de oro.
  for (let y = -60; y <= 60; y += 10) for (let x = -60 + ((y / 10) & 1) * 5; x <= 60; x += 10) if (Math.hypot(x, y) < 62) disco(c, x, y, 0.85, ORO);
  for (const s of [1, -1]) { c.save(); c.scale(s, 1); ave(c); arbol(c); c.restore(); }
}
/** Estrella vegetal que llena el espacio entre cuatro medallones. */
function intersticio(c: C): void {
  for (let i = 0; i < 4; i++) {
    const g = (i * TAU) / 4; palmeta(c, Math.cos(g) * 15, Math.sin(g) * 15, g, 33, JADE, ORO); disco(c, Math.cos(g) * 53, Math.sin(g) * 53, 2.6, MARFIL);
    hoja(c, Math.cos(g + 0.785) * 10, Math.sin(g + 0.785) * 10, g + 0.785, 23, 6, SOMBRA); hoja(c, Math.cos(g + 0.785) * 11, Math.sin(g + 0.785) * 11, g + 0.785, 20, 4.6, MARFIL, GRANA);
  }
  roseta(c, 0, 0, 15.5, 8, MARFIL, ORO);
}
function cenefa(c: C, ancho: number): void {
  c.fillStyle = ANIL; c.fillRect(0, 0, ancho, CENEFA); c.fillStyle = ORO; for (const y of [0, 7.4, 23, 30.4]) c.fillRect(0, y, ancho, 1.6);
  c.fillStyle = SOMBRA; c.fillRect(0, 1.6, ancho, 5.8); c.fillRect(0, 24.6, ancho, 5.8);
  for (let x = 4; x < ancho; x += 8) for (const y of [4.5, 27.5]) disco(c, x, y, 2.35, MARFIL);
  for (let x = 0; x <= ancho; x += 24) { palmeta(c, x, 21.5, -Math.PI / 2, 11.5, JADE, ORO); hoja(c, x + 12, 10, Math.PI / 2, 12, 3.6, GRANA, MARFIL); disco(c, x + 12, 10.6, 1.8, ORO); }
}

/** Camello bactriano que camina a la derecha, con los pies en y = 0. */
function camello(c: C, manta: string, borla: string): void {
  const patas: [P[], string][] = [[[[-13, -14], [-15.5, -8], [-12.5, 0]], SOMBRA], [[[8, -14], [12, -8], [10.5, 0]], SOMBRA], [[[-10.5, -14], [-8.5, -7], [-9.5, 0]], ORO], [[[6, -14], [5, -7], [6.5, 0]], ORO]];
  const forma = (x: number, col: string): void => {
    cinta(c, curva([[-17, -15], [-9, -18], [0, -17.5], [11, -16]]), (t) => 5.4 + Math.sin(t * Math.PI) * 1.6 + x, [[-1, 1, col]]);
    for (const [hx, h] of [[-7.5, -31.5], [5, -31]] as P[]) cinta(c, curva([[hx, -19], [hx - 0.6, -26], [hx + 0.8, h]]), (t) => 5.2 * (1 - t) ** 0.6 + 1 + x, [[-1, 1, col]]);
    cinta(c, curva([[10, -16], [16.5, -14.5], [19.5, -20], [19, -28], [22, -32.5]]), (t) => 4.4 - t * 2 + x, [[-1, 1, col]]); cinta(c, curva([[19.5, -32.6], [23.5, -33], [28, -31]]), (t) => 2.9 - t * 1.3 + x, [[-1, 1, col]]);
    cinta(c, curva([[-19, -16], [-22, -11], [-21.5, -6]]), () => 0.9 + x, [[-1, 1, col]]);
  };
  for (const [ps, col] of patas) { cinta(c, curva(ps), (t) => 2.9 - t * 1.2, [[-1, 1, SOMBRA]]); if (col !== SOMBRA) cinta(c, curva(ps), (t) => 1.9 - t * 0.9, [[-1, 1, col]]); else cinta(c, curva(ps), (t) => 1.7 - t * 0.8, [[-1, 1, ORO]]); }
  forma(1.1, SOMBRA); forma(0, ORO);
  // Manta, carga de seda y riendas.
  poli(c, [[-8, -28.5], [5.5, -28.5], [8.5, -12.5], [-11, -12.5]], SOMBRA); poli(c, [[-7, -27.5], [4.5, -27.5], [7.3, -13.5], [-9.8, -13.5]], manta); c.fillStyle = MARFIL; c.fillRect(-9.2, -16.4, 16, 1.3); for (const x of [-6, -1.3, 3.4]) disco(c, x, -20.6, 1.7, borla);
  for (const [x, col] of [[-5, MARFIL], [2.4, borla]] as [number, string][]) { disco(c, x, -30.5, 4.6, SOMBRA); disco(c, x, -30.5, 3.6, col); disco(c, x, -30.5, 1.3, SOMBRA); }
  c.strokeStyle = GRANA; c.lineWidth = 1.2; c.beginPath(); c.moveTo(24, -32); c.quadraticCurveTo(15, -26, 6, -27); c.stroke(); disco(c, 22.6, -33.3, 0.9, SOMBRA); disco(c, 19.5, -25, 1.7, borla);
}
function palma(c: C): void {
  cinta(c, curva([[0, 0], [1, -14], [0, -27]]), (t) => 2.3 - t * 0.8, [[-1, 1, SOMBRA], [-0.55, 0.55, ORO]]);
  for (const [g, l] of [[-2.85, 13], [-0.29, 13], [-2.3, 13.5], [-0.84, 13.5], [-1.57, 11]] as P[]) { hoja(c, 0, -27, g, l + 1.2, 3.3, SOMBRA); hoja(c, 0, -27, g, l, 2.3, JADE); } for (const x of [-3, 0, 3]) disco(c, x, -24.6, 1.6, GRANA);
}
function estrella8(c: C, x: number, y: number, r: number, col: string): void { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, q = i % 2 ? r * 0.765 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }

function aCuadricula(w0: number, h0: number, pinta: (c: C) => void, finura = FINURA, FINO = 3): Uint8Array {
  const w = w0 * finura, h = h0 * finura;
  // También corre fuera de la página, donde no hay documento (hd.ts).
  const cv = typeof document === "undefined" ? (new OffscreenCanvas(w * FINO, h * FINO) as unknown as HTMLCanvasElement) : document.createElement("canvas"); cv.width = w * FINO; cv.height = h * FINO;
  const c = cv.getContext("2d", { willReadFrequently: true })!; c.scale(FINO * finura, FINO * finura); c.lineCap = "round"; c.lineJoin = "round"; pinta(c);
  const W = cv.width, d = new Uint32Array(c.getImageData(0, 0, W, cv.height).data.buffer), rgb = SEDAS.map((s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))), out = new Uint8Array(w * h), N = rgb.length, votos = new Uint8Array(N);
  // Cada casilla toma la seda que más la cubre: el escalonado de un dibujo tejido, no un borde borroso.
  let visto = -1, k = 0, voto = 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    votos.fill(0);
    for (let j = 0; j < FINO; j++) for (let i = 0, p = (y * FINO + j) * W + x * FINO; i < FINO; i++, p++) {
      // Casi siempre es el mismo color que el punto anterior: no hay que volver a buscar su seda.
      if (d[p] !== visto) { visto = d[p]; const r = visto & 255, g = (visto >> 8) & 255, b = (visto >> 16) & 255; let m = 1e9; for (let n = 0; n < N; n++) { const q = rgb[n], e = (q[0] - r) ** 2 + (q[1] - g) ** 2 + (q[2] - b) ** 2; if (e < m) { m = e; k = n; } } voto = m < 60 ? 2 : 1; }
      votos[k] += voto;
    }
    let mejor = 0; for (let n = 1; n < N; n++) if (votos[n] > votos[mejor]) mejor = n; out[(h - 1 - y) * w + x] = mejor;
  }
  return out;
}

/** Un tramo de tela: lo que teje un juego de tarjetas. */
export interface Tramo { filas: number; casillas: Uint8Array }
type Pinta = [number, (c: C) => void];

/** Tela de la portada: medallones con las aves reales. */
const PORTADA: Pinta = [RAPORT, (c) => {
    c.fillStyle = GRANA; c.fillRect(0, 0, HILOS, RAPORT);
    for (const x of [0, 192, 384]) { c.save(); c.translate(x, 96); medallon(c); c.restore(); }
    for (const x of [96, 288]) for (const y of [0, 192]) { c.save(); c.translate(x, y); intersticio(c); c.restore(); }
    for (const x of [0, 192, 384]) for (const y of [0, 192]) roseta(c, x, y, 9.6, 8, MARFIL, ORO);
    for (const x of [96, 288]) roseta(c, x, 96, 9.6, 8, MARFIL, ORO);
  }];

/** Simurgh que mira a la derecha: cabeza de perro, garras de león, alas de águila y cola de pavo real. */
function simurgh(c: C): void {
  const cola = curva([[-12, 17], [-34, 23], [-54, 10], [-59, -14], [-48, -37], [-28, -47]], 100), wc = (t: number): number => (4 + 12.5 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5)) * Math.min(1, (1 - t) * 4.5 + 0.12);
  cinta(c, cola, (t) => wc(t) + 1.5, [[-1, 1, SOMBRA]]); const enCola = cinta(c, cola, wc, [[-1, 1, JADE], [-1, -0.78, ORO], [0.78, 1, ORO]]);
  for (let i = 0; i < 9; i++) for (const k of i % 2 ? [-0.36, 0.36] : [0]) { const t = 0.2 + i * 0.083, r = Math.min(5.2, wc(t) * 0.36), [x, y] = enCola(t, k); disco(c, x, y, r, SOMBRA); disco(c, x, y, r - 0.9, i % 2 ? MARFIL : ORO); disco(c, x, y, r * 0.48, i % 2 ? GRANA : ANIL); }
  // Garras: dos firmes y una levantada.
  for (const [ps, col] of [[[[-8, 16], [-13, 26], [-6, 33], [-8, 43]], ORO], [[[12, 14], [15, 26], [12, 34], [14, 43]], ORO], [[[17, 6], [30, 13], [36, 5], [43, 2]], MARFIL]] as [P[], string][]) {
    const e = curva(ps); cinta(c, e, (t) => 6.2 - t * 2.4, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 4.9 - t * 2.2, [[-1, 1, col]]); const [x, y] = ps[3]; disco(c, x + 2, y, 4.4, SOMBRA); disco(c, x + 2, y, 3.2, col); for (const d of [-1.8, 0.4, 2.6]) disco(c, x + 4.4, y + d, 0.9, GRANA);
  }
  const eje = curva([[-19, 15], [-6, 16], [8, 10], [17, -3], [20, -18], [25, -30]], 100), w = (t: number): number => (t < 0.35 ? 6 + 7 * Math.sin((t / 0.35) * Math.PI * 0.5) : 13 - 6 * Math.min(1, (t - 0.35) / 0.5));
  cinta(c, eje, (t) => w(t) + 1.5, [[-1, 1, SOMBRA]]); const cuerpo = cinta(c, eje, w, [[-1, 1, ORO]]);
  for (let f = 0; f < 17; f++) for (let k = -2; k <= 2; k++) { const t = 0.26 + f * 0.031, q = (k + (f % 2) * 0.5) * 0.4; if (Math.abs(q) > 0.86) continue; const [x, y] = cuerpo(t, q); disco(c, x, y, 1.8, f % 3 === 1 ? JADE : GRANA); disco(c, x + 0.7, y - 0.9, 1.25, ORO); }
  // Collar de perlas.
  { const [ax, ay] = cuerpo(0.82, -1.1), [bx, by] = cuerpo(0.82, 1.1); c.strokeStyle = SOMBRA; c.lineWidth = 6.4; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); for (const q of [-0.9, -0.3, 0.3, 0.9]) { const [x, y] = cuerpo(0.82, q); disco(c, x, y, 1.9, MARFIL); } }
  // Cabeza: orejas, hocico abierto y lengua.
  for (const [ps, col] of [[[[17, -36], [14, -53], [25, -42]], ORO], [[[23, -40], [25, -55], [31, -40]], MARFIL]] as [P[], string][]) { c.lineWidth = 3; c.strokeStyle = SOMBRA; c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.stroke(); poli(c, ps, col); }
  poli(c, [[24, -44], [38, -41], [51, -36], [52, -30], [40, -29], [48, -23], [45, -19], [32, -20], [22, -24]], SOMBRA); disco(c, 26, -33, 11, SOMBRA); disco(c, 26, -33, 9.6, ORO);
  poli(c, [[26, -42], [38, -39.4], [49.4, -35], [50, -31.4], [36, -30.6], [30, -28]], ORO); poli(c, [[30, -27], [38, -26.4], [45.6, -22.4], [44, -20.6], [32, -21.6]], ORO); poli(c, [[33, -28.4], [47, -28], [51, -25.6], [40, -26.2]], GRANA);
  for (const x of [38, 42, 46]) poli(c, [[x, -31], [x + 2.4, -31], [x + 1.2, -28.4]], MARFIL);
  disco(c, 49, -34.6, 1.7, SOMBRA); disco(c, 31, -36, 3.1, MARFIL); disco(c, 31.8, -36, 1.6, SOMBRA); for (const [x, y] of [[19, -26], [17, -32], [18.5, -38]] as P[]) { disco(c, x, y, 3.2, SOMBRA); disco(c, x, y, 2.2, JADE); }
  // Ala levantada, con su roseta en el hombro.
  const plumas: [P[], string][] = [
    [[[-4, 6], [-18, 3], [-29, -6], [-34, -19], [-27, -24]], JADE], [[[-3, 4], [-15, -2], [-23, -13], [-26, -27], [-18, -33]], MARFIL], [[[-2, 2], [-11, -7], [-17, -20], [-18, -35], [-10, -41]], ANIL],
    [[[0, 0], [-7, -12], [-10, -26], [-9, -42], [-1, -47]], JADE], [[[3, 0], [-2, -14], [-3, -28], [-1, -41], [6, -44]], MARFIL],
  ];
  for (const [ps, col] of plumas) { const e = curva(ps), f = (t: number): number => 4.5 * Math.min(1, 0.6 + t) * Math.min(1, (1 - t) * 3.2 + 0.28); cinta(c, e, (t) => f(t) + 1.2, [[-1, 1, SOMBRA]]); cinta(c, e, f, [[-1, 1, col], [0.35, 1, ORO]]); }
  disco(c, 0, 5, 10.4, SOMBRA); disco(c, 0, 5, 9, MARFIL); disco(c, 0, 5, 6.8, GRANA); for (let i = 0; i < 7; i++) disco(c, Math.cos((i / 7) * TAU) * 4.4, 5 + Math.sin((i / 7) * TAU) * 4.4, 1.6, ORO); disco(c, 0, 5, 2, MARFIL);
}
function granada(c: C, x: number, y: number, r: number): void {
  poli(c, [[x - r * 0.5, y - r * 0.8], [x - r * 0.62, y - r * 1.75], [x, y - r * 1.25], [x + r * 0.62, y - r * 1.75], [x + r * 0.5, y - r * 0.8]], ORO); disco(c, x, y, r + 1.2, SOMBRA); disco(c, x, y, r, ORO); disco(c, x, y, r * 0.74, SOMBRA);
  for (let i = 0; i < 6; i++) disco(c, x + Math.cos((i / 6) * TAU) * r * 0.42, y + Math.sin((i / 6) * TAU) * r * 0.42, r * 0.19, MARFIL); disco(c, x, y, r * 0.19, MARFIL);
}
/** Rama que sale del tronco, con hojas a los dos lados. */
function rama(c: C, ps: P[], ancho: number, hojas: number): void {
  const e = curva(ps, 80), n = e.length - 1; for (let i = 0; i < hojas; i++) { const t = 0.16 + (i / hojas) * 0.76, k = Math.round(t * n), a = e[Math.max(0, k - 1)], b = e[Math.min(n, k + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]) + (i % 2 ? 0.95 : -0.95), l = 15 - t * 3; hoja(c, e[k][0], e[k][1], g, l + 1.6, 4.9, SOMBRA); hoja(c, e[k][0], e[k][1], g, l, 3.7, i % 3 === 1 ? ORO : i % 3 ? MARFIL : JADE, SOMBRA); }
  cinta(c, e, (t) => ancho * (1 - t * 0.6) + 1.1, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => ancho * (1 - t * 0.6), [[-1, 1, JADE], [-1, -0.3, ORO]]);
}
function pez(c: C, x: number, y: number, s: number): void {
  c.save(); c.translate(x, y); c.scale(s, 1); poli(c, [[-9, 0], [-18, -7], [-15.5, 0], [-18, 7]], SOMBRA); poli(c, [[-10, 0], [-16.4, -5], [-14, 0], [-16.4, 5]], GRANA); hoja(c, -13, 0, 0, 27, 6.4, SOMBRA); hoja(c, -11.6, 0, 0, 24, 5, ORO);
  for (const [i, j] of [[-3, -1.6], [-3, 1.8], [1, 0], [1, -3], [1, 3]] as P[]) disco(c, i, j, 1.05, GRANA); disco(c, 7.4, -1, 1.5, MARFIL); disco(c, 7.7, -1, 0.8, SOMBRA); c.restore();
}
/** La gran figura del nivel 1, de abajo hacia arriba: perlas, agua, caravana, aves reales ante el árbol y simurgh. */
const ARBOL: Pinta = [588, (c) => {
  const H = 620, mitades = (f: () => void): void => { for (const s of [1, -1]) { c.save(); c.translate(192, 0); c.scale(s, 1); f(); c.restore(); } };
  c.fillStyle = GRANA; c.fillRect(0, 0, HILOS, H);
  for (let y = 40; y < 520; y += 11) for (let x = 28 + ((y / 11) & 1) * 5.5; x < 358; x += 11) disco(c, x, y, 0.85, ORO);
  // Agua con peces y lotos.
  c.fillStyle = ANIL; c.fillRect(0, 526, HILOS, 48); c.lineCap = "round";
  for (const [y, col, w] of [[529, MARFIL, 2.6], [536, JADE, 2.2], [556, JADE, 1.8], [566, MARFIL, 1.8]] as [number, string, number][]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = 0; x <= HILOS; x += 2) c.lineTo(x, y + Math.sin((x - 192) / 6) * 2.4); c.stroke(); }
  mitades(() => { pez(c, -140, 546, 1); pez(c, -96, 548, 1); pez(c, -52, 546, 1); }); palmeta(c, 192, 560, -Math.PI / 2, 22, MARFIL, ORO);
  // Tronco y raíces.
  mitades(() => {
    for (const [ps, w] of [[[[0, 500], [-10, 516], [-26, 520], [-44, 525]], 5], [[[0, 508], [-6, 520], [-16, 526]], 4]] as [P[], number][]) { const e = curva(ps); cinta(c, e, (t) => w * (1 - t * 0.7) + 1.2, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => w * (1 - t * 0.7), [[-1, 1, ORO]]); }
  });
  c.fillStyle = SOMBRA; c.fillRect(185, 240, 14, 284); c.fillStyle = JADE; c.fillRect(186.6, 240, 10.8, 284); c.fillStyle = ORO; c.fillRect(190.4, 240, 3.2, 284);
  for (let y = 262; y < 520; y += 22) { c.fillStyle = SOMBRA; c.fillRect(183, y - 1, 18, 6); c.fillStyle = ORO; c.fillRect(183.6, y, 16.8, 4); disco(c, 192, y + 2, 1.5, GRANA); }
  // Caravana que llega al árbol por los dos lados.
  c.fillStyle = SOMBRA; c.fillRect(0, 521, HILOS, 5); c.fillStyle = ORO; c.fillRect(0, 522, HILOS, 2.4);
  mitades(() => { for (const [x, m, b] of [[-134, JADE, GRANA], [-76, ANIL, JADE]] as [number, string, string][]) { c.save(); c.translate(x, 521); c.scale(1.18, 1.3); camello(c, m, b); c.restore(); } c.save(); c.translate(-105, 521); c.scale(0.86, 1.36); palma(c); c.restore(); c.save(); c.translate(-33, 521); c.scale(0.72, 1.16); palma(c); c.restore(); });
  // Tarima de perlas para las aves.
  c.fillStyle = SOMBRA; c.fillRect(36, 449, 312, 11); c.fillStyle = ORO; c.fillRect(38, 450.4, 308, 2); c.fillRect(38, 456.8, 308, 2); for (let x = 42; x < 346; x += 7.5) disco(c, x, 454.8, 1.9, MARFIL);
  mitades(() => { palmeta(c, -26, 461, Math.PI * 0.62, 16, JADE, ORO); palmeta(c, -150, 461, Math.PI * 0.5, 15, ORO, JADE); });
  // Copa: ramas cargadas de granadas que abrazan la rueda.
  mitades(() => {
    rama(c, [[0, 268], [-34, 266], [-72, 262], [-108, 244], [-140, 214], [-152, 178]], 4.6, 13); rama(c, [[-2, 284], [-44, 288], [-92, 280], [-126, 262], [-153, 250]], 3.4, 9);
    granada(c, -154, 160, 10); granada(c, -66, 285, 8.4); granada(c, -118, 220, 7.6); granada(c, -156, 262, 7);
    rama(c, [[-164, 136], [-150, 104], [-146, 74], [-128, 52]], 3, 7); granada(c, -120, 48, 8); palmeta(c, -152, 50, -Math.PI * 0.25, 22, JADE, ORO);
  });
  // Aves reales y ramas bajas.
  mitades(() => {
    rama(c, [[0, 440], [-10, 428], [-22, 424], [-30, 430]], 2.4, 3); rama(c, [[0, 330], [-10, 318], [-14, 300], [-8, 286]], 2.4, 3);
    c.save(); c.translate(-10, 366); c.scale(1.86, 1.9); ave(c); c.restore();
    // Orilla de flores.
    for (const [y, a, b] of [[430, JADE, ORO], [396, ORO, MARFIL], [362, JADE, ORO], [328, ORO, MARFIL], [294, JADE, ORO]] as [number, string, string][]) { c.fillStyle = JADE; c.fillRect(-152.9, y, 1.8, 24); for (const g of [0.2, 0.8]) { hoja(c, -152, y + 21, -Math.PI * g, 13, 4.6, SOMBRA); hoja(c, -152, y + 21, -Math.PI * g, 11.6, 3.4, a, SOMBRA); } roseta(c, -152, y, 8.4, 7, b === ORO ? MARFIL : ORO, GRANA); }
  });
  // Rueda de perlas con el simurgh.
  c.save(); c.translate(192, 144); disco(c, 0, 0, 108, ORO); disco(c, 0, 0, 106, SOMBRA); disco(c, 0, 0, 104.8, ANIL); disco(c, 0, 0, 84, ORO); disco(c, 0, 0, 81.6, SOMBRA); disco(c, 0, 0, 80.4, GRANA);
  for (let i = 0; i < 36; i++) if (i % 9) { const g = (i / 36) * TAU, x = Math.cos(g) * 94.4, y = Math.sin(g) * 94.4; disco(c, x, y, 7.2, SOMBRA); disco(c, x, y, 6.2, MARFIL); disco(c, x, y, 2.3, i % 2 ? GRANA : JADE); } for (let i = 0; i < 4; i++) roseta(c, Math.cos((i * TAU) / 4) * 94.4, Math.sin((i * TAU) / 4) * 94.4, 11.5, 8, MARFIL, ORO);
  for (let y = -70; y <= 70; y += 10) for (let x = -70 + ((y / 10) & 1) * 5; x <= 70; x += 10) if (Math.hypot(x, y) < 75) disco(c, x, y, 0.85, ORO);
  c.save(); c.translate(5, 3); c.scale(1.14, 1.14); simurgh(c); c.restore(); c.restore();
  // Orillas y cenefas.
  for (const x of [0, 362]) { c.fillStyle = SOMBRA; c.fillRect(x, 32, 22, 556); c.fillStyle = ORO; c.fillRect(x + 1, 32, 1.8, 556); c.fillRect(x + 19.2, 32, 1.8, 556); for (let y = 43; y < 580; y += 14.6) { disco(c, x + 11, y, 5.4, MARFIL); disco(c, x + 11, y, 2, Math.round(y / 14.6) % 2 ? GRANA : JADE); } }
  c.fillStyle = SOMBRA; c.fillRect(0, 572, HILOS, 16); c.fillStyle = ORO; c.fillRect(0, 586.4, HILOS, 1.6); c.fillStyle = ORO; c.fillRect(0, 572, HILOS, 1.5); for (let x = 8; x < HILOS; x += 16) { disco(c, x, 580.6, 5.3, MARFIL); disco(c, x, 580.6, 1.9, (x / 8) % 4 === 1 ? GRANA : JADE); }
  c.save(); c.translate(0, 32); c.scale(1, -1); cenefa(c, HILOS); c.restore();
}];

/** Las franjas de los octavos, del zigzag al gran medallón: juntas hacen la figura del nivel 2. */
const OCTAVOS: Pinta[] = [
  [24, (c) => {
    c.fillStyle = ANIL; c.fillRect(0, 0, HILOS, 24); c.fillStyle = ORO; c.fillRect(0, 0, HILOS, 1.4); c.fillRect(0, 22.6, HILOS, 1.4); c.lineJoin = "miter";
    for (const [y, col, w] of [[7, MARFIL, 2.6], [12, GRANA, 3.4], [17, JADE, 2.6]] as [number, string, number][]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = -12; x <= HILOS + 12; x += 12) c.lineTo(x, y + ((x / 12) & 1 ? 3.4 : -3.4)); c.stroke(); } c.lineJoin = "round";
  }],
  [48, (c) => {
    c.fillStyle = SOMBRA; c.fillRect(0, 0, HILOS, 48);
    for (let y = 0; y <= 48; y += 24) for (let x = 0; x <= HILOS; x += 24) { c.save(); c.translate(x + 12, y + 12); c.rotate(Math.PI / 4); c.fillStyle = (x / 24 + y / 24) & 1 ? JADE : GRANA; c.fillRect(-7.4, -7.4, 14.8, 14.8); c.fillStyle = ORO; c.fillRect(-2.6, -2.6, 5.2, 5.2); c.restore(); }
    for (let y = 0; y <= 48; y += 24) for (let x = 0; x <= HILOS; x += 24) { estrella8(c, x, y, 12, ORO); estrella8(c, x, y, 10.4, ANIL); estrella8(c, x, y, 6.6, MARFIL); estrella8(c, x, y, 3.6, GRANA); }
    c.fillStyle = ORO; c.fillRect(0, 0, HILOS, 1.6); c.fillRect(0, 46.4, HILOS, 1.6);
  }],
  [56, (c) => {
    c.fillStyle = GRANA; c.fillRect(0, 0, HILOS, 56); c.fillStyle = SOMBRA; c.fillRect(0, 0, HILOS, 7); c.fillRect(0, 49, HILOS, 7); c.fillStyle = ORO; for (const y of [0, 6.4, 48, 54.6]) c.fillRect(0, y, HILOS, 1.4);
    for (let x = 4; x < HILOS; x += 8) for (const y of [3.9, 51.9]) disco(c, x, y, 2, MARFIL);
    for (let x = 0; x < HILOS; x += 9) for (const y of [12, 17]) disco(c, x + (y > 12 ? 4.5 : 0), y, 0.8, ORO);
    for (let i = 0; i < 6; i++) { c.save(); c.translate(24 + i * 64, 47); c.scale(0.9, 0.95); camello(c, i % 2 ? JADE : ANIL, i % 2 ? GRANA : JADE); c.restore(); c.save(); c.translate(61.5 + i * 64, 47); c.scale(0.74, 1.02); palma(c); c.restore(); }
  }],
  // Huerto de granados: fruta y palmeta, una tras otra.
  [44, (c) => {
    c.fillStyle = ANIL; c.fillRect(0, 0, HILOS, 44); c.fillStyle = SOMBRA; c.fillRect(0, 0, HILOS, 6); c.fillRect(0, 38, HILOS, 6); c.fillStyle = ORO; for (const y of [0, 5.2, 37.4, 42.6]) c.fillRect(0, y, HILOS, 1.4);
    for (let x = 4; x < HILOS; x += 8) for (const y of [3.3, 40.9]) disco(c, x, y, 1.5, MARFIL);
    for (let i = 0; i < 8; i++) { const x = 24 + i * 48; granada(c, x, 23, 9.4); for (const k of [-1, 1]) { hoja(c, x + k * 7, 33, -Math.PI / 2 + k * 0.95, 13, 4.4, SOMBRA); hoja(c, x + k * 7, 33, -Math.PI / 2 + k * 0.95, 11.6, 3.2, JADE); } }
    for (let i = 0; i <= 8; i++) { palmeta(c, i * 48, 35, -Math.PI / 2, 22, i % 2 ? MARFIL : ORO, GRANA); }
  }],
  [CENEFA, (c) => cenefa(c, HILOS)],
  // Un solo medallón de orillo a orillo, con doble rueda: perlas y caravana de estrellas.
  [HILOS, (c) => {
    c.fillStyle = GRANA; c.fillRect(0, 0, HILOS, HILOS);
    for (const x of [0, HILOS]) for (const y of [0, HILOS]) { c.save(); c.translate(x, y); c.scale(1.45, 1.45); intersticio(c); c.restore(); }
    c.save(); c.translate(192, 192);
    disco(c, 0, 0, 188, ORO); disco(c, 0, 0, 185.6, SOMBRA); disco(c, 0, 0, 184, JADE); disco(c, 0, 0, 156, ORO); disco(c, 0, 0, 154, SOMBRA);
    for (let i = 0; i < 40; i++) { const g = (i / 40) * TAU, x = Math.cos(g) * 170, y = Math.sin(g) * 170; if (i % 5) { palmeta(c, Math.cos(g) * 163, Math.sin(g) * 163, g, 15, i % 2 ? MARFIL : ORO, GRANA); } else { estrella8(c, x, y, 14, ORO); estrella8(c, x, y, 12.4, ANIL); estrella8(c, x, y, 7.6, MARFIL); estrella8(c, x, y, 4, GRANA); } }
    c.scale(1.68, 1.68); medallon(c); c.restore();
  }],
];
const FRANJAS: Pinta = [OCTAVOS.reduce((n, [h]) => n + h, 0), (c) => { let y = OCTAVOS.reduce((n, [h]) => n + h, 0); for (const [h, pinta] of OCTAVOS) { y -= h; c.save(); c.translate(0, y); c.beginPath(); c.rect(0, 0, HILOS, h); c.clip(); pinta(c); c.restore(); } }];
/** Caballo que mira a la derecha: al galope, o de pie con una mano levantada y alas, como en las sedas sogdianas. */
function caballo(c: C, pelo: string, manta: string, crin: string, alado: boolean): void {
  type Pata = [P[], boolean];
  const patas: Pata[] = alado
    ? [[[[-15, 6], [-12, 17], [-17, 27], [-12, 40]], true], [[[12, 6], [16, 18], [13, 29], [15, 40]], true], [[[-22, 4], [-26, 15], [-22, 26], [-25, 40]], false], [[[17, 3], [30, 6], [35, 16], [27, 23]], false]]
    : [[[[-17, 6], [-26, 15], [-37, 14], [-45, 21]], true], [[[13, 6], [24, 15], [36, 12], [43, 18]], true], [[[-21, 3], [-34, 8], [-43, 3], [-54, 8]], false], [[[17, 2], [31, 5], [42, -2], [52, 2]], false]];
  const pata = ([ps, lejos]: Pata): void => { const e = curva(ps), g = (t: number): number => 6.6 * (1 - t) ** 1.3 + 2.3; cinta(c, e, (t) => g(t) + 1.4, [[-1, 1, SOMBRA]]); cinta(c, e, g, [[-1, 1, lejos ? (pelo === MARFIL ? ORO : MARFIL) : pelo]]); const [x, y] = ps[3], [ax, ay] = ps[2], an = Math.atan2(y - ay, x - ax); c.save(); c.translate(x, y); c.rotate(an); c.fillStyle = SOMBRA; c.fillRect(-1, -3.8, 5.6, 7.6); c.fillStyle = crin; c.fillRect(-3.6, -3, 2.2, 6); c.restore(); };
  for (const p of patas) if (p[1]) pata(p);
  // Cola anudada con listón.
  const cola = curva(alado ? [[-27, -5], [-38, -6], [-43, 8], [-40, 24]] : [[-27, -6], [-40, -14], [-52, -12], [-64, -19]]), gc = (t: number): number => 2.4 + 4.4 * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** 0.8;
  cinta(c, cola, (t) => gc(t) + 1.4, [[-1, 1, SOMBRA]]); const enCola = cinta(c, cola, gc, [[-1, 1, crin], [-0.25, 0.25, ORO]]); for (const t of [0.22, 0.34]) { const [x, y] = enCola(t, 0); disco(c, x, y, 3.6, SOMBRA); disco(c, x, y, 2.5, MARFIL); }
  for (const p of patas) if (!p[1]) pata(p);
  const cuerpo = curva([[-25, -1], [-13, -3], [3, -1.5], [18, -4]]), gq = (t: number): number => 11.4 + 2.4 * Math.cos(t * TAU), cuello = curva([[14, -5], [23, -17], [26, -30], [31, -39]]), gn = (t: number): number => 11 - 5.6 * t, cara = curva([[29, -40], [37, -36], [46, -27]]), gh = (t: number): number => 6.4 - 2.6 * t;
  // Crin recortada, en almenas.
  const almena = (d: number, col: string): void => { for (let i = 0; i < 7; i++) { const t = 0.12 + i * 0.13, k = Math.round(t * 60), [x, y] = cuello[k], [u, v] = cuello[Math.min(60, k + 1)], an = Math.atan2(v - y, u - x) - Math.PI / 2; hoja(c, x + Math.cos(an) * gn(t) * 0.6, y + Math.sin(an) * gn(t) * 0.6, an, 10 - i * 0.3 + d, 3.3 + d, col); } };
  almena(1.3, SOMBRA); almena(0, crin);
  const forma = (x: number, col: string): void => { disco(c, -23, -1.5, 13 + x, col); disco(c, 16, -3.5, 12 + x, col); cinta(c, cuerpo, (t) => gq(t) + x, [[-1, 1, col]]); cinta(c, cuello, (t) => gn(t) + x, [[-1, 1, col]]); cinta(c, cara, (t) => gh(t) + x, [[-1, 1, col]]); disco(c, 46, -27, 3.7 + x, col); disco(c, 31, -40, 6 + x, col); };
  for (const [x, l] of [[27, 12], [33, 12.5]] as P[]) hoja(c, x, -43, -Math.PI * 0.53, l + 1.6, 4.4, SOMBRA); forma(1.5, SOMBRA); forma(0, pelo); for (const [x, l] of [[27, 12], [33, 12.5]] as P[]) hoja(c, x, -43, -Math.PI * 0.53, l, 2.9, pelo);
  // Cara, cabezada y riendas.
  disco(c, 36, -38.6, 2.7, pelo === MARFIL ? ORO : MARFIL); disco(c, 36.6, -38.4, 1.5, SOMBRA); disco(c, 47, -27.6, 1, SOMBRA); c.strokeStyle = GRANA; c.lineWidth = 1.7; c.beginPath(); c.moveTo(38.5, -28.5); c.lineTo(44, -34); c.moveTo(29, -33); c.lineTo(36, -44.5); c.stroke(); c.beginPath(); c.moveTo(40, -29.5); c.quadraticCurveTo(31, -17, 14, -14); c.stroke();
  // Pechera de perlas.
  for (let i = 0; i < 6; i++) { const g = -0.95 + i * 0.36, x = 11 + Math.cos(g) * 15, y = -6 + Math.sin(g) * 14; disco(c, x, y, 3, SOMBRA); disco(c, x, y, 2, i % 2 ? GRANA : MARFIL); }
  if (!alado) {
    poli(c, [[-15, -18], [8, -17], [11, 8], [-17, 8]], SOMBRA); poli(c, [[-13.6, -16.6], [6.8, -15.7], [9.4, 6.6], [-15.4, 6.6]], manta); c.fillStyle = ORO; c.fillRect(-15, 2.6, 24, 1.8); for (let x = -12; x < 9; x += 4.6) disco(c, x, 5.3, 1, MARFIL); roseta(c, -3.4, -5.6, 7, 7, MARFIL, ORO); return;
  }
  // Ala: tres órdenes de plumas que se enroscan en la punta.
  const plumas: [P[], string][] = [[[[-2, -4], [-16, -12], [-29, -26], [-34, -42], [-26, -49]], GRANA], [[[0, -5], [-11, -17], [-21, -33], [-24, -49], [-15, -56]], MARFIL], [[[2, -6], [-5, -20], [-12, -37], [-13, -54], [-4, -60]], JADE], [[[5, -6], [1, -22], [-3, -38], [-2, -53], [6, -57]], GRANA]];
  for (const [ps, col] of plumas) { const e = curva(ps), f = (t: number): number => 5.2 * Math.min(1, 0.6 + t) * Math.min(1, (1 - t) * 3.2 + 0.3); cinta(c, e, (t) => f(t) + 1.4, [[-1, 1, SOMBRA]]); cinta(c, e, f, [[-1, 1, col], [0.3, 1, ORO]]); }
  disco(c, 1, -3, 11.4, SOMBRA); disco(c, 1, -3, 10, ORO); disco(c, 1, -3, 7.6, JADE); for (let i = 0; i < 8; i++) disco(c, 1 + Math.cos((i / 8) * TAU) * 5, -3 + Math.sin((i / 8) * TAU) * 5, 1.5, MARFIL); disco(c, 1, -3, 2.3, GRANA);
}
function cipres(c: C, h: number, a: number): void { c.fillStyle = SOMBRA; c.fillRect(-2.6, -h * 0.14, 5.2, h * 0.14); hoja(c, 0, -h * 0.08, -Math.PI / 2, h * 0.93, a + 1.6, SOMBRA); hoja(c, 0, -h * 0.1, -Math.PI / 2, h * 0.88, a, JADE); for (let y = h * 0.2; y < h * 0.82; y += 9) { const w = a * 0.62 * Math.sin((y / h) * Math.PI) ** 0.8; for (const k of [-1, 1]) cinta(c, curva([[0, -y], [k * w * 0.5, -y - 3], [k * w, -y - 8]], 12), () => 0.9, [[-1, 1, ORO]]); } }

/** Figura del nivel 3: galope por la estepa, y detrás la puerta de Samarcanda con los caballos alados. */
const PUERTA: Pinta = [588, (c) => {
  const mitades = (f: () => void): void => { for (const k of [1, -1]) { c.save(); c.translate(192, 0); c.scale(k, 1); f(); c.restore(); } };
  // Contorno del arco apuntado, a `d` hilos de su borde.
  const arco = (d: number): void => { const w = 138 - d, y0 = 448, a = 196, pico = 74 + d * 1.25; c.beginPath(); c.moveTo(-w, y0); c.lineTo(-w, a); c.bezierCurveTo(-w, a - 62, -w * 0.46, pico + 30, 0, pico); c.bezierCurveTo(w * 0.46, pico + 30, w, a - 62, w, a); c.lineTo(w, y0); c.closePath(); };
  c.fillStyle = GRANA; c.fillRect(0, 0, HILOS, 588);
  // Enjutas: ramas con granadas sobre campo de puntos.
  for (let y = 44; y < 450; y += 10) for (let x = 4 + ((y / 10) & 1) * 5; x < HILOS; x += 10) disco(c, x, y, 0.85, ORO);
  mitades(() => { rama(c, [[-150, 200], [-146, 150], [-120, 112], [-78, 82], [-34, 56]], 3.4, 15); rama(c, [[-146, 150], [-156, 118], [-146, 88], [-120, 76]], 2.8, 7); granada(c, -114, 74, 11); granada(c, -66, 58, 8); granada(c, -152, 70, 8); granada(c, -28, 50, 6.6);
    for (const [y, a, b] of [[236, ORO, JADE], [282, MARFIL, GRANA], [328, ORO, JADE], [374, MARFIL, GRANA], [420, ORO, JADE]] as [number, string, string][]) { c.fillStyle = JADE; c.fillRect(-156.9, y, 1.8, 30); for (const g of [0.2, 0.8]) { hoja(c, -156, y + 27, -Math.PI * g, 15, 5, SOMBRA); hoja(c, -156, y + 27, -Math.PI * g, 13.4, 3.8, a === ORO ? JADE : ORO, SOMBRA); } roseta(c, -156, y, 10, 8, a, b); } }); palmeta(c, 192, 70, -Math.PI / 2, 27, JADE, ORO);
  // Puerta: oro, perlas, azulejo de estrellas y noche adentro.
  c.save(); c.translate(192, 0); for (const [d, col] of [[0, SOMBRA], [1.6, ORO], [4, SOMBRA], [18, ORO], [20, JADE], [41, ORO], [43, SOMBRA], [44.6, ANIL]] as [number, string][]) { arco(d); c.fillStyle = col; c.fill(); }
  const filo = (d: number, paso: number): P[] => { const w = 138 - d, a = 196, pico = 74 + d * 1.25, ps: P[] = []; for (let y = 440; y > a; y -= 2) ps.push([-w, y]); for (let i = 0; i <= 120; i++) { const t = i / 120, u = 1 - t; ps.push([-(w * u ** 3 + 3 * w * u * u * t + 3 * w * 0.46 * u * t * t), a * u ** 3 + 3 * (a - 62) * u * u * t + 3 * (pico + 30) * u * t * t + pico * t ** 3]); } const out: P[] = []; let s = 0, falta = 0; const L = ps.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]), 0), q = L / Math.round(L / paso); for (let i = 1; i < ps.length; i++) { const l = Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]); while (falta <= s + l) { const t = (falta - s) / l; out.push([ps[i - 1][0] + (ps[i][0] - ps[i - 1][0]) * t, ps[i - 1][1] + (ps[i][1] - ps[i - 1][1]) * t]); falta += q; } s += l; } return out; };
  for (const k of [1, -1]) { c.save(); c.scale(k, 1); filo(11, 13).forEach(([x, y], i) => { disco(c, x, y, 5, MARFIL); disco(c, x, y, 1.9, i % 2 ? GRANA : JADE); }); filo(30.5, 21).forEach(([x, y], i) => { estrella8(c, x, y, 9.4, ORO); estrella8(c, x, y, 8, i % 2 ? GRANA : ANIL); estrella8(c, x, y, 4.4, MARFIL); disco(c, x, y, 1.5, SOMBRA); }); c.restore(); }
  arco(44.6); c.save(); c.clip();
  // Cielo: sol y luna sobre estrellas.
  for (let y = 130, n = 0; y < 330; y += 17, n++) for (let x = -96 + (n % 2) * 12; x < 100; x += 24) { if (Math.hypot(x, y - 192) < 40) continue; estrella8(c, x, y, n % 3 ? 2.3 : 3.2, n % 3 ? ORO : MARFIL); }
  for (let i = 0; i < 16; i++) { const g = (i / 16) * TAU; c.save(); c.translate(0, 192); c.rotate(g); poli(c, [[22, -4.4], [i % 2 ? 31 : 37, 0], [22, 4.4]], i % 2 ? GRANA : ORO); c.restore(); } disco(c, 0, 192, 25, SOMBRA); disco(c, 0, 192, 23.4, ORO); disco(c, 0, 192, 18.6, GRANA); disco(c, 0, 192, 17, MARFIL); disco(c, 6.4, 188.4, 14, ANIL); estrella8(c, 7, 189, 6, ORO);
  c.restore();
  // Jardín: prado, fuente de vida y cipreses.
  c.fillStyle = SOMBRA; c.fillRect(-93.4, 424, 186.8, 24); c.fillStyle = JADE; c.fillRect(-93.4, 426, 186.8, 22); c.fillStyle = ORO; c.fillRect(-93.4, 426, 186.8, 1.8); for (let x = -84; x <= 84; x += 14) { hoja(c, x, 446, -Math.PI / 2 - 0.5, 11, 3, SOMBRA); hoja(c, x, 446, -Math.PI / 2 + 0.5, 11, 3, SOMBRA); disco(c, x, 434, 3, x % 28 ? MARFIL : ORO); disco(c, x, 434, 1.2, GRANA); }
  c.save(); c.translate(0, 428); cipres(c, 186, 21); c.restore(); c.restore();
  mitades(() => { c.save(); c.translate(-50.5, 380); c.scale(0.94, 1.13); caballo(c, MARFIL, GRANA, ORO, true); c.restore(); });
  // Estepa: caballos al galope, cada uno de su color.
  c.fillStyle = SOMBRA; c.fillRect(0, 448, HILOS, 16); c.fillStyle = ORO; c.fillRect(0, 449.4, HILOS, 1.8); c.fillRect(0, 460.8, HILOS, 1.8); for (let x = 6; x < HILOS; x += 12) { disco(c, x, 456, 3.7, MARFIL); disco(c, x, 456, 1.4, (x / 6) % 4 === 1 ? GRANA : JADE); }
  c.fillStyle = ANIL; c.fillRect(0, 464, HILOS, 92); for (let x = 0; x < HILOS; x += 16) for (const [y, d] of [[472, 0], [482, 8]] as P[]) disco(c, x + d, y, 1, ORO);
  c.fillStyle = SOMBRA; c.fillRect(0, 541, HILOS, 15); c.fillStyle = JADE; c.fillRect(0, 542.6, HILOS, 13.4); for (let x = 5; x < HILOS; x += 11) { hoja(c, x, 556, -Math.PI / 2 - 0.35, 10, 2.5, SOMBRA); hoja(c, x, 556, -Math.PI / 2 + 0.35, 10, 2.5, ORO); }
  ([[64, ORO, GRANA, MARFIL], [192, MARFIL, JADE, GRANA], [320, ORO, JADE, MARFIL]] as [number, string, string, string][]).forEach(([x, p, m, k]) => { c.save(); c.translate(x + 2, 518); c.scale(1.02, 1.02); caballo(c, p, m, k, false); c.restore(); });
  // Orillas: almenas arriba, cenefa y perlas abajo.
  for (const x of [0, 366]) { c.fillStyle = SOMBRA; c.fillRect(x, 32, 18, 416); c.fillStyle = ORO; c.fillRect(x + 1, 32, 1.6, 416); c.fillRect(x + 15.4, 32, 1.6, 416); for (let y = 42; y < 446; y += 15) { c.save(); c.translate(x + 9, y); c.rotate(Math.PI / 4); c.fillStyle = Math.round(y / 15) % 2 ? JADE : MARFIL; c.fillRect(-4.2, -4.2, 8.4, 8.4); c.fillStyle = GRANA; c.fillRect(-1.6, -1.6, 3.2, 3.2); c.restore(); } }
  c.fillStyle = SOMBRA; c.fillRect(0, 556, HILOS, 32); c.fillStyle = ORO; c.fillRect(0, 557, HILOS, 1.8); c.fillRect(0, 585.6, HILOS, 2.4);
  for (let i = 0; i < 16; i++) { const x = i * 24 + 12, col = i % 2 ? GRANA : JADE; for (const [w, y] of [[21, 579], [15, 573], [9, 567], [4, 562]] as P[]) { c.fillStyle = col; c.fillRect(x - w / 2, y, w, 6.4); } disco(c, x, 577, 3, MARFIL); disco(c, x, 577, 1.2, SOMBRA); }
  c.save(); c.translate(0, 32); c.scale(1, -1); cenefa(c, HILOS); c.restore();
}];
/** Cuerpo de dragón a lo largo de `eje`, de la cola al cuello: escamas, panza anillada y cresta. */
function dragon(c: C, eje: P[], pelo: string, escama: string, panza: string, cresta: string, lado: number): (t: number, l: number) => P {
  const w = (t: number): number => 1.5 + 11.5 * Math.sin(Math.min(1, t / 0.55) * Math.PI * 0.5) ** 0.9 - 3.2 * Math.max(0, (t - 0.78) / 0.22) ** 1.4;
  // Cresta: llamas que siguen la espalda.
  const guia = cinta(c, eje, w, []), n = 46;
  for (let i = 3; i < n; i++) { const t = i / n, h = Math.min(8.4, 2.6 + w(t) * 0.5); for (const [g, d, col] of [[1.5, 1.7, SOMBRA], [0, 0, i % 2 ? cresta : MARFIL]] as [number, number, string][]) poli(c, [guia(t - 0.0015 * g, -lado * 0.8), guia(Math.min(1, t + 0.0185 + 0.0015 * g), -lado * 0.8), guia(t + 0.001, -lado * (1 + (h + d) / w(t)))], col); }
  cinta(c, eje, (t) => w(t) + 1.7, [[-1, 1, SOMBRA]]); const en = cinta(c, eje, w, [[-1, 1, pelo]]);
  // Escamas en hileras encontradas.
  for (let f = 0; f < 96; f++) { const t = 0.05 + f * 0.0098; if (t > 0.985) break; for (let k = -2; k <= 1; k++) { const l = (k + (f % 2) * 0.5) * 0.42 - 0.02; if (Math.abs(l) > 0.86 || w(t) < 6) continue; const [x, y] = en(t, l * lado), [x2, y2] = en(Math.min(1, t + 0.006), l * lado); disco(c, x, y, w(t) * 0.2, escama); disco(c, x2, y2, w(t) * 0.165, pelo); } }
  // Panza: una banda clara con anillos.
  cinta(c, eje, w, lado > 0 ? [[0.42, 0.52, SOMBRA], [0.52, 1, panza]] : [[-0.52, -0.42, SOMBRA], [-1, -0.52, panza]]);
  c.strokeStyle = SOMBRA; c.lineWidth = 1; for (let i = 6; i < 92; i++) { const a = en(i / 92, lado * 0.5), b = en(i / 92 + 0.003, lado); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  return en;
}
/** Pata con garra: sale del cuerpo en (x, y), dobla en el codo y abre cuatro uñas. */
function garra(c: C, x: number, y: number, a1: number, a2: number, pelo: string, s = 1): void {
  const cx = x + Math.cos(a1) * 17 * s, cy = y + Math.sin(a1) * 17 * s, mx = cx + Math.cos(a2) * 15 * s, my = cy + Math.sin(a2) * 15 * s; c.lineCap = "round"; c.lineJoin = "round";
  for (const [col, g] of [[SOMBRA, 9.4], [pelo, 6.2]] as [string, number][]) { c.strokeStyle = col; c.lineWidth = g * s; c.beginPath(); c.moveTo(x, y); c.lineTo(cx, cy); c.lineTo(mx, my); c.stroke(); }
  for (const g of [-0.95, -0.32, 0.32, 0.95]) { const e = curva([[mx, my], [mx + Math.cos(a2 + g) * 7 * s, my + Math.sin(a2 + g) * 7 * s], [mx + Math.cos(a2 + g * 0.55) * 12.5 * s, my + Math.sin(a2 + g * 0.55) * 12.5 * s]], 16); cinta(c, e, (t) => 3.1 * (1 - t) + 1, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 2.1 * (1 - t) + 0.3, [[-1, 1, MARFIL]]); }
  // Mechón de fuego en el codo.
  for (const g of [-0.5, 0, 0.5]) { hoja(c, cx, cy, a1 + g, 12 * s, 2.6 * s, SOMBRA); hoja(c, cx, cy, a1 + g, 10.4 * s, 1.7 * s, MARFIL); }
}
/** Cabeza que mira a la derecha, con la nuca en (0, 0). */
function cabezaDragon(c: C, pelo: string, melena: string): void {
  // Melena al viento y barbas.
  for (const [x, y, a, l] of [[-2, -7, -2.5, 40], [-4, -2, -2.85, 44], [-4, 4, 3.05, 42], [-1, 9, 2.7, 34], [4, 13, 2.3, 25]] as [number, number, number, number][]) { const e = curva([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 5], [x + Math.cos(a) * l, y + Math.sin(a) * l + 4], [x + Math.cos(a) * l * 1.12, y + Math.sin(a) * l - 3]], 30); cinta(c, e, (t) => 5.4 * (1 - t) ** 0.7 + 1, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 4.2 * (1 - t) ** 0.7 + 0.2, [[-1, 1, melena], [-0.2, 0.2, SOMBRA]]); }
  // Cuernos.
  for (const [dx, dy] of [[0, 0], [7, -2]] as P[]) { const e = curva([[2 + dx, -10 + dy], [-6 + dx, -21 + dy], [-18 + dx, -26 + dy], [-27 + dx, -35 + dy]], 30); cinta(c, e, (t) => 3.9 - t * 2.4, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 2.6 - t * 1.9, [[-1, 1, MARFIL]]); const r = curva([[-10 + dx, -23 + dy], [-12 + dx, -31 + dy], [-9 + dx, -37 + dy]], 12); cinta(c, r, (t) => 2.7 - t * 1.5, [[-1, 1, SOMBRA]]); cinta(c, r, (t) => 1.6 - t, [[-1, 1, MARFIL]]); }
  // Mandíbula de abajo, lengua y fauces.
  const abajo: P[] = [[4, 8], [14, 15], [27, 20], [38, 18], [41, 13], [31, 13], [20, 7], [12, 2]]; c.lineJoin = "round"; c.strokeStyle = SOMBRA; c.lineWidth = 3; poli(c, abajo, SOMBRA); c.stroke(); poli(c, abajo, pelo);
  poli(c, [[11, 2], [22, 8], [33, 12.6], [43, 5], [40, 1], [24, 0]], GRANA); { const e = curva([[16, 5], [27, 9], [38, 7], [47, 9], [51, 5]], 24); cinta(c, e, (t) => 2.3 - t * 1.5, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 1.5 - t, [[-1, 1, ORO]]); }
  // Cráneo y hocico levantado.
  const arriba: P[] = [[-7, 7], [-9, -3], [-3, -12], [8, -15], [17, -11], [25, -8], [33, -9], [39, -14], [46, -12], [49, -4], [45, 2], [33, 3], [22, 2], [13, 5], [6, 10]]; poli(c, arriba, SOMBRA); c.stroke(); poli(c, arriba, pelo);
  // Dientes, nariz, ceja y ojo.
  for (const [x, y, d] of [[43, 1.6, 6], [36, 2.6, 4.4], [29, 2.4, 4]] as [number, number, number][]) poli(c, [[x - 1.9, y], [x + 1.9, y], [x, y + d]], MARFIL); for (const [x, y] of [[36, 14], [28, 13]] as P[]) poli(c, [[x - 1.7, y], [x + 1.7, y], [x, y - 4.2]], MARFIL);
  disco(c, 43.5, -7, 3.1, SOMBRA); disco(c, 43.5, -7, 1.7, GRANA); c.strokeStyle = SOMBRA; c.lineWidth = 1.3; c.beginPath(); c.moveTo(38, -1); c.quadraticCurveTo(28, -3, 20, -1); c.stroke();
  disco(c, 13, -5.5, 6, SOMBRA); disco(c, 13.4, -5.3, 4.5, MARFIL); disco(c, 14.6, -5, 2.3, SOMBRA); for (const [g, l] of [[-2.3, 15], [-2.0, 12], [-2.65, 13]] as P[]) { hoja(c, 12, -11, g, l + 1.6, 3.2, SOMBRA); hoja(c, 12, -11, g, l, 2, melena); }
  // Bigotes.
  for (const ps of [[[44, -11], [56, -19], [66, -13], [74, -21]], [[42, 3], [53, 15], [50, 27], [58, 35]]] as P[][]) { const e = curva(ps, 30); cinta(c, e, (t) => 2.4 - t * 1.3, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 1.35 - t * 0.8, [[-1, 1, ORO]]); }
}
/** Nube de tres rizos con su cola. */
function nube(c: C, x: number, y: number, s: number, col: string, k = 1): void {
  c.save(); c.translate(x, y); c.scale(s * k, s); { const e = curva([[2, 4], [18, 7], [32, 2], [46, 5], [58, 1]], 30); cinta(c, e, (t) => 4.6 * (1 - t) + 1.2, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 3.5 * (1 - t) + 0.3, [[-1, 1, col]]); }
  const rizos: [number, number, number][] = [[-13, 3, 8], [13, 2, 8.4], [0, -5, 11]]; for (const [a, b, r] of rizos) disco(c, a, b, r + 1.4, SOMBRA); for (const [a, b, r] of rizos) { disco(c, a, b, r, col); c.strokeStyle = SOMBRA; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 26; i++) { const g = i * 0.36, d = r * (0.78 - i * 0.027); c.lineTo(a + Math.cos(g) * d * (a < 0 ? -1 : 1), b + Math.sin(g) * d); } c.stroke(); } c.restore();
}
/** Junco de tres velas; la línea de flotación en y = 0. */
function junco(c: C, vela: string, casco: string): void {
  const velas: [number, number, number, number][] = [[-27, 9, 26, 33], [1, 12, 34, 52], [29, 8, 21, 28]];
  for (const [x, , , h] of velas) { c.fillStyle = SOMBRA; c.fillRect(x - 1.3, -15 - h - 7, 2.6, h + 10); poli(c, [[x, -h - 24], [x + 11, -h - 20.5], [x, -h - 17]], SOMBRA); poli(c, [[x + 1, -h - 22.6], [x + 8.5, -h - 20.5], [x + 1, -h - 18.4]], GRANA); }
  for (const [x, a, b, h] of velas) { const p = (d: number): P[] => [[x - a - d, -14 + d], [x + b * 0.52 + d, -14 + d], [x + b * 0.62 + d, -14 - h * 0.55], [x + b * 0.2 + d, -14 - h - d], [x - a * 0.6 - d, -14 - h * 0.86 - d]]; poli(c, p(1.6), SOMBRA); c.save(); const q = p(0); poli(c, q, vela); c.clip(); c.fillStyle = SOMBRA; for (let i = 1; i < 7; i++) c.fillRect(x - 30, -14 - (h * i) / 6.5, 70, 1.2); c.fillStyle = casco; for (let i = 0; i < 7; i += 2) c.fillRect(x - 30, -14 - (h * (i + 0.72)) / 6.5, 70, 2); c.restore(); }
  const quilla = (d: number): P[] => [[-50 - d, -19 - d], [-41, -13 - d], [34, -11 - d], [47 + d, -21 - d], [43 + d, -4], [33, 5 + d], [-33, 5 + d], [-45 - d, -5]]; poli(c, quilla(1.7), SOMBRA); poli(c, quilla(0), casco); c.fillStyle = SOMBRA; c.fillRect(-46, -6.4, 90, 1.4); for (let x = -38; x < 40; x += 9.5) { disco(c, x, -1.6, 2.5, SOMBRA); disco(c, x, -1.6, 1.6, MARFIL); } disco(c, 41.5, -13, 2.5, MARFIL); disco(c, 41.5, -13, 1.1, SOMBRA);
}
/** Orilla de dos cordones trenzados: pasan uno sobre otro sin cortarse, como las notas ligadas. */
function trenza(c: C, y: number): void {
  c.fillStyle = SOMBRA; c.fillRect(0, y, HILOS, 32); c.fillStyle = ORO; c.fillRect(0, y + 1.2, HILOS, 1.8); c.fillRect(0, y + 29, HILOS, 1.8); const L = 48, onda = (x: number, f: number): number => y + 16 + Math.sin((x / L) * TAU + f) * 8.4;
  const cordon = (f: number, col: string, a: number, b: number): void => { const e: P[] = []; for (let x = a; x <= b; x += 1) e.push([x, onda(x, f)]); cinta(c, e, () => 4.9, [[-1, 1, SOMBRA]]); cinta(c, e, () => 3.5, [[-1, 1, col], [-0.22, 0.22, SOMBRA]]); };
  cordon(0, ORO, -4, HILOS + 4); cordon(Math.PI, JADE, -4, HILOS + 4); for (let x = 0; x <= HILOS; x += L) cordon(0, ORO, x - 9, x + 9);
  for (let x = L / 4; x < HILOS; x += L / 2) { disco(c, x, y + 16, 3.4, GRANA); disco(c, x, y + 16, 1.7, MARFIL); }
}
/** Nivel 4: dos dragones enlazados sobre el mar. Sus cuerpos se cruzan por encima y por debajo sin soltarse, como las ligaduras. */
const DRAGONES: Pinta = [588, (c) => {
  const mitades = (f: (k: number) => void): void => { for (const k of [1, -1]) { c.save(); c.translate(192, 0); c.scale(k, 1); f(k); c.restore(); } };
  c.fillStyle = GRANA; c.fillRect(0, 0, HILOS, 588); for (let y = 40, f = 0; y < 470; y += 12, f++) for (let x = 26 + (f & 1) * 6; x < 360; x += 12) disco(c, x, y, 0.9, ORO);
  // Mar de escamas, con dos juncos.
  const olas = (y0: number, y1: number, r: number): void => { for (let y = y0, f = 0; y <= y1; y += r * 0.5, f++) for (let x = (f & 1) * r; x <= HILOS + r; x += r * 2) { disco(c, x, y + r, r, SOMBRA); disco(c, x, y + r, r - 1.1, f % 3 === 1 ? ANIL : JADE); disco(c, x, y + r, r * 0.68, MARFIL); disco(c, x, y + r, r * 0.55, ANIL); disco(c, x, y + r, r * 0.28, JADE); } };
  olas(468, 486, 16); for (const [x, k, v, h] of [[88, 1, MARFIL, ANIL], [296, -1, MARFIL, ANIL]] as [number, number, string, string][]) { c.save(); c.translate(x, 487); c.scale(0.96 * k, 0.96); junco(c, v, h); c.restore(); } olas(489, 560, 16);
  // Espuma al centro: la ola grande de donde salen.
  mitades(() => { for (const [x, y, a, r] of [[34, 486, -2.2, 30], [18, 480, -1.9, 38], [6, 476, -1.66, 44]] as [number, number, number, number][]) { const e = curva([[x + 16, y + 8], [x + 8 + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.55], [x + Math.cos(a) * r * 0.2 + 9, y + Math.sin(a) * r], [x + 17, y + Math.sin(a) * r * 0.86], [x + 15, y + Math.sin(a) * r * 0.66]], 34); cinta(c, e, (t) => 8 * (1 - t) + 2, [[-1, 1, SOMBRA]]); cinta(c, e, (t) => 6.6 * (1 - t) + 1, [[-1, 1, JADE], [-0.34, 0.1, MARFIL]]); disco(c, x + 14, y + Math.sin(a) * r * 0.62, 3.4, SOMBRA); disco(c, x + 14, y + Math.sin(a) * r * 0.62, 2.3, MARFIL); } });
  // Nubes.
  mitades(() => { nube(c, 152, 58, 0.8, MARFIL, -1); nube(c, 46, 54, 0.62, JADE, 1); nube(c, 150, 236, 0.8, JADE, -1); nube(c, 132, 266, 0.6, MARFIL, -1); nube(c, 146, 396, 0.85, MARFIL, -1); nube(c, 136, 364, 0.55, JADE, -1); nube(c, 20, 262, 0.5, MARFIL); nube(c, 20, 356, 0.5, JADE); });
  // Los dragones. Uno es el espejo del otro; en los cruces se turnan quién pasa por encima.
  const eje = curva([[34, 452], [78, 438], [66, 412], [0, 386], [-74, 350], [-98, 302], [-64, 258], [0, 234], [72, 206], [118, 164], [104, 116], [72, 104]], 260), esp = eje.map(([x, y]) => [-x, y] as P);
  const A = (): void => { dragon(c, eje, ORO, GRANA, MARFIL, JADE, 1); }, B = (): void => { dragon(c, esp, JADE, ANIL, MARFIL, ORO, -1); };
  c.save(); c.translate(192, 0);
  garra(c, 100, 190, 0.35, 1.25, ORO); garra(c, -100, 190, Math.PI - 0.35, Math.PI - 1.25, JADE); garra(c, 92, 322, 0.2, 1.2, JADE); garra(c, -92, 322, Math.PI - 0.2, Math.PI - 1.2, ORO);
  A(); B(); c.beginPath(); c.rect(-40, 350, 80, 74); c.clip(); A(); c.restore();
  c.save(); c.translate(192, 0); garra(c, 46, 224, 1.2, 0.5, ORO, 0.9); garra(c, -46, 224, Math.PI - 1.2, Math.PI - 0.5, JADE, 0.9);
  for (const [k, p, m] of [[1, ORO, JADE], [-1, JADE, ORO]] as [number, string, string][]) { c.save(); c.translate(70 * k, 106); c.scale(-k, 1); c.rotate(0.24); cabezaDragon(c, p, m); c.restore(); }
  palmeta(c, 0, 82, -Math.PI / 2, 32, ORO, MARFIL); for (const k of [1, -1]) hoja(c, 0, 82, Math.PI / 2 - k * 0.62, 17, 3.4, JADE);
  // La perla que persiguen, con sus llamas, y el nudo de en medio.
  for (let i = 0; i < 12; i++) { const g = -Math.PI / 2 + (i - 5.5) * 0.3, l = 24 - Math.abs(i - 5.5) * 1.5; hoja(c, 0, 158, g, l + 2, 4.4, SOMBRA); hoja(c, 0, 158, g, l, 3, i % 2 ? MARFIL : ORO); } disco(c, 0, 160, 12.4, SOMBRA); disco(c, 0, 160, 10.8, MARFIL); disco(c, 0, 160, 7.4, ORO); disco(c, 0, 160, 5.4, MARFIL); disco(c, -2.6, 157, 1.9, GRANA);
  for (let i = 0; i < 8; i++) palmeta(c, Math.cos(i * TAU / 8) * 15, 310 + Math.sin(i * TAU / 8) * 15, i * TAU / 8, 19, i % 2 ? JADE : ORO, MARFIL); roseta(c, 0, 310, 15, 8, MARFIL, GRANA);
  c.restore();
  // Orillas.
  for (const x of [0, 366]) { c.fillStyle = SOMBRA; c.fillRect(x, 32, 18, 524); c.fillStyle = ORO; c.fillRect(x + 1, 32, 1.6, 524); c.fillRect(x + 15.4, 32, 1.6, 524); for (let y = 42, i = 0; y < 552; y += 15, i++) { disco(c, x + 9, y, 4.6, i % 2 ? JADE : GRANA); disco(c, x + 9, y, 2.3, MARFIL); disco(c, x + 9, y, 1, SOMBRA); } }
  trenza(c, 0); trenza(c, 556);
}];
/** Liebre a la carrera, hacia +u y con el lomo hacia +v. `f` la pone derecha o doblada en una rueda. En la rueda va sin orejas: las comparte. */
function liebre(c: C, f: (u: number, v: number) => P, pelo: string, panza: string, k: number, orejas: boolean): void {
  const e = (ps: P[]): P[] => curva(ps, 40).map(([u, v]) => f(u, v)), punto = (u: number, v: number, r: number, col: string): void => { const [x, y] = f(u, v); disco(c, x, y, r * k, col); };
  const pata = (ps: P[], lejos: boolean): void => { const q = e(ps), g = (t: number): number => (5.6 * (1 - t) ** 1.4 + 2.1) * k; cinta(c, q, (t) => g(t) + 1.3, [[-1, 1, SOMBRA]]); cinta(c, q, g, [[-1, 1, lejos ? panza : pelo]]); const [x, y] = q[40]; disco(c, x, y, 2.9 * k + 1.2, SOMBRA); disco(c, x, y, 2.9 * k, lejos ? panza : pelo); };
  pata([[7, -3], [18, -13], [30, -14], [42, -19]], true); pata([[-40, -3], [-52, -9], [-52, -17], [-66, -23]], true);
  const lomo = e([[-46, -1], [-30, 5], [-10, 4], [8, 1]]), cuello = e([[4, 3], [13, 12], [20, 18]]), cara = e([[17, 20], [27, 18], [37, 12]]), gl = (t: number): number => (12.4 - 3 * Math.sin(t * Math.PI) - 1.6 * t) * k, gc = (t: number): number => (9.4 - 2.6 * t) * k, gh = (t: number): number => (7.6 - 4 * t * t) * k;
  const forma = (x: number, col: string): void => { punto(-44, -2, 14 + x / k, col); punto(7, 0, 10.4 + x / k, col); cinta(c, lomo, (t) => gl(t) + x, [[-1, 1, col]]); cinta(c, cuello, (t) => gc(t) + x, [[-1, 1, col]]); cinta(c, cara, (t) => gh(t) + x, [[-1, 1, col]]); punto(18, 20, 7.4 + x / k, col); punto(36.5, 12.2, 3.5 + x / k, col); };
  if (orejas) for (const [u, v, l] of [[-12, 33, 2], [-7, 41, 0]] as P3[]) { const q = e([[15, 24], [(15 + u) / 2 + 3, (24 + v) / 2 + 2 + l], [u, v]]), g = (t: number): number => 4.6 * Math.sin(Math.min(1, t * 0.82 + 0.16) * Math.PI) * k; cinta(c, q, (t) => g(t) + 1.3, [[-1, 1, SOMBRA]]); cinta(c, q, g, [[-1, 1, pelo], [-0.35, 0.35, GRANA]]); }
  punto(-58, 8, 6 + 1.3 / k, SOMBRA); punto(-58, 8, 6, MARFIL); forma(1.3, SOMBRA); forma(0, pelo);
  pata([[1, -5], [11, -17], [22, -21], [33, -28]], false); pata([[-45, -5], [-38, -16], [-50, -24], [-58, -33]], false); punto(-44, -2, 10.5, pelo); punto(3, -2, 7, pelo);
  // Anca, pecho y motas.
  const voluta = (u: number, v: number, r: number, n: number): void => { const [x, y] = f(u, v); c.strokeStyle = panza; c.lineWidth = 1.9 * k; c.beginPath(); for (let i = 0; i <= n; i++) { const g = i * 0.34, d = r * k * (1 - i / (n + 4)); c.lineTo(x + Math.cos(g) * d, y + Math.sin(g) * d); } c.stroke(); };
  voluta(-44, -2, 9.4, 24); voluta(6, 0, 6.4, 18); for (const [u, v] of [[-28, 7], [-20, 3], [-12, 7]] as P[]) punto(u, v, 1.7, panza);
  punto(24, 20.4, 2.9, pelo === MARFIL ? ORO : MARFIL); punto(24.6, 20.4, 1.6, SOMBRA); punto(38, 12.6, 1.3, SOMBRA);
}
type P3 = [number, number, number];
/** Chintamani: las tres perlas, el otro tres de la Ruta de la Seda. */
function tresPerlas(c: C, x: number, y: number, r: number, a: string): void { for (const g of [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6]) { const u = x + Math.cos(g) * r * 1.22, v = y + Math.sin(g) * r * 1.22; disco(c, u, v, r + 1.1, SOMBRA); disco(c, u, v, r, MARFIL); disco(c, u + r * 0.22, v, r * 0.56, a); disco(c, u + r * 0.38, v, r * 0.3, MARFIL); } }
/** Nivel 5: tres liebres que comparten tres orejas, sobre tres nichos de Dunhuang, las dunas y el lago de la luna. Todo va de tres en tres. */
const LIEBRES: Pinta = [588, (c) => {
  const mitades = (f: () => void): void => { for (const k of [1, -1]) { c.save(); c.translate(192, 0); c.scale(k, 1); f(); c.restore(); } };
  c.fillStyle = GRANA; c.fillRect(0, 0, HILOS, 588); for (let y = 42, f = 0; y < 330; y += 11, f++) for (let x = 24 + (f & 1) * 5.5; x < 362; x += 11) disco(c, x, y, 0.85, ORO);
  // Esquinas: nubes y ramas.
  mitades(() => { nube(c, 142, 58, 0.72, MARFIL, -1); nube(c, 148, 308, 0.72, MARFIL, -1); rama(c, [[166, 186], [158, 150], [160, 112], [146, 84]], 2.6, 7); rama(c, [[166, 186], [158, 222], [160, 258], [146, 286]], 2.6, 7); roseta(c, 160, 186, 10, 8, MARFIL, GRANA); granada(c, 150, 92, 6.4); granada(c, 150, 280, 6.4); });
  // La rueda. Afuera, tríos de perlas; adentro, la noche añil donde corren.
  c.save(); c.translate(192, 184); for (const [r, col] of [[146, ORO], [144, SOMBRA], [142.6, JADE], [112, ORO], [110, SOMBRA], [108.6, ANIL]] as [number, string][]) disco(c, 0, 0, r, col);
  for (let i = 0; i < 18; i++) { const g = (i / 18) * TAU; c.save(); c.rotate(g); c.translate(0, -127); if (i % 2) { palmeta(c, 0, 9, -Math.PI / 2, 21, ORO, MARFIL); } else tresPerlas(c, 0, 1.5, 5.4, GRANA); c.restore(); }
  for (let i = 0; i < 54; i++) { const g = (i / 54) * TAU; disco(c, Math.cos(g) * 105, Math.sin(g) * 105, 1.5, ORO); }
  for (let y = -96, f = 0; y <= 96; y += 15, f++) for (let x = -98 + (f & 1) * 8; x <= 98; x += 16) if (Math.hypot(x, y) < 99 && Math.hypot(x, y) > 20) estrella8(c, x, y, f % 3 ? 1.9 : 2.6, ORO);
  const R0 = 66, K = 1.05, punta = (k: number, v: number, u: number): P => { const g = (k / 3) * TAU - Math.PI / 2 + (u * K) / R0, r = R0 - v * K; return [Math.cos(g) * r, Math.sin(g) * r]; };
  // Tres orejas en triángulo: cada lado es de la liebre donde empieza y de la liebre donde acaba.
  const base = [0, 1, 2].map((k) => punta(k, 25, 15));
  for (let k = 0; k < 3; k++) { const a = base[k], b = base[(k + 1) % 3], m: P = [(a[0] + b[0]) * 0.56, (a[1] + b[1]) * 0.56], q = curva([a, m, b], 40), g = (t: number): number => 1.6 + 6.4 * Math.sin(t * Math.PI) ** 0.8; cinta(c, q, (t) => g(t) + 1.4, [[-1, 1, SOMBRA]]); cinta(c, q, g, [[-1, 1, [MARFIL, ORO, JADE][k]], [-0.4, 0.4, GRANA]]); }
  roseta(c, 0, 0, 7.4, 6, MARFIL, GRANA);
  ([[MARFIL, ORO], [ORO, GRANA], [JADE, MARFIL]] as [string, string][]).forEach(([p, z], k) => liebre(c, (u, v) => punta(k, v, u), p, z, K, false)); c.restore();
  // Tres nichos con la joya, el loto y la granada.
  c.fillStyle = SOMBRA; c.fillRect(0, 334, HILOS, 130); c.fillStyle = ORO; c.fillRect(0, 335.4, HILOS, 1.8); c.fillRect(0, 343, HILOS, 1.6); for (let x = 6; x < HILOS; x += 12) disco(c, x, 340.2, 1.7, MARFIL); c.fillStyle = JADE; c.fillRect(0, 345, HILOS, 117);
  for (let x = 0; x <= HILOS; x += 128) for (const [dx, dy] of [[0, 0], [-17, -3], [17, -3]] as P[]) palmeta(c, x + dx, 372 + dy, -Math.PI / 2 + dx * 0.03, 20, ORO, MARFIL);
  const nicho = (d: number): void => { const w = 50 - d, y0 = 462, a = 404, t = 352 + d * 1.1; c.beginPath(); c.moveTo(-w, y0); c.lineTo(-w, a); c.bezierCurveTo(-w - 2, a - 22, -w * 0.72, a - 28, -w * 0.56, a - 25); c.bezierCurveTo(-w * 0.6, t + 8, -w * 0.24, t + 9, 0, t); c.bezierCurveTo(w * 0.24, t + 9, w * 0.6, t + 8, w * 0.56, a - 25); c.bezierCurveTo(w * 0.72, a - 28, w + 2, a - 22, w, a); c.lineTo(w, y0); c.closePath(); };
  [64, 192, 320].forEach((x, i) => { c.save(); c.translate(x, 0); for (const [d, col] of [[-1.5, SOMBRA], [0, ORO], [2.6, SOMBRA], [4, MARFIL], [7, SOMBRA], [8.4, i === 1 ? GRANA : ANIL]] as [number, string][]) { nicho(d); c.fillStyle = col; c.fill(); }
    nicho(8.4); c.save(); c.clip(); for (let y = 372, f = 0; y < 460; y += 9, f++) for (let u = -44 + (f & 1) * 4.5; u < 46; u += 9) disco(c, u, y, 0.8, ORO); c.restore();
    // Trono de loto.
    const loto = (y: number, r: number): void => { for (const g of [-1.3, 1.3, -0.86, 0.86, -0.43, 0.43, 0]) { hoja(c, 0, y, -Math.PI / 2 + g, r + 1.5, r * 0.25 + 1.3, SOMBRA); hoja(c, 0, y, -Math.PI / 2 + g, r, r * 0.25, Math.abs(g) === 0.86 || g === 0 ? MARFIL : ORO, GRANA); } };
    c.fillStyle = SOMBRA; c.fillRect(-31, 451, 62, 11); c.fillStyle = ORO; c.fillRect(-29.6, 452.4, 59.2, 2.2); c.fillStyle = JADE; c.fillRect(-29.6, 455.6, 59.2, 6.4); for (let u = -24; u <= 24; u += 8) disco(c, u, 458.6, 1.6, MARFIL);
    if (i === 1) { loto(450, 25); for (let q = 0; q < 9; q++) { const g = -Math.PI / 2 + (q - 4) * 0.34, l = 31 - Math.abs(q - 4) * 2.4; hoja(c, 0, 408, g, l + 1.6, 5.4, SOMBRA); hoja(c, 0, 408, g, l, 4, q % 2 ? MARFIL : ORO); } tresPerlas(c, 0, 411, 7.6, JADE); }
    else { c.fillStyle = SOMBRA; c.fillRect(-1.9, 384, 3.8, 50); c.fillStyle = JADE; c.fillRect(-1, 384, 2, 50); for (const k of [1, -1]) { rama(c, [[0, 430], [k * 11, 420], [k * 21, 408], [k * 23, 394]], 2, 5); granada(c, k * 23, 398, 5.8); } granada(c, 0, 388, 8.2); poli(c, [[-8, 430], [8, 430], [13, 441], [7, 451.6], [-7, 451.6], [-13, 441]], SOMBRA); poli(c, [[-6.6, 431.4], [6.6, 431.4], [11, 441], [6, 450.4], [-6, 450.4], [-11, 441]], ORO); c.fillStyle = GRANA; c.fillRect(-10, 439, 20, 3.4); for (const u of [-6, 0, 6]) disco(c, u, 440.7, 1.2, MARFIL); }
    c.restore(); });
  // Dunas de la arena que canta, y las tres liebres de camino.
  c.fillStyle = SOMBRA; c.fillRect(0, 462, HILOS, 96); c.fillStyle = ANIL; c.fillRect(0, 463.6, HILOS, 94); for (let x = 9, i = 0; x < HILOS; x += 21, i++) estrella8(c, x, 471 + (i % 3) * 5, i % 3 ? 1.9 : 2.8, i % 3 ? ORO : MARFIL);
  disco(c, 257, 484, 13, ANIL); disco(c, 257, 484, 11.5, SOMBRA); disco(c, 257, 484, 10.2, MARFIL); disco(c, 261, 481.6, 8.6, ANIL);
  const duna = (y: number, a: number, L: number, fase: number, col: string, raya: string): void => { const h = (x: number): number => y - a * (0.5 + 0.5 * Math.cos(((x - fase) / L) * TAU)) ** 1.5; for (const [d, q] of [[-1.5, SOMBRA], [0, col]] as [number, string][]) { c.fillStyle = q; c.beginPath(); c.moveTo(0, 558); for (let x = 0; x <= HILOS; x += 2) c.lineTo(x, h(x) + d); c.lineTo(HILOS, 558); c.fill(); } c.strokeStyle = raya; c.lineWidth = 1.5; for (let k = 1; k < 9; k++) { c.beginPath(); for (let x = 0; x <= HILOS; x += 2) c.lineTo(x, h(x) + k * 7 + Math.sin(x / 9 + k) * 0.9); c.stroke(); } };
  duna(512, 22, 128, 64, GRANA, ORO); duna(530, 15, 128, 0, ORO, GRANA);
  for (const x of [66, 192, 318]) { c.save(); c.translate(x + 7, 521); liebre(c, (u, v) => [u * 0.86, -v * 0.86], x === 192 ? JADE : MARFIL, x === 192 ? MARFIL : ORO, 0.86, true); c.restore(); }
  // Orillas: tríos de perlas entre rayas de tigre.
  for (const x of [0, 366]) { c.fillStyle = SOMBRA; c.fillRect(x, 32, 18, 302); c.fillStyle = ORO; c.fillRect(x + 1, 32, 1.6, 302); c.fillRect(x + 15.4, 32, 1.6, 302); for (let y = 42, i = 0; y < 330; y += 15, i++) { if (i % 3 === 1) tresPerlas(c, x + 9, y + 0.6, 2.7, GRANA); else disco(c, x + 9, y, 3.2, i % 3 ? ORO : JADE); } }
  for (const y of [0, 556]) { c.fillStyle = SOMBRA; c.fillRect(0, y, HILOS, 32); c.fillStyle = ORO; c.fillRect(0, y + 1.2, HILOS, 1.8); c.fillRect(0, y + 29, HILOS, 1.8); for (let x = 16, i = 0; x < HILOS; x += 32, i++) { tresPerlas(c, x, y + 17, 4.8, i % 2 ? JADE : GRANA); for (const d of [-3.2, 3.2]) { const o = curva([[x + 16 + d, y + 7], [x + 16 + d + 2.6, y + 12], [x + 16 + d - 2.6, y + 19], [x + 16 + d, y + 25]], 16); cinta(c, o, (t) => 0.5 + 1.5 * Math.sin(t * Math.PI), [[-1, 1, d > 0 ? ORO : JADE]]); } } }
}];
/** Mancha con su contorno: primero la sombra, un poco más grande, y encima el color. */
function forma(c: C, traza: () => void, col: string, borde = 2.6): void { c.beginPath(); traza(); c.closePath(); c.lineJoin = "round"; c.strokeStyle = SOMBRA; c.lineWidth = borde; c.stroke(); c.fillStyle = col; c.fill(); }
/** Manga, pierna o cinta: una curva gruesa con contorno y, si se pide, un hilo de otro color al centro. */
function tramo(c: C, ps: P[], ancho: (t: number) => number, col: string, alma?: string): P { const q = curva(ps, 60); cinta(c, q, (t) => ancho(t) + 1.3, [[-1, 1, SOMBRA]]); cinta(c, q, ancho, [[-1, 1, col]]); if (alma) cinta(c, q, ancho, [[-0.34, 0.34, alma]]); return q[60]; }
/** Cara de frente, apenas ladeada, con el pelo recogido. */
function cara(c: C, x: number, y: number, r: number, lado: number): void {
  disco(c, x, y - r * 0.12, r * 1.2 + 1.3, SOMBRA); disco(c, x, y + r * 0.05, r + 0.6, SOMBRA); disco(c, x, y + r * 0.08, r * 0.94, MARFIL); c.fillStyle = SOMBRA; c.beginPath(); c.arc(x, y - r * 0.1, r * 1.05, Math.PI * 1.06, Math.PI * 1.94); c.closePath(); c.fill();
  const u = x + lado * r * 0.14; for (const k of [-1, 1]) { disco(c, u + k * r * 0.36, y + r * 0.1, Math.max(1.1, r * 0.13), SOMBRA); disco(c, u + k * r * 0.56, y + r * 0.42, r * 0.15, ORO); } c.fillStyle = GRANA; c.beginPath(); c.ellipse(u, y + r * 0.56, r * 0.24, r * 0.12, 0, 0, TAU); c.fill();
}
/** Quien danza el giro sogdiano sobre su alfombra redonda. */
function danzante(c: C): void {
  // Alfombra.
  for (const [rx, ry, col] of [[66, 13.5, SOMBRA], [64.6, 12.2, ORO], [58, 9.6, SOMBRA], [56.8, 8.6, GRANA]] as [number, number, string][]) { c.fillStyle = col; c.beginPath(); c.ellipse(0, 86, rx, ry, 0, 0, TAU); c.fill(); } for (let i = 0; i < 12; i++) { const g = (i / 12) * TAU; disco(c, Math.cos(g) * 46, 86 + Math.sin(g) * 5.6, 1.7, MARFIL); }
  // El velo: una sola cinta que rodea el cuerpo, de una mano a la otra.
  const velo = (t: number): number => 1.5 + 5.4 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.7; tramo(c, [[50, -66], [76, -86], [94, -50], [74, -14], [92, 20], [76, 52], [60, 44]], velo, MARFIL, GRANA); tramo(c, [[-50, -42], [-72, -66], [-95, -34], [-76, 2], [-96, 36], [-78, 64], [-60, 56]], velo, ORO, GRANA);
  // Trenzas al vuelo.
  for (const [a, b, d] of [[-26, -62, -46], [-24, -52, -38], [26, -46, 38]]) { const e = tramo(c, [[a > 0 ? 9 : -8, -55], [a * 0.8, b + 5], [d, b - 6 + (a > 0 ? 8 : 0)]], (t) => 2.5 - t, SOMBRA); disco(c, e[0], e[1], 2.5, ORO); }
  // Piernas: una sostiene el eje, la otra va doblada.
  tramo(c, [[-8, 34], [-30, 50], [-24, 68]], (t) => 6.6 - 2.4 * t, GRANA, ORO); tramo(c, [[-25, 66], [-27, 74], [-40, 77]], (t) => 4.4 - 1.6 * t, ORO); tramo(c, [[5, 34], [7, 58], [5, 76]], (t) => 7 - 2.6 * t, GRANA, ORO); tramo(c, [[5, 72], [5, 83], [20, 85]], (t) => 5 - 2 * t, ORO);
  // Falda en vuelo: gajos torcidos por el giro.
  const n = 12, cin = (k: number): P => [-10 + (20 * k) / n, 1 + Math.sin((k / n) * Math.PI) * 2], ruedo = (k: number): P => { const u = (k / n) * 2 - 1; return [u * 62 + 3, 40 - 15 * u * u + 7 * Math.sqrt(Math.max(0, 1 - u * u)) + (k % 2 ? 3.4 : -1.4) - u * 5]; }, lado = (k: number): P[] => { const a = cin(k), b = ruedo(k); return curva([a, [a[0] + (b[0] - a[0]) * 0.4 + 7, a[1] + (b[1] - a[1]) * 0.56], b], 20); };
  const todo = [...lado(0), ...Array.from({ length: n - 1 }, (_, i) => ruedo(i + 1)), ...lado(n).reverse()]; forma(c, () => todo.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), GRANA, 3.4);
  for (let k = 0; k < n; k++) { const a = lado(k), b = lado(k + 1); poli(c, [...a, ...[...b].reverse()], [GRANA, ORO, ANIL, MARFIL][k % 4]); const o = a[17], q = b[17]; poli(c, [o, q, b[19], a[19]], k % 2 ? GRANA : ORO); }
  for (let k = 0; k <= n; k += 1) cinta(c, lado(k), () => 0.55, [[-1, 1, SOMBRA]]);
  // Brazos: uno al cielo, otro a la tierra.
  const sube = tramo(c, [[12, -31], [32, -40], [48, -62]], (t) => 6 - 2 * t, GRANA), baja = tramo(c, [[-12, -31], [-32, -22], [-48, -40]], (t) => 6 - 2 * t, GRANA); for (const [x, y] of [sube, baja]) { disco(c, x, y, 5.6, SOMBRA); disco(c, x, y, 4.4, ORO); disco(c, x + (x > 0 ? 2.4 : -2.2), y - 4.6, 4.3, SOMBRA); disco(c, x + (x > 0 ? 2.4 : -2.2), y - 4.6, 3.2, MARFIL); }
  // Talle, solapa y cinto.
  forma(c, () => { c.moveTo(-15, -33); c.quadraticCurveTo(0, -40, 15, -33); c.quadraticCurveTo(11, -14, 10.5, 2); c.lineTo(-10.5, 2); c.quadraticCurveTo(-11, -14, -15, -33); }, GRANA); poli(c, [[-7.5, -37], [7.5, -37], [1.6, -5], [-1.6, -5]], SOMBRA); poli(c, [[-6, -37], [6, -37], [0.8, -7], [-0.8, -7]], ORO); for (const y of [-29, -23, -17]) disco(c, 0, y, 1.4, GRANA);
  c.fillStyle = SOMBRA; c.fillRect(-12, -3.4, 24, 7.4); c.fillStyle = ORO; c.fillRect(-11, -2.2, 22, 5); for (let x = -8; x <= 8; x += 4) disco(c, x, 0.3, 1.2, GRANA);
  // Cuello, cara y gorro con perla.
  c.fillStyle = SOMBRA; c.fillRect(-5, -43, 10, 8); c.fillStyle = MARFIL; c.fillRect(-3.7, -43, 7.4, 7); for (let x = -6; x <= 6; x += 3) disco(c, x, -36.4 + Math.abs(x) * -0.12, 1.5, JADE); cara(c, 0, -54, 12.5, 1);
  forma(c, () => { c.moveTo(-13, -60); c.quadraticCurveTo(-9, -76, 2, -86); c.quadraticCurveTo(9, -76, 13, -60); c.quadraticCurveTo(0, -66, -13, -60); }, GRANA); tramo(c, [[-14, -60], [0, -65], [14, -60]], () => 2.4, ORO); for (const x of [-9, 0, 9]) disco(c, x, -62.8 + Math.abs(x) * 0.16, 1.3, MARFIL); disco(c, 2, -87, 4, SOMBRA); disco(c, 2, -87, 2.8, MARFIL); for (const [x, y] of [[-3, -70], [4, -70], [1, -77]] as P[]) disco(c, x, y, 1.3, ORO);
}
/** Músico sentado en su cojín: 0, flauta; 1, pandero; 2, laúd. */
function musico(c: C, que: number, ropa: string, vivo: string): void {
  forma(c, () => { c.ellipse(0, -5, 41, 7.5, 0, 0, TAU); }, vivo); for (let x = -32; x <= 32; x += 8) disco(c, x, -3, 1.4, SOMBRA);
  // Piernas cruzadas y túnica.
  forma(c, () => { c.moveTo(-34, -10); c.bezierCurveTo(-38, -22, -20, -27, 0, -27); c.bezierCurveTo(20, -27, 38, -22, 34, -10); c.bezierCurveTo(22, -3, -22, -3, -34, -10); }, ropa); tramo(c, [[-30, -12], [-8, -16], [12, -9]], (t) => 1.2 + Math.sin(t * Math.PI), vivo); tramo(c, [[30, -12], [12, -17], [0, -14]], (t) => 1 + Math.sin(t * Math.PI), vivo);
  forma(c, () => { c.moveTo(-15, -52); c.quadraticCurveTo(0, -59, 15, -52); c.quadraticCurveTo(13, -36, 15, -22); c.lineTo(-15, -22); c.quadraticCurveTo(-13, -36, -15, -52); }, ropa); poli(c, [[-5, -56], [5, -56], [1, -32], [-1, -32]], vivo); c.fillStyle = SOMBRA; c.fillRect(-15, -29, 30, 5); c.fillStyle = vivo; c.fillRect(-14, -28, 28, 3);
  cara(c, 0, -67, 10, que === 2 ? -1 : 1); forma(c, () => { c.moveTo(-11, -71); c.quadraticCurveTo(-9, -84, 0, -86); c.quadraticCurveTo(9, -84, 11, -71); c.quadraticCurveTo(0, -76, -11, -71); }, vivo, 2.2); disco(c, 0, -87, 2.2, SOMBRA); disco(c, 0, -87, 1.3, MARFIL);
  const mano = ([x, y]: P): void => { disco(c, x, y, 4.2, SOMBRA); disco(c, x, y, 3, MARFIL); }, manga = (ps: P[]): void => mano(tramo(c, ps, (t) => 5 - 1.4 * t, ropa));
  if (que === 0) { tramo(c, [[-4, -60.5], [16, -58], [38, -55]], () => 1.9, ORO); for (const x of [14, 20, 26, 32]) disco(c, x, -58.6 + (x - 14) * 0.13, 0.9, SOMBRA); manga([[-13, -48], [-15, -38], [12, -54]]); manga([[13, -48], [25, -41], [25, -53]]); }
  else if (que === 1) { const [x, y] = [18, -47]; disco(c, x, y, 17.4, SOMBRA); disco(c, x, y, 16, ORO); disco(c, x, y, 13, SOMBRA); disco(c, x, y, 12, MARFIL); for (let i = 0; i < 8; i++) { const g = (i / 8) * TAU; disco(c, x + Math.cos(g) * 14.5, y + Math.sin(g) * 14.5, 1.4, GRANA); } disco(c, x, y, 3.2, ORO); manga([[-13, -48], [-16, -34], [9, -40]]); manga([[13, -48], [18, -30], [27, -33]]); }
  else { c.save(); c.translate(-7, -32); c.rotate(-0.62); forma(c, () => { c.moveTo(18, -4); c.bezierCurveTo(8, -5, 2, -14, -10, -13); c.bezierCurveTo(-24, -12, -24, 12, -10, 13); c.bezierCurveTo(2, 14, 8, 5, 18, 4); }, ORO); c.fillStyle = SOMBRA; c.fillRect(16, -3.6, 28, 7.2); c.fillStyle = MARFIL; c.fillRect(16, -2.4, 27, 4.8); c.fillStyle = SOMBRA; c.fillRect(41, -7.5, 6, 15); c.fillStyle = ORO; c.fillRect(42.2, -6.3, 3.6, 12.6); disco(c, -8, 0, 4, SOMBRA); disco(c, -8, 0, 2.6, GRANA); c.fillStyle = SOMBRA; for (const y of [-1.2, 1.2]) c.fillRect(-16, y - 0.3, 56, 0.7); c.restore(); manga([[13, -48], [28, -44], [21, -52]]); manga([[-13, -48], [-24, -36], [-11, -27]]); }
}
/** Nivel 6: el giro sogdiano. Abajo tocan los músicos, en medio corre la vid y arriba quien danza gira dentro de una rueda de doce: cuatro tiempos de tres. */
const GIRO: Pinta = [588, (c) => {
  const mitades = (f: () => void): void => { for (const k of [1, -1]) { c.save(); c.translate(192, 0); c.scale(k, 1); f(); c.restore(); } };
  c.fillStyle = ANIL; c.fillRect(0, 0, HILOS, 588); for (let y = 44, f = 0; y < 330; y += 13, f++) for (let x = 25 + (f & 1) * 6.5; x < 362; x += 13) { if ((f + Math.floor(x / 13)) % 4) disco(c, x, y, 0.9, ORO); else estrella8(c, x, y, 2, ORO); }
  mitades(() => { nube(c, 140, 60, 0.74, MARFIL, -1); nube(c, 146, 306, 0.74, MARFIL, -1); palmeta(c, 160, 148, -2.5, 15, JADE, MARFIL); palmeta(c, 160, 220, 2.5, 15, JADE, MARFIL); });
  // La rueda de doce: cuatro grupos de tres.
  c.save(); c.translate(192, 184); for (const [r, col] of [[147, ORO], [145, SOMBRA], [143.6, GRANA], [113, ORO], [111, SOMBRA], [109.6, JADE]] as [number, string][]) disco(c, 0, 0, r, col);
  for (let i = 0; i < 12; i++) { const g = (i / 12) * TAU - Math.PI / 2, x = Math.cos(g) * 128, y = Math.sin(g) * 128, fuerte = i % 3 === 0; if (fuerte) roseta(c, x, y, 13.5, 12, MARFIL, GRANA); else { disco(c, x, y, 9.6, SOMBRA); disco(c, x, y, 8.4, MARFIL); disco(c, x, y, 5.4, ANIL); disco(c, x, y, 2.4, ORO); } const h = g + TAU / 24; for (const d of [-5, 5]) disco(c, Math.cos(h) * (128 + d), Math.sin(h) * (128 + d), 2, ORO); }
  for (let i = 0; i < 48; i++) { const g = (i / 48) * TAU; disco(c, Math.cos(g) * 105, Math.sin(g) * 105, 1.5, ORO); }
  c.save(); c.beginPath(); c.arc(0, 0, 109, 0, TAU); c.clip(); c.translate(0, 3); danzante(c); c.restore(); c.restore();
  // La vid: una rama que sube y baja, con racimos de seis.
  c.fillStyle = SOMBRA; c.fillRect(0, 334, HILOS, 128); c.fillStyle = JADE; for (const y of [335.4, 455.6]) c.fillRect(0, y, HILOS, 5); for (let x = 6; x < HILOS; x += 12) for (const y of [337.9, 458.1]) disco(c, x, y, 1.5, MARFIL); c.fillStyle = ORO; c.fillRect(0, 342, HILOS, 112);
  const onda = (x: number): number => 398 - 26 * Math.cos((x / 128) * TAU), vid: P[] = Array.from({ length: 49 }, (_, i) => [i * 8, onda(i * 8)]);
  const racimo = (x: number, y: number, k: number, col: string): void => { const us = [3, 2, 1].flatMap((n, f) => Array.from({ length: n }, (_, i): P => [x + (i - (n - 1) / 2) * 11.6, y + k * f * 9.8])); for (const [u, v] of us) disco(c, u, v, 7.2, SOMBRA); for (const [u, v] of us) { disco(c, u, v, 5.9, col); disco(c, u - 1.8, v - 1.8, 1.6, MARFIL); } };
  const parra = (x: number, y: number, a: number, r: number): void => { for (const [m, w] of [[1.4, SOMBRA], [0, JADE]] as [number, string][]) for (const g of [-1.25, 1.25, -0.62, 0.62, 0]) hoja(c, x, y, a + g, r * (1 - Math.abs(g) * 0.16) + m, r * 0.3 + m, w, m ? undefined : ORO); };
  for (let i = 0; i < 3; i++) { const x = 64 + i * 128; tramo(c, [[x - 26, onda(x - 26)], [x - 8, 400], [x, 384]], (t) => 1.8 - 0.6 * t, JADE); racimo(x, 363, 1, GRANA); parra(x - 32, 372, -Math.PI / 2 - 0.3, 21); parra(x + 32, 372, -Math.PI / 2 + 0.3, 21); tramo(c, [[x + 38, onda(x + 38)], [x + 58, 398], [x + 64, 412]], (t) => 1.8 - 0.6 * t, JADE); }
  for (let i = 0; i < 4; i++) { const x = i * 128; racimo(x, 417, 1, ANIL); parra(x - 32, 424, Math.PI / 2 + 0.3, 21); parra(x + 32, 424, Math.PI / 2 - 0.3, 21); } cinta(c, curva(vid, 192), () => 3.4, [[-1, 1, SOMBRA]]); cinta(c, curva(vid, 192), () => 2.1, [[-1, 1, GRANA]]);
  // Los músicos, entre árboles de granada.
  c.fillStyle = SOMBRA; c.fillRect(0, 462, HILOS, 96); c.fillStyle = GRANA; c.fillRect(0, 463.4, HILOS, 94); for (let y = 470, f = 0; y < 546; y += 11, f++) for (let x = (f & 1) * 6; x < HILOS; x += 12) disco(c, x, y, 0.9, ORO); c.fillStyle = SOMBRA; c.fillRect(0, 545, HILOS, 12); c.fillStyle = JADE; c.fillRect(0, 546.4, HILOS, 10); for (let x = 8; x < HILOS; x += 16) disco(c, x, 552.6, 1.5, ORO);
  for (const x of [0, 128, 256, 384]) { c.fillStyle = SOMBRA; c.fillRect(x - 2.6, 496, 5.2, 51); c.fillStyle = ORO; c.fillRect(x - 1.4, 496, 2.8, 50); for (const [dx, y, a] of [[-1, 520, Math.PI + 0.5], [1, 520, -0.5], [-1, 506, Math.PI + 0.7], [1, 506, -0.7]]) { hoja(c, x + dx, y, a, 17.4, 5, SOMBRA); hoja(c, x + dx, y, a, 16, 3.8, JADE, MARFIL); } granada(c, x, 488, 9); }
  [[ANIL, ORO], [JADE, MARFIL], [ANIL, ORO]].forEach(([r, v], i) => { c.save(); c.translate(64 + i * 128, 550); musico(c, i, r, v); c.restore(); });
  // Orillas y cenefas: de tres en tres.
  for (const x of [0, 366]) { c.fillStyle = SOMBRA; c.fillRect(x, 32, 18, 302); c.fillStyle = ORO; c.fillRect(x + 1, 32, 1.6, 302); c.fillRect(x + 15.4, 32, 1.6, 302); for (let y = 43, i = 0; y < 330; y += 12.4, i++) { if (i % 3) disco(c, x + 9, y, 2.4, JADE); else { disco(c, x + 9, y, 4.6, MARFIL); disco(c, x + 9, y, 2.2, GRANA); } } }
  for (const y of [0, 556]) { c.fillStyle = SOMBRA; c.fillRect(0, y, HILOS, 32); c.fillStyle = ORO; c.fillRect(0, y + 1.2, HILOS, 1.8); c.fillRect(0, y + 29, HILOS, 1.8); for (let x = 32, i = 0; x < HILOS + 32; x += 64, i++) { roseta(c, x, y + 16, 10.5, 12, MARFIL, GRANA); for (const d of [-22, 22]) palmeta(c, x + d, y + 16 + (d > 0 ? 7 : -7), d > 0 ? -Math.PI / 2 : Math.PI / 2, 14, d > 0 ? JADE : ORO, MARFIL); } }
}];
/** Elefante de paso largo, con manta, campanas y torre para dos viajeros. Pisa en y = 78. */
function elefante(c: C): void {
  const pata = (ps: P[], lejos: boolean, a = 15.5): void => {
    const e = curva(ps), g = (t: number): number => a - 3.4 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) + (t > 0.9 ? (t - 0.9) * 16 : 0), col = lejos ? ORO : MARFIL; cinta(c, e, (t) => g(t) + 1.6, [[-1, 1, SOMBRA]]); cinta(c, e, g, [[-1, 1, col]]);
    const [x, y] = ps[ps.length - 1]; for (const d of [-7.6, 0, 7.6]) { disco(c, x + d, y - 2.6, 3.7, SOMBRA); disco(c, x + d, y - 2.2, 2.6, lejos ? MARFIL : ORO); } c.fillStyle = SOMBRA; c.fillRect(x - 15, y, 30, 1.8);
    const k = Math.round(60 * 0.74), [u, v] = e[k]; c.save(); c.translate(u, v); c.rotate(Math.atan2(e[k + 2][1] - v, e[k + 2][0] - u) - Math.PI / 2); c.fillStyle = SOMBRA; c.fillRect(-14.4, -3.6, 28.8, 7.2); c.fillStyle = GRANA; c.fillRect(-13.4, -2.4, 26.8, 4.8); for (const d of [-9, -3, 3, 9]) disco(c, d, 0, 1.4, ORO); c.restore();
  };
  pata([[-34, 14], [-24, 44], [-30, 78]], true); pata([[50, 8], [72, 34], [74, 62]], true, 14.5);
  // Cola con borla.
  const fin = tramo(c, [[-84, -34], [-102, -18], [-98, 8], [-106, 24]], (t) => 3.6 - 1.8 * t, MARFIL); for (const a of [1.2, 1.75, 2.3]) hoja(c, fin[0], fin[1] - 2, a, 15, 3, SOMBRA);
  pata([[-62, 10], [-70, 44], [-66, 78]], false, 17); pata([[36, 10], [42, 44], [34, 78]], false);
  forma(c, () => { c.moveTo(-88, -14); c.bezierCurveTo(-86, -52, -52, -66, -14, -64); c.bezierCurveTo(20, -63, 48, -70, 64, -56); c.bezierCurveTo(76, -40, 70, 8, 54, 24); c.bezierCurveTo(30, 40, -30, 40, -54, 30); c.bezierCurveTo(-78, 30, -90, 10, -88, -14); }, MARFIL, 3.4);
  // Manta: perlas, rosetas y flecos con campanas.
  forma(c, () => { c.moveTo(-62, -58); c.bezierCurveTo(-30, -66, 6, -65, 30, -62); c.quadraticCurveTo(36, -20, 33, 20); c.quadraticCurveTo(-14, 30, -62, 20); c.quadraticCurveTo(-68, -20, -62, -58); }, ORO, 3.2); forma(c, () => { c.moveTo(-57, -54); c.bezierCurveTo(-28, -61, 4, -60, 26, -57); c.quadraticCurveTo(31, -20, 28, 12); c.quadraticCurveTo(-14, 21, -57, 12); c.quadraticCurveTo(-62, -20, -57, -54); }, ANIL, 2);
  for (let i = 0; i < 11; i++) { const u = i / 10, x = -58 + 88 * u; disco(c, x, 17.2 + 5.2 * Math.sin(u * Math.PI), 1.9, GRANA); } for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, x = -62 + 95 * u, y = 23.4 + 5 * Math.sin(u * Math.PI); c.fillStyle = SOMBRA; c.fillRect(x - 0.9, y - 1, 1.8, 6); disco(c, x, y + 8, 4.5, SOMBRA); disco(c, x, y + 8, 3.3, ORO); disco(c, x, y + 9.6, 1.1, SOMBRA); }
  for (const x of [-38, -14, 10]) { roseta(c, x, -14, 11.5, 12, MARFIL, GRANA); for (const k of [-1, 1]) palmeta(c, x, -14 + k * 21, (k * Math.PI) / 2, 11, JADE, ORO); } for (const x of [-50, -26, -2, 22]) for (const y of [-32, 3]) disco(c, x, y, 1.7, ORO);
  // Trompa, cabeza, oreja y colmillo.
  const eje = curva([[98, -54], [116, -26], [118, 8], [130, 34], [150, 28], [151, 9]]), gr = (t: number): number => 14.5 * (1 - t) ** 0.8 + 3.6; cinta(c, eje, (t) => gr(t) + 1.6, [[-1, 1, SOMBRA]]); const enT = cinta(c, eje, gr, [[-1, 1, MARFIL]]); for (let i = 0; i < 11; i++) { const t = 0.3 + i * 0.058; cinta(c, [-0.9, -0.3, 0.3, 0.9].map((l) => enT(t, l)), () => 0.6, [[-1, 1, SOMBRA]]); }
  forma(c, () => { c.moveTo(50, -58); c.bezierCurveTo(50, -88, 74, -100, 86, -90); c.bezierCurveTo(102, -94, 116, -74, 114, -52); c.bezierCurveTo(112, -32, 104, -18, 92, -12); c.bezierCurveTo(72, -6, 54, -20, 50, -58); }, MARFIL, 3.2); cinta(c, curva([[104, -62], [110, -42], [109, -24]]), () => 9, [[-1, 1, MARFIL]]);
  tramo(c, [[98, -18], [112, -2], [132, -8]], (t) => 5.4 * (1 - t) ** 0.7 + 0.6, ORO); tramo(c, [[84, -12], [94, -4], [103, -4]], (t) => 4.6 - 3.4 * t, MARFIL);
  forma(c, () => { c.moveTo(66, -72); c.bezierCurveTo(44, -82, 26, -62, 32, -36); c.bezierCurveTo(36, -12, 52, 4, 62, -8); c.bezierCurveTo(74, -20, 78, -58, 66, -72); }, ORO, 3.2); forma(c, () => { c.moveTo(62, -64); c.bezierCurveTo(46, -70, 35, -54, 39, -35); c.bezierCurveTo(43, -18, 52, -8, 58, -16); c.bezierCurveTo(67, -28, 70, -54, 62, -64); }, GRANA, 1.6); for (const [x, y] of [[50, -52], [56, -40], [48, -36], [54, -25]] as P[]) disco(c, x, y, 1.8, MARFIL);
  hoja(c, 84, -52, 0.15, 15, 5, SOMBRA); disco(c, 92, -51, 3, MARFIL); disco(c, 92.6, -51, 1.8, SOMBRA);
  // Frontal: una gota de oro con perlas.
  forma(c, () => { c.moveTo(76, -93); c.quadraticCurveTo(96, -94, 109, -74); c.quadraticCurveTo(106, -64, 101, -58); c.quadraticCurveTo(94, -76, 76, -93); }, GRANA, 2); for (const [x, y] of [[84, -89], [93, -83], [100, -74], [102, -65]] as P[]) disco(c, x, y, 1.9, ORO);
  // Torre: dos arcos, una cara en cada uno, y cúpula de gajos.
  c.save(); c.translate(-16, -62); forma(c, () => { c.rect(-45, -11, 90, 12); }, ORO); for (let x = -39; x <= 39; x += 6.5) disco(c, x, -5, 1.8, x % 13 ? GRANA : JADE); forma(c, () => { c.rect(-38, -62, 76, 51); }, SOMBRA);
  for (const [k, ropa, vivo] of [[-1, GRANA, ORO], [1, JADE, MARFIL]] as [number, string, string][]) { const x = k * 18.5; c.save(); c.beginPath(); c.moveTo(x - 15, -11); c.lineTo(x - 15, -42); c.quadraticCurveTo(x - 14, -54, x, -60); c.quadraticCurveTo(x + 14, -54, x + 15, -42); c.lineTo(x + 15, -11); c.closePath(); c.fillStyle = ANIL; c.fill(); c.clip(); for (const [u, v] of [[-10, -46], [10, -46], [-11, -34], [11, -34]]) disco(c, x + u, v, 1, ORO);
    forma(c, () => { c.moveTo(x - 14, -8); c.quadraticCurveTo(x - 12, -24, x, -25); c.quadraticCurveTo(x + 12, -24, x + 14, -8); }, ropa, 2); poli(c, [[x - 4, -25], [x + 4, -25], [x, -10]], vivo); cara(c, x, -34.5, 8.4, 1); forma(c, () => { c.moveTo(x - 9, -38); c.quadraticCurveTo(x - 7, -49, x, -51); c.quadraticCurveTo(x + 7, -49, x + 9, -38); c.quadraticCurveTo(x, -42, x - 9, -38); }, vivo, 1.8); c.restore(); }
  for (const x of [-36.5, 0, 36.5]) { c.fillStyle = SOMBRA; c.fillRect(x - 3.4, -62, 6.8, 51); c.fillStyle = ORO; c.fillRect(x - 2, -62, 4, 51); }
  const cup = (k: number): P[] => curva([[k * 46, -66], [k * 50, -80], [k * 26, -98], [0, -108]], 24), izq = cup(-1), der = cup(1); forma(c, () => [...izq, ...[...der].reverse()].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))), GRANA, 3.2);
  for (let g = 0; g < 7; g++) poli(c, [...cup(-1 + (g * 2) / 7), ...cup(-1 + ((g + 1) * 2) / 7).reverse()], [JADE, ORO, ANIL, MARFIL, ANIL, ORO, JADE][g]); for (let g = 1; g < 7; g++) cinta(c, cup(-1 + (g * 2) / 7), () => 0.7, [[-1, 1, SOMBRA]]);
  forma(c, () => { c.rect(-50, -69, 100, 8); }, ORO); for (let x = -45; x <= 45; x += 7.5) { disco(c, x, -65, 2, GRANA); disco(c, x, -58.6, 2.9, SOMBRA); disco(c, x, -58.8, 1.9, MARFIL); } disco(c, 0, -111, 6, SOMBRA); disco(c, 0, -111, 4.7, ORO); disco(c, 0, -119, 3.6, SOMBRA); disco(c, 0, -119, 2.4, MARFIL);
  for (const k of [-1, 1]) { c.fillStyle = SOMBRA; c.fillRect(k * 47 - 1.2, -92, 2.4, 25); poli(c, [[k * 47, -94], [k * 47 - 24, -88], [k * 47, -79]], SOMBRA); poli(c, [[k * 47 - 1, -91.6], [k * 47 - 18, -87.8], [k * 47 - 1, -82]], k > 0 ? JADE : ORO); } c.restore();
}
/** Ganso con listón de perlas al cuello. Pisa en y = 0. */
function ganso(c: C, pluma: string, ala: string, paso: number): void {
  for (const [x, d] of [[-3, -paso], [5, paso]]) { tramo(c, [[x, -15], [x + d * 0.5, -8], [x + d, -1.6]], () => 1.5, ORO); poli(c, [[x + d - 3, 0], [x + d + 7, 0], [x + d + 1, -4]], ORO); }
  forma(c, () => { c.moveTo(-31, -36); c.bezierCurveTo(-22, -36, -10, -40, 6, -38); c.bezierCurveTo(20, -36, 22, -18, 8, -13); c.bezierCurveTo(-8, -9, -22, -18, -31, -36); }, pluma, 2.8);
  const cu = curva([[10, -26], [21, -38], [13, -51], [19, -62]]), gc = (t: number): number => 7.4 - 4.2 * t; cinta(c, cu, (t) => gc(t) + 1.4, [[-1, 1, SOMBRA]]); disco(c, 20, -63, 6.7, SOMBRA); poli(c, [[23, -69], [37, -61], [23, -57.4]], SOMBRA); cinta(c, cu, gc, [[-1, 1, pluma]]); disco(c, 9, -27, 7.6, pluma); disco(c, 20, -63, 5.4, pluma); poli(c, [[24.4, -66.4], [34, -61.2], [24.4, -59]], GRANA); disco(c, 21.4, -64.4, 1.4, SOMBRA);
  const lis = curva([[10, -46], [-4, -52], [-12, -46], [-24, -52]]); cinta(c, lis, (t) => 3.4 + t * 1.2, [[-1, 1, SOMBRA]]); cinta(c, lis, (t) => 2.2 + t * 1.2, [[-1, 1, GRANA], [-0.3, 0.3, ORO]]); for (const [x, y] of [[9, -45], [14, -44], [19, -46]] as P[]) { disco(c, x, y, 2.7, SOMBRA); disco(c, x, y, 1.8, MARFIL); }
  for (const [y, l, col] of [[-22, 31, ala], [-27, 33, ORO], [-32, 31, ala]] as [number, number, string][]) { hoja(c, 9, y, Math.PI + 0.16, l + 1.6, 5.2, SOMBRA); hoja(c, 9, y, Math.PI + 0.16, l, 3.9, col); } disco(c, 8, -27, 6.4, SOMBRA); disco(c, 8, -27, 5.2, ala); disco(c, 8, -27, 2, MARFIL);
}
/** Nivel 7: el elefante lleva el paso de dos; la franja de en medio pone tres arcos sobre dos, y abajo corren seis gansos. */
const ELEFANTE: Pinta = [588, (c) => {
  const mitades = (f: () => void): void => { for (const k of [1, -1]) { c.save(); c.translate(192, 0); c.scale(k, 1); f(); c.restore(); } };
  c.fillStyle = GRANA; c.fillRect(0, 0, HILOS, 588); for (let y = 46, f = 0; y < 330; y += 15, f++) for (let x = 27 + (f & 1) * 7.5; x < 362; x += 15) { if ((f + Math.floor(x / 15)) % 3) disco(c, x, y, 0.95, ORO); else { disco(c, x, y, 2.3, MARFIL); disco(c, x, y, 1, GRANA); } }
  mitades(() => { nube(c, 138, 62, 0.8, MARFIL, -1); });
  // Prado y palmas.
  c.fillStyle = SOMBRA; c.fillRect(0, 326, HILOS, 24); c.fillStyle = JADE; c.fillRect(0, 327.6, HILOS, 22.4); c.fillStyle = ORO; c.fillRect(0, 327.6, HILOS, 1.6);
  for (const x of [46, 346]) { c.save(); c.translate(x, 330); c.scale(x < 100 ? 3.1 : 2.3, x < 100 ? 4.1 : 2.3); palma(c); c.restore(); }
  for (let x = 30; x <= 354; x += 18) { const k = Math.round((x - 30) / 18) % 2; for (const g of [-0.6, 0.6]) { hoja(c, x, 349, -Math.PI / 2 + g, 12, 3, SOMBRA); } disco(c, x, 337, 3.4, k ? MARFIL : ORO); disco(c, x, 337, 1.4, GRANA); }
  c.save(); c.translate(178, 241); c.scale(1.12, 1.12); elefante(c); c.restore();
  // Tres arcos sobre dos: se separan y vuelven a juntarse en cada columna.
  c.fillStyle = SOMBRA; c.fillRect(0, 350, HILOS, 94); c.fillStyle = ORO; c.fillRect(0, 352, HILOS, 90); const arcos = (n: number, y: number, k: number, r: number, a: string, b: string): void => { const w = 128 / n; for (let x = w / 2; x < HILOS; x += w) { for (const [d, col] of [[0, SOMBRA], [1.6, a], [5.6, SOMBRA], [6.8, b]] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, w / 2 - 1 - d, r - d, 0, k > 0 ? 0 : Math.PI, k > 0 ? Math.PI : TAU); c.fill(); } roseta(c, x, y + k * r * 0.42, Math.min(8.4, w * 0.19), 8, MARFIL, GRANA); } };
  arcos(3, 352, 1, 38, JADE, ANIL); arcos(2, 442, -1, 42, GRANA, JADE); for (let x = 0; x <= HILOS; x += 128) { c.fillStyle = SOMBRA; c.fillRect(x - 5.4, 352, 10.8, 90); c.fillStyle = MARFIL; c.fillRect(x - 4, 352, 8, 90); for (let y = 361; y < 440; y += 12) disco(c, x, y, 2.4, GRANA); } for (let x = 64; x < HILOS; x += 128) { disco(c, x, 395, 4.4, SOMBRA); disco(c, x, 395, 3, MARFIL); }
  // Seis gansos.
  c.fillStyle = SOMBRA; c.fillRect(0, 444, HILOS, 112); c.fillStyle = ANIL; c.fillRect(0, 445.6, HILOS, 110.4); for (let y = 454, f = 0; y < 536; y += 12, f++) for (let x = (f & 1) * 8; x < HILOS; x += 16) disco(c, x, y, 0.95, ORO); c.fillStyle = SOMBRA; c.fillRect(0, 539, HILOS, 17); c.fillStyle = JADE; c.fillRect(0, 540.6, HILOS, 15.4); for (let x = 8; x < HILOS; x += 16) { disco(c, x, 548, 2.6, MARFIL); disco(c, x, 548, 1, GRANA); }
  for (let i = 0; i < 6; i++) { c.save(); c.translate(29 + i * 64, 541); c.scale(0.98, 1.16); ganso(c, i % 2 ? ORO : MARFIL, i % 2 ? GRANA : JADE, i % 2 ? 5 : -4); c.restore(); }
  for (const x of [0, 366]) { c.fillStyle = SOMBRA; c.fillRect(x, 32, 18, 318); c.fillStyle = ORO; c.fillRect(x + 1, 32, 1.6, 318); c.fillRect(x + 15.4, 32, 1.6, 318); for (let y = 42, i = 0; y < 346; y += 13, i++) { if (i % 2) for (const d of [-3, 3]) disco(c, x + 9, y + d, 2, JADE); else { disco(c, x + 9, y, 4.8, MARFIL); disco(c, x + 9, y, 2.2, GRANA); } } }
  for (const y of [0, 556]) { c.fillStyle = SOMBRA; c.fillRect(0, y, HILOS, 32); c.fillStyle = ORO; c.fillRect(0, y + 1.2, HILOS, 1.8); c.fillRect(0, y + 29, HILOS, 1.8); for (let x = 16, i = 0; x < HILOS; x += 32, i++) { if (i % 2) roseta(c, x, y + 16, 10.5, 12, MARFIL, GRANA); else { hoja(c, x - 15, y + 16, 0, 30, 9, JADE, ORO); disco(c, x, y + 7.4, 2.2, ORO); disco(c, x, y + 24.6, 2.2, ORO); } } }
}];
/** Nivel 8: el telar mismo. Quien teje lleva una trama en cada mano; en medio, dos ondas de tres y de dos que se cruzan y se
 *  juntan en cada columna; abajo desfila todo lo que se tejió en los niveles anteriores. */
const TELAR: Pinta = [588, (c) => {
  const X = 192, mitades = (f: (k: number) => void): void => { for (const k of [1, -1]) { c.save(); c.translate(X, 0); c.scale(k, 1); f(k); c.restore(); } };
  c.fillStyle = ANIL; c.fillRect(0, 0, HILOS, 588); for (let y = 44, f = 0; y < 400; y += 14, f++) for (let x = 25 + (f & 1) * 7; x < 362; x += 14) { if ((f * 2 + Math.floor(x / 14)) % 5) disco(c, x, y, 0.9, ORO); else estrella8(c, x, y, 2.4, MARFIL); }
  // Urdimbre tensa, del enjulio a la tela.
  c.fillStyle = SOMBRA; c.fillRect(X - 120, 84, 240, 230); for (let x = -116; x <= 116; x += 5.8) { c.fillStyle = Math.round((x + 116) / 5.8) % 4 ? GRANA : ORO; c.fillRect(X + x - 0.9, 84, 1.8, 230); }
  // Bastidor: postes con perillas y travesaño con rosetas.
  mitades(() => { forma(c, () => { c.rect(124, 66, 17, 334); }, ORO, 3.2); c.fillStyle = GRANA; c.fillRect(129.6, 72, 5.6, 322); for (let y = 82; y < 392; y += 13) disco(c, 132.4, y, 2, MARFIL); disco(c, 132.4, 58, 10, SOMBRA); disco(c, 132.4, 58, 8.4, ORO); disco(c, 132.4, 58, 4.4, JADE); disco(c, 132.4, 46, 4.4, SOMBRA); disco(c, 132.4, 46, 3.1, MARFIL); });
  forma(c, () => { c.rect(X - 148, 74, 296, 22); }, ORO, 3.2); c.fillStyle = SOMBRA; c.fillRect(X - 143, 78, 286, 14); for (let i = -5; i <= 5; i++) { roseta(c, X + i * 25.6, 85, 6.4, 8, i % 2 ? MARFIL : ORO, i % 2 ? GRANA : JADE); if (i < 5) disco(c, X + i * 25.6 + 12.8, 85, 1.7, MARFIL); }
  // Sol a la derecha y luna a la izquierda: una mano y la otra.
  for (const k of [-1, 1]) { const x = X + k * 78, y = 138; disco(c, x, y, 25, SOMBRA); disco(c, x, y, 23.4, k > 0 ? ORO : MARFIL); if (k > 0) { disco(c, x, y, 18, GRANA); for (let i = 0; i < 12; i++) { const g = (i / 12) * TAU; hoja(c, x + Math.cos(g) * 7, y + Math.sin(g) * 7, g, 11, 2.6, ORO); } disco(c, x, y, 7.4, ORO); disco(c, x, y, 3.4, MARFIL); } else { disco(c, x, y, 18, ANIL); disco(c, x - 2, y, 13.4, MARFIL); disco(c, x + 4.6, y - 3, 11.4, ANIL); estrella8(c, x + 6, y - 2, 5.4, ORO); } }
  // Las dos tramas: salen de cada lanzadera, cruzan y llegan a la tela.
  const naveta = (x: number, y: number, a: number, col: string): void => { c.save(); c.translate(x, y); c.rotate(a); forma(c, () => { c.moveTo(-31, 0); c.quadraticCurveTo(-15, -10.5, 0, -10.5); c.quadraticCurveTo(15, -10.5, 31, 0); c.quadraticCurveTo(15, 10.5, 0, 10.5); c.quadraticCurveTo(-15, 10.5, -31, 0); }, ORO, 3); forma(c, () => { c.ellipse(0, 0, 14, 5.6, 0, 0, TAU); }, col, 1.8); c.fillStyle = MARFIL; for (const d of [-7, -2.4, 2.4, 7]) c.fillRect(d - 0.6, -5, 1.2, 10); c.restore(); };
  // Manto y mangas.
  forma(c, () => { c.moveTo(X - 42, 208); c.bezierCurveTo(X - 24, 196, X + 24, 196, X + 42, 208); c.bezierCurveTo(X + 54, 246, X + 58, 290, X + 64, 322); c.lineTo(X - 64, 322); c.bezierCurveTo(X - 58, 290, X - 54, 246, X - 42, 208); }, JADE, 3.4);
  for (let y = 250, f = 0; y < 318; y += 13, f++) for (let x = -52 + (f & 1) * 7; x <= 52; x += 14) if (Math.abs(x) > 15 && Math.abs(x) < 38 + (y - 208) * 0.16) { disco(c, X + x, y, 2.6, MARFIL); disco(c, X + x, y, 1.1, GRANA); }
  poli(c, [[X - 17, 200], [X + 17, 200], [X + 11, 322], [X - 11, 322]], SOMBRA); poli(c, [[X - 15, 200], [X + 15, 200], [X + 9.4, 322], [X - 9.4, 322]], ORO); for (let y = 232; y < 318; y += 15) { disco(c, X, y, 4.4, GRANA); disco(c, X, y, 1.8, MARFIL); }
  mitades((k) => { const e = tramo(c, [[35, 220], [66, 246], [84, 276], [93, 262]], (t) => 15 - 5 * Math.sin(t * Math.PI * 0.5) + (t > 0.8 ? (t - 0.8) * 14 : 0), JADE); cinta(c, curva([[40, 219], [70, 244], [88, 268]]), () => 1.6, [[-1, 1, k > 0 ? ORO : MARFIL]]); tramo(c, [[80, 262], [92, 270], [104, 266]], () => 4.6, GRANA, ORO); void e; });
  // Collar, cuello, cara y tocado.
  c.fillStyle = SOMBRA; c.fillRect(X - 9.4, 186, 18.8, 20); c.fillStyle = MARFIL; c.fillRect(X - 7.6, 186, 15.2, 19); for (let i = -4; i <= 4; i++) { const y = 212 - Math.abs(i) * 2.2; disco(c, X + i * 6.8, y, 4, SOMBRA); disco(c, X + i * 6.8, y, 2.9, i % 2 ? GRANA : MARFIL); }
  mitades(() => { const q = tramo(c, [[19, 166], [29, 184], [24, 206], [31, 226]], (t) => 4.8 - 1.8 * t, SOMBRA); disco(c, q[0], q[1], 4.2, SOMBRA); disco(c, q[0], q[1], 3, ORO); for (const [x, y] of [[27, 178], [26.4, 194], [26.4, 210]] as P[]) disco(c, x, y, 1.5, ORO); }); cara(c, X, 166, 24, 0); mitades(() => { disco(c, 23.6, 172, 3.4, SOMBRA); disco(c, 23.6, 172, 2.2, ORO); disco(c, 23.6, 179, 2.6, JADE); });
  forma(c, () => { c.moveTo(X - 28, 158); c.quadraticCurveTo(X - 31, 128, X - 17, 122); c.quadraticCurveTo(X, 108, X + 17, 122); c.quadraticCurveTo(X + 31, 128, X + 28, 158); c.quadraticCurveTo(X, 138, X - 28, 158); }, GRANA, 3.2); tramo(c, [[X - 28, 157], [X - 14, 148.6], [X, 146], [X + 14, 148.6], [X + 28, 157]], () => 4, ORO); for (const x of [-22, -11, 0, 11, 22]) disco(c, X + x, 146.4 + x * x * 0.0165, 2, x % 2 ? JADE : MARFIL);
  for (const [x, y, r] of [[-15, 130, 4.4], [15, 130, 4.4], [0, 126, 6.4]] as [number, number, number][]) { disco(c, X + x, y, r + 1.2, SOMBRA); disco(c, X + x, y, r, MARFIL); disco(c, X + x, y, r * 0.46, GRANA); } palmeta(c, X, 117, -Math.PI / 2, 13, ORO, MARFIL);
  // La tela que va creciendo: tres arcos dorados sobre dos de añil, orilla de perlas y el enjulio de enfrente.
  c.fillStyle = SOMBRA; c.fillRect(X - 122, 308, 244, 82); c.fillStyle = GRANA; c.fillRect(X - 120, 310, 240, 80); for (let x = -114; x <= 114; x += 9.5) { disco(c, X + x, 315.4, 3.2, MARFIL); disco(c, X + x, 315.4, 1.2, GRANA); } c.fillStyle = ORO; c.fillRect(X - 120, 320, 240, 1.8);
  for (let i = 0; i < 6; i++) { const x = X - 100 + i * 40; for (const [r, col] of [[18, SOMBRA], [16.6, ORO], [12.4, SOMBRA], [11.2, JADE]] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, 322, r, r * 1.12, 0, 0, Math.PI); c.fill(); } disco(c, x, 328, 3.2, MARFIL); } for (let i = 0; i < 4; i++) { const x = X - 90 + i * 60; for (const [r, col] of [[27, SOMBRA], [25.6, MARFIL], [20.6, SOMBRA], [19.4, ANIL]] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.ellipse(x, 388, r, r * 1.16, 0, Math.PI, TAU); c.fill(); } roseta(c, x, 378, 7.6, 8, ORO, GRANA); }
  const hilo = (ps: P[], col: string): void => { const e = curva(ps); cinta(c, e, () => 2.6, [[-1, 1, SOMBRA]]); cinta(c, e, () => 1.5, [[-1, 1, col]]); }; hilo([[X + 96, 276], [X + 52, 300], [X + 4, 290], [X - 60, 304], [X - 118, 309]], MARFIL); hilo([[X - 96, 276], [X - 52, 290], [X - 4, 302], [X + 60, 292], [X + 118, 309]], ORO); naveta(X + 98, 268, -0.24, GRANA); naveta(X - 98, 268, 0.24, ANIL); mitades(() => { for (const [x, y] of [[90, 260], [97, 258.4], [104, 260]] as P[]) { disco(c, x, y, 4.6, SOMBRA); } for (const [x, y] of [[90, 260], [97, 258.4], [104, 260]] as P[]) disco(c, x, y, 3.3, MARFIL); });
  forma(c, () => { c.rect(X - 148, 386, 296, 15); }, ORO, 3.2); for (let x = -140; x <= 140; x += 10) disco(c, X + x, 393.6, 2.5, Math.round((x + 140) / 10) % 2 ? GRANA : JADE);
  // Tres ondas contra dos.
  c.fillStyle = SOMBRA; c.fillRect(0, 402, HILOS, 62); c.fillStyle = GRANA; c.fillRect(0, 404, HILOS, 58); c.fillStyle = ORO; for (const y of [404, 459.6]) c.fillRect(0, y, HILOS, 1.8); const onda = (n: number): P[] => Array.from({ length: 193 }, (_, i): P => [i * 2, 433 - 18 * Math.sin((i * 2 * n * TAU) / 128)]);
  for (const [n, col, alma] of [[2, MARFIL, ANIL], [3, ORO, JADE]] as [number, string, string][]) { const o = onda(n); cinta(c, o, () => 5.4, [[-1, 1, SOMBRA]]); cinta(c, o, () => 4, [[-1, 1, col], [-0.34, 0.34, alma]]); } for (let x = 0; x <= HILOS; x += 64) { const r = x % 128 ? 6 : 10.4; disco(c, x, 433, r + 1.5, SOMBRA); disco(c, x, 433, r, MARFIL); disco(c, x, 433, r * 0.6, GRANA); disco(c, x, 433, r * 0.26, ORO); }
  // El desfile.
  c.fillStyle = JADE; c.fillRect(0, 464, HILOS, 92); for (let y = 472, f = 0; y < 536; y += 12, f++) for (let x = (f & 1) * 8; x < HILOS; x += 16) disco(c, x, y, 0.95, MARFIL); c.fillStyle = SOMBRA; c.fillRect(0, 542, HILOS, 14); c.fillStyle = GRANA; c.fillRect(0, 543.6, HILOS, 12.4); for (let x = 6; x < HILOS; x += 12) disco(c, x, 549.6, 2, x % 24 === 6 ? ORO : MARFIL);
  const pon = (x: number, y: number, k: number, f: () => void): void => { c.save(); c.translate(x, y); c.scale(k, k); f(); c.restore(); }; pon(34, 542, 0.86, () => ganso(c, MARFIL, GRANA, -4)); pon(98, 542, 1.42, () => camello(c, GRANA, JADE)); pon(182, 529, 0.64, () => caballo(c, MARFIL, GRANA, ORO, false)); pon(256, 507, 0.38, () => danzante(c)); pon(333, 517, 0.32, () => elefante(c));
  for (const x of [0, 366]) { c.fillStyle = SOMBRA; c.fillRect(x, 32, 18, 370); c.fillStyle = ORO; c.fillRect(x + 1, 32, 1.6, 370); c.fillRect(x + 15.4, 32, 1.6, 370); for (let y = 42, i = 0; y < 398; y += 14, i++) { const g = i % 2 ? GRANA : ANIL; disco(c, x + 9, y, 4.8, MARFIL); disco(c, x + 9, y, 2.4, g); disco(c, x + 9, y + 7, 1.4, ORO); } }
  for (const y of [0, 556]) { c.fillStyle = SOMBRA; c.fillRect(0, y, HILOS, 32); c.fillStyle = ORO; c.fillRect(0, y + 1.2, HILOS, 1.8); c.fillRect(0, y + 29, HILOS, 1.8); for (let x = 24, i = 0; x < HILOS; x += 48, i++) { roseta(c, x, y + 16, 11, 12, i % 2 ? ORO : MARFIL, i % 2 ? JADE : GRANA); for (const k of [-1, 1]) hoja(c, x + 24, y + 16 + k * 1.5, (k * Math.PI) / 2, 10, 4.4, k > 0 ? JADE : GRANA, MARFIL); } }
}];
/** Una sola figura por nivel; se revela completa solo cuando se acaban sus ejercicios. */
const FIGURAS: Pinta[] = [ARBOL, FRANJAS, PUERTA, DRAGONES, LIEBRES, GIRO, ELEFANTE, TELAR];
const hechos = new Map<Pinta, Tramo>();
function hacer(p: Pinta): Tramo { let x = hechos.get(p); if (!x) { x = { filas: p[0], casillas: aCuadricula(HILOS, p[0], p[1]) }; hechos.set(p, x); } return x; }
export const figuraDe = (nivel: number): Tramo => hacer(FIGURAS[nivel]);
export const portada = (): Tramo => hacer(PORTADA);
/** La misma figura con el doble de hilos por lado, lista como imagen RGBA: color y, en alfa, el tipo de seda (igual que `Tela`). Para verla de cerca. */
export const FINURA_HD = 4;
export function pinturaHD(nivel: number): Uint8Array {
  const [filas, pinta] = FIGURAS[nivel], q = aCuadricula(HILOS, filas, pinta, FINURA_HD, 2), out = new Uint8Array(q.length * 4), p = new Uint32Array(out.buffer); for (let i = 0; i < q.length; i++) p[i] = TINTE[q[i]]; return out;
}

/** Color y alfa de cada seda, en un solo número: figura (255), oro (200) o fondo (90). */
const TINTE = new Uint32Array(new Uint8Array(SEDAS.flatMap((h, s) => [...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), s === 1 ? 200 : s === 0 || s === 5 ? 90 : 255])).buffer);

/** La tela que se va tejiendo y las tarjetas que la mandan. Se le agregan tramos; nunca se le quitan. */
export class Tela {
  /** Seda visible en cada casilla: color y, en alfa, si es figura (255), oro (200) o fondo (90). */
  readonly pintura = new Uint8Array(HILOS * MEMORIA * FINURA * FINURA * 4);
  /** Una fila por tarjeta: 255 donde hay agujero y ese hilo sube. */
  readonly tarjetas = new Uint8Array(HILOS * (MEMORIA / POR_GOLPE));
  private tramas = new Uint8Array(MEMORIA / POR_GOLPE);
  filas = 0;
  private puntos = new Uint32Array(this.pintura.buffer);

  /** Seda que lleva la lanzadera en esa línea. */
  trama(linea: number): string { return SEDAS[this.tramas[linea % this.tramas.length]]; }
  vaciar(): void { this.filas = 0; this.pintura.fill(0); this.tarjetas.fill(0); }
  agregar(t: Tramo): void {
    const W = HILOS * FINURA, H = MEMORIA * FINURA;
    for (let f = 0; f < t.filas * FINURA; f++) for (let e = 0, y = (this.filas * FINURA + f) % H; e < W; e++) this.puntos[y * W + e] = TINTE[t.casillas[f * W + e]];
    for (let f = 0; f < t.filas; f += POR_GOLPE) {
      const l = ((this.filas + f) / POR_GOLPE) % this.tramas.length, cuenta = [0, 0, 0, 0, 0, 0];
      for (let e = 0; e < HILOS; e++) {
        const s = t.casillas[f * FINURA * W + e * FINURA]; cuenta[s]++;
        // Fondo: sarga de 4. Figura: la trama flota y un hilo de cada 6 la amarra.
        this.tarjetas[l * HILOS + e] = (s === 0 || s === 5 ? (e + l) % 4 === 0 : (e + l * 5) % 6 !== 0) ? 255 : 0;
      }
      cuenta[0] = cuenta[5] = 0; const m = Math.max(...cuenta); this.tramas[l] = m > 12 ? cuenta.indexOf(m) : 0;
    }
    this.filas += t.filas;
  }
}
