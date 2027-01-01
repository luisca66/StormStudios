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
/** La tela es una sola y no se borra: guarda las últimas 2048 filas, más que los dos niveles juntos. */
export const MEMORIA = 2048;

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

const FINO = 3;
function aCuadricula(w0: number, h0: number, pinta: (c: C) => void): Uint8Array {
  const w = w0 * FINURA, h = h0 * FINURA;
  const cv = document.createElement("canvas"); cv.width = w * FINO; cv.height = h * FINO;
  const c = cv.getContext("2d", { willReadFrequently: true })!; c.scale(FINO * FINURA, FINO * FINURA); c.lineCap = "round"; c.lineJoin = "round"; pinta(c);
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
/** Una sola figura por nivel; se revela completa solo cuando se acaban sus ejercicios. */
const FIGURAS: Pinta[] = [ARBOL, FRANJAS, PUERTA];
const hechos = new Map<Pinta, Tramo>();
function hacer(p: Pinta): Tramo { let x = hechos.get(p); if (!x) { x = { filas: p[0], casillas: aCuadricula(HILOS, p[0], p[1]) }; hechos.set(p, x); } return x; }
export const figuraDe = (nivel: number): Tramo => hacer(FIGURAS[nivel]);
export const portada = (): Tramo => hacer(PORTADA);

/** La tela que se va tejiendo y las tarjetas que la mandan. Se le agregan tramos; nunca se le quitan. */
export class Tela {
  /** Seda visible en cada casilla: color y, en alfa, si es figura (255), oro (200) o fondo (90). */
  readonly pintura = new Uint8Array(HILOS * MEMORIA * FINURA * FINURA * 4);
  /** Una fila por tarjeta: 255 donde hay agujero y ese hilo sube. */
  readonly tarjetas = new Uint8Array(HILOS * (MEMORIA / POR_GOLPE));
  private tramas = new Uint8Array(MEMORIA / POR_GOLPE);
  filas = 0;
  private puntos = new Uint32Array(this.pintura.buffer);
  /** Color y alfa de cada seda, en un solo número. */
  private tinte = new Uint32Array(new Uint8Array(SEDAS.flatMap((h, s) => [...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), s === 1 ? 200 : s === 0 || s === 5 ? 90 : 255])).buffer);

  /** Seda que lleva la lanzadera en esa línea. */
  trama(linea: number): string { return SEDAS[this.tramas[linea % this.tramas.length]]; }
  vaciar(): void { this.filas = 0; this.pintura.fill(0); this.tarjetas.fill(0); }
  agregar(t: Tramo): void {
    const W = HILOS * FINURA, H = MEMORIA * FINURA;
    for (let f = 0; f < t.filas * FINURA; f++) for (let e = 0, y = (this.filas * FINURA + f) % H; e < W; e++) this.puntos[y * W + e] = this.tinte[t.casillas[f * W + e]];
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
