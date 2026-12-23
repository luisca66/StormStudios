// cabin-room.ts — El interior de la nave: una sala de verdad alrededor del piloto, no un marco.
// Mamparo con ventanal profundo, muros con ventanas laterales, techo, costillas, consola y controles
// en relieve. Medidas en metros de cabina; el ojo está en el origen y mira a −z.

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { type Finish, type Frame, type PartBin, rod, sweep } from "./cabin-kit";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Distancia del ojo al mamparo de proa. */
export const BOW = 1.5;

export interface Room {
  narrow: boolean;
  /** Medio ancho de muro a muro. */
  wall: number;
  /** Altura donde el muro se inclina hacia el techo. */
  shoulder: number;
  /** Medio ancho del techo plano. */
  crown: number;
  top: number;
  floor: number;
  back: number;
  desk: number;
  window: THREE.Vector2[];
  /** Ventanas laterales: [z0, z1, y0, y1]. */
  sides: [number, number, number, number][];
}

export interface Led { matrix: THREE.Matrix4; color: THREE.Color; phase: number; blink: number }
export interface RoomExtras { leds: Led[]; displays: THREE.BufferGeometry[]; lamps: THREE.BufferGeometry[] }

export function shapeRoom(halfW: number, H: number, narrow: boolean): Room {
  const x = halfW * BOW, y = H * BOW;
  const win: [number, number][] = narrow
    ? [[0.8, -0.44], [0.82, 0.5], [0.56, 0.78], [-0.56, 0.78], [-0.82, 0.5], [-0.8, -0.44]]
    : [[0.6, -0.51], [0.635, 0.36], [0.45, 0.71], [-0.45, 0.71], [-0.635, 0.36], [-0.6, -0.51]];
  const window = win.map(([u, v]) => new THREE.Vector2(u * x, v * y));
  return {
    narrow, window, wall: (narrow ? 0.93 : 0.71) * x, shoulder: (narrow ? 0.6 : 0.45) * y, crown: (narrow ? 0.62 : 0.49) * x,
    top: (narrow ? 0.9 : 0.79) * y, floor: -1.05, back: 0.5, desk: win[0][1] * y - 0.075,
    sides: [[-1.39, -0.89, -0.13, 0.27], [-0.72, -0.4, -0.13, 0.27]],
  };
}

/** Polígono de esquinas suavizadas recorrido a paso constante, en el plano z. */
export function contour(points: THREE.Vector2[], round: number, closed: boolean, z: number): (t: number) => Frame {
  const path = new THREE.Path(), n = points.length;
  points.forEach((p, i) => {
    if (!closed && (i === 0 || i === n - 1)) { if (i) path.lineTo(p.x, p.y); else path.moveTo(p.x, p.y); return; }
    const toward = (q: THREE.Vector2) => p.clone().add(q.clone().sub(p).setLength(Math.min(round, p.distanceTo(q) * 0.45)));
    const a = toward(points[(i + n - 1) % n]), b = toward(points[(i + 1) % n]);
    if (i) path.lineTo(a.x, a.y); else path.moveTo(a.x, a.y);
    path.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  if (closed) path.closePath();
  path.arcLengthDivisions = 60;
  return (t) => {
    const k = closed ? ((t % 1) + 1) % 1 : THREE.MathUtils.clamp(t, 0, 1), p = path.getPointAt(k), d = path.getTangentAt(k);
    return { p: V(p.x, p.y, z), out: V(d.y, -d.x, 0), up: V(0, 0, 1) };
  };
}

/** Placa biselada sobre el plano z = 0. */
export function slab(w: number, h: number, depth: number, bevel: number): THREE.BufferGeometry {
  const a = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => V(x, y, 0));
  const b = a.map((p) => V(p.x - Math.sign(p.x) * bevel, p.y - Math.sign(p.y) * bevel, depth)), pts = [b[0], b[1], b[2], b[0], b[2], b[3]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; pts.push(a[i], a[j], b[j], a[i], b[j], b[i]); }
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  g.computeVertexNormals();
  return g;
}

/** Azar repetible: la nave es la misma en cada viaje. */
function dice(seed: number): () => number {
  let s = seed * 7919 + 13;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

const LED_COLORS = [0x59d8ff, 0x59d8ff, 0x59d8ff, 0xffb14a, 0xffb14a, 0xdff6ff, 0x5effc0, 0xff5a3c];

class Fitter {
  constructor(private bin: PartBin, private extras: RoomExtras) {}
  put(finish: Finish, g: THREE.BufferGeometry, m: THREE.Matrix4, x = 0, y = 0, z = 0): void {
    this.bin.add(finish, g, m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)));
  }
  toggle(m: THREE.Matrix4, x: number, y: number, on: boolean): void {
    this.put("titanium", new THREE.CylinderGeometry(0.0062, 0.0074, 0.005, 6).rotateX(Math.PI / 2), m, x, y, 0.0025);
    this.put("titanium", new THREE.CylinderGeometry(0.0027, 0.0017, 0.021, 7).translate(0, 0.012, 0).rotateX(Math.PI / 2 + (on ? -0.5 : 0.5)), m, x, y, 0.003);
  }
  knob(m: THREE.Matrix4, x: number, y: number, r: number, turn: number): void {
    this.put("gasket", new THREE.CylinderGeometry(r * 1.28, r * 1.34, 0.003, 12).rotateX(Math.PI / 2), m, x, y, 0.0015);
    this.put("graphite", new THREE.CylinderGeometry(r * 0.82, r, r * 1.3, 10).rotateX(Math.PI / 2), m, x, y, r * 0.65 + 0.002);
    this.put("ceramic", slab(r * 0.22, r * 0.8, 0.0012, 0.0002).translate(0, r * 0.36, 0).rotateZ(turn), m, x, y, r * 1.3 + 0.002);
  }
  button(m: THREE.Matrix4, x: number, y: number, w: number, h: number, roll: () => number): void {
    this.put("gasket", slab(w + 0.005, h + 0.005, 0.002, 0.0008), m, x, y, 0);
    const lit = roll() < 0.62;
    if (!lit) { this.put("graphite", slab(w, h, 0.0065, 0.0016), m, x, y, 0.001); return; }
    this.extras.leds.push({
      matrix: m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, 0.001)).scale(V(w, h, 1)),
      color: new THREE.Color(LED_COLORS[Math.floor(roll() * LED_COLORS.length)]), phase: roll() * 40, blink: roll() < 0.18 ? 0.4 + roll() : 0,
    });
  }
  /** Pantallita empotrada; `kind` elige lo que dibuja el sombreador. */
  display(m: THREE.Matrix4, x: number, y: number, w: number, h: number, kind: number): void {
    const ring = [new THREE.Vector2(-w / 2, -h / 2), new THREE.Vector2(w / 2, -h / 2), new THREE.Vector2(w / 2, h / 2), new THREE.Vector2(-w / 2, h / 2)];
    this.put("graphite", sweep([[-0.001, 0.001], [0.001, 0.007], [0.0065, 0.007], [0.0095, 0]], contour(ring, 0.008, true, 0), 20), m, x, y, 0);
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv as THREE.BufferAttribute;
    // La unidad entera de u guarda el tipo de pantalla.
    for (let i = 0; i < uv.count; i++) uv.setX(i, kind + 0.001 + uv.getX(i) * 0.998);
    g.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, 0.0015)));
    this.extras.displays.push(g);
  }
  /** Tablero completo: filas de interruptores, perillas, teclas y una pantalla. */
  board(m: THREE.Matrix4, w: number, h: number, seed: number, screen: boolean): void {
    const roll = dice(seed), pad = 0.016;
    this.put("hull", slab(w, h, 0.014, 0.0055), m);
    for (const x of [-1, 1]) for (const y of [-1, 1]) this.put("titanium", new THREE.CylinderGeometry(0.0036, 0.0036, 0.003, 6).rotateX(Math.PI / 2), m, x * (w / 2 - 0.0125), y * (h / 2 - 0.0125), 0.015);
    const top = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.014)), inner = w - pad * 2 - 0.012;
    let y = h / 2 - pad - 0.012;
    if (screen) { const sh = Math.min(0.1, h * 0.32); this.display(top, 0, y - sh / 2 + 0.004, inner * 0.94, sh, Math.floor(roll() * 4)); y -= sh + 0.022; }
    for (let row = Math.floor(roll() * 3); y > -h / 2 + pad + 0.008; row++) {
      const kind = row % 3;
      if (kind === 0) { const n = Math.max(3, Math.floor(inner / 0.027)); for (let i = 0; i < n; i++) this.toggle(top, (i / (n - 1) - 0.5) * (inner - 0.016), y, roll() > 0.45); y -= 0.04; }
      else if (kind === 1) { const n = Math.max(3, Math.floor(inner / 0.031)), bw = inner / n - 0.007; for (let i = 0; i < n; i++) this.button(top, ((i + 0.5) / n - 0.5) * inner, y, Math.min(bw, 0.021), 0.0105, roll); y -= 0.034; }
      else { const n = Math.max(2, Math.floor(inner / 0.05)); for (let i = 0; i < n; i++) this.knob(top, ((i + 0.5) / n - 0.5) * inner, y - 0.004, 0.0125, (roll() - 0.5) * 4); y -= 0.05; }
    }
  }
}

export function buildRoom(bin: PartBin, extras: RoomExtras, room: Room): void {
  const { wall, shoulder, crown, top, floor, back, desk, window: win } = room, fit = new Fitter(bin, extras);
  const hull = [[wall, floor], [wall, shoulder], [crown, top], [-crown, top], [-wall, shoulder], [-wall, floor]].map(([x, y]) => new THREE.Vector2(x, y));

  /** Marco sobre un tramo del casco: x local = +z de la nave, y local = a lo largo, z local = hacia adentro. */
  const on = (k: number, s: number, z: number): THREE.Matrix4 => {
    const a = hull[k], b = hull[k + 1], d = b.clone().sub(a).normalize(), p = a.clone().lerp(b, s);
    return new THREE.Matrix4().makeBasis(V(0, 0, 1), V(d.x, d.y, 0), V(-d.y, d.x, 0)).setPosition(p.x, p.y, z);
  };
  const shell = (k: number, holes: [number, number, number, number][]) => {
    const len = hull[k].distanceTo(hull[k + 1]), shape = new THREE.Shape([new THREE.Vector2(-BOW, 0), new THREE.Vector2(back, 0), new THREE.Vector2(back, len), new THREE.Vector2(-BOW, len)]);
    for (const [x0, x1, y0, y1] of holes) shape.holes.push(new THREE.Path([new THREE.Vector2(x0, y0), new THREE.Vector2(x0, y1), new THREE.Vector2(x1, y1), new THREE.Vector2(x1, y0)]));
    bin.add("graphite", new THREE.ShapeGeometry(shape), on(k, 0, 0));
  };
  const tall = shoulder - floor;
  shell(0, room.sides.map(([a, b, y0, y1]) => [a, b, y0 - floor, y1 - floor]));
  shell(4, room.sides.map(([a, b, y0, y1]) => [a, b, shoulder - y1, shoulder - y0]));
  for (const k of [1, 2, 3]) shell(k, []);
  bin.add("gasket", new THREE.PlaneGeometry(wall * 2, BOW + back).rotateX(-Math.PI / 2), new THREE.Matrix4().makeTranslation(0, floor, (back - BOW) / 2));

  // ---------- Proa: mamparo, ventanal de pared gruesa y marco de cerámica ----------
  const bow = new THREE.Shape(hull);
  bow.holes.push(new THREE.Path(win.map((p) => p.clone().multiplyScalar(1.012))));
  bin.add("hull", new THREE.ShapeGeometry(bow), new THREE.Matrix4().makeTranslation(0, 0, -BOW));
  const ring = contour(win, 0.13, true, -BOW), plates = 18, gap = 0.0011;
  bin.add("graphite", sweep([[-0.012, -0.12], [-0.01, -0.075], [-0.007, -0.073], [-0.005, -0.025], [0, -0.004], [0.004, 0.012], [0.012, 0.016], [0.056, 0.016], [0.066, 0]], ring, 120));
  bin.add("gasket", sweep([[-0.018, -0.122], [-0.011, -0.117]], ring, 120));
  bin.add("light", sweep([[0.0062, 0.0165], [0.0092, 0.0172]], ring, 120));
  for (let i = 0; i < plates; i++) {
    const a = i / plates + gap, b = (i + 1) / plates - gap, mid = ring((a + b) / 2);
    bin.add("ceramic", sweep([[0.0125, 0.014], [0.0145, 0.024], [0.02, 0.028], [0.043, 0.026], [0.054, 0.015], [0.055, 0.004]], (t) => ring(a + (b - a) * t), 12));
    bin.add("titanium", new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 6).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(mid.p.x + mid.out.x * 0.032, mid.p.y + mid.out.y * 0.032, -BOW + 0.028));
  }

  // ---------- Costillas ----------
  const rib = (z: number, from: number, to: number, size: number) => {
    const path = contour(hull, 0.06, false, z), cut = (t: number) => path(from + (to - from) * t);
    bin.add("ceramic", sweep([[0, -0.026 * size], [-0.024 * size, -0.021 * size], [-0.034 * size, -0.012 * size], [-0.034 * size, -0.0035]], cut, 48));
    bin.add("ceramic", sweep([[-0.034 * size, 0.0035], [-0.034 * size, 0.012 * size], [-0.024 * size, 0.021 * size], [0, 0.026 * size]], cut, 48));
    bin.add("gasket", sweep([[-0.034 * size, -0.0035], [-0.028 * size, -0.0035], [-0.028 * size, 0.0035], [-0.034 * size, 0.0035]], cut, 48));
  };
  let length = 0; for (let i = 0; i < 5; i++) length += hull[i].distanceTo(hull[i + 1]);
  const up = tall / length;
  rib(-1.15, up * 0.985, 1 - up * 0.985, 0.8);
  for (const z of [-0.8, -0.32, 0.16]) rib(z, 0, 1, 1.15);

  // ---------- Techo ----------
  const slope = hull[1].distanceTo(hull[2]);
  const bays: [number, number][] = [[-1.45, -1.185], [-1.115, -0.845], [-0.755, -0.37], [-0.27, 0.11]];
  if (!room.narrow) bays.forEach(([a, b], i) => { for (const k of [1, 3]) fit.board(on(k, 0.5, (a + b) / 2), b - a, slope * 0.86, 11 + i * 5 + k, i % 2 === 1); });
  for (const s of [-1, 1]) {
    // Tuberías y mazos de cables que corren hacia la proa: marcan la fuga.
    for (const [x, r, finish] of [[0.9, 0.0125, "titanium"], [0.8, 0.0085, "gasket"], [0.74, 0.0085, "gasket"]] as const) {
      const y = top - r - 0.012;
      bin.add(finish, new THREE.CylinderGeometry(r, r, BOW + back, 12).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(s * crown * x, y, (back - BOW) / 2));
      for (const z of [-1.36, -1.02, -0.62, -0.1]) bin.add("ceramic", new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.018, 12).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(s * crown * x, y, z));
    }
    // Cable suelto que cuelga entre costillas.
    bin.add("gasket", rod([V(s * crown * 0.98, top - 0.02, -1.42), V(s * crown * 1.02, top - 0.075, -1.28), V(s * crown * 1.04, top - 0.035, -1.13), V(s * crown * 1.05, top - 0.1, -0.95), V(s * crown * 1.04, top - 0.03, -0.78)], 0.0055, 26, 6));
    // Línea de luz a lo largo del hombro.
    bin.add("light", new THREE.BoxGeometry(0.005, 0.005, BOW + back - 0.02), new THREE.Matrix4().makeTranslation(s * (wall - 0.006), shoulder - 0.004, (back - BOW) / 2));
    bin.add("ceramic", slab(BOW + back - 0.02, 0.02, 0.012, 0.004), on(s > 0 ? 0 : 4, s > 0 ? 1 - 0.026 / tall : 0.026 / tall, (back - BOW) / 2));
  }
  // Consola de techo con dos lámparas y su tablero.
  const over = new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.22).setPosition(0, top - 0.055, -1.2);
  bin.add("graphite", new THREE.BoxGeometry(crown * 1.2, 0.09, 0.34), new THREE.Matrix4().makeRotationX(-0.22).setPosition(0, top - 0.006, -1.2));
  if (!room.narrow) {
    fit.board(over, crown * 0.62, 0.3, 77, false);
    for (const s of [-1, 1]) {
      const m = over.clone().multiply(new THREE.Matrix4().makeTranslation(s * crown * 0.455, 0, 0));
      fit.put("ceramic", slab(crown * 0.22, 0.27, 0.012, 0.005), m);
      const g = slab(0.012, 0.21, 0.003, 0.001);
      extras.lamps.push(g.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.0122))));
    }
  }

  // ---------- Muros: ventanas laterales, pantallas y repisas de mando ----------
  for (const s of [-1, 1]) {
    const k = s > 0 ? 0 : 4, at = (y: number, z: number) => on(k, s > 0 ? (y - floor) / tall : (shoulder - y) / tall, z);
    room.sides.forEach(([a, b, y0, y1], i) => {
      const w = b - a, h = y1 - y0, m = at((y0 + y1) / 2, (a + b) / 2);
      const pane = contour([new THREE.Vector2(-w / 2, -h / 2), new THREE.Vector2(w / 2, -h / 2), new THREE.Vector2(w / 2, h / 2), new THREE.Vector2(-w / 2, h / 2)], 0.075, true, 0);
      // La pestaña cubre las esquinas rectas del hueco.
      bin.add("graphite", sweep([[-0.012, -0.11], [-0.008, -0.03], [-0.004, 0.006], [0.004, 0.012], [0.045, 0.012], [0.05, 0]], pane, 56), m);
      bin.add("light", sweep([[-0.0015, 0.0112], [0.001, 0.0124]], pane, 56), m);
      for (let j = 0; j < 6; j++) bin.add("ceramic", sweep([[0.006, 0.01], [0.008, 0.02], [0.03, 0.02], [0.037, 0.01]], (t) => pane((j + 0.012 + t * 0.976) / 6), 14), m);
      if (!room.narrow) fit.board(at(y0 - 0.165, (a + b) / 2), w * 0.94, 0.2, 31 + i * 3 + s, true);
    });
    if (room.narrow) continue;
    // Repisa de mando a cada lado del asiento.
    const deep = 0.24, z = -0.45, y = desk + 0.03, long = 1.1;
    bin.add("graphite", new THREE.BoxGeometry(deep, 0.5, long), new THREE.Matrix4().makeTranslation(s * (wall - deep / 2), y - 0.25, z));
    const flat = new THREE.Matrix4().makeBasis(V(0, 0, -s), V(-s, 0, 0), V(0, 1, 0)).setPosition(s * (wall - deep / 2), y, z);
    for (const [i, x] of [-0.36, 0, 0.36].entries()) fit.board(flat.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, 0)), 0.34, deep * 0.94, 51 + i * 4 + s, false);
    bin.add("light", new THREE.BoxGeometry(0.003, 0.003, long), new THREE.Matrix4().makeTranslation(s * (wall - deep - 0.001), y - 0.012, z));
    // Asideros verticales junto al ventanal.
    const gx = s * (win[1].x + 0.095), gz = -BOW + 0.05;
    bin.add("titanium", rod([V(gx, -0.2, -BOW), V(gx, -0.19, gz), V(gx, -0.05, gz + 0.004), V(gx, 0.1, gz), V(gx, 0.11, -BOW)], 0.0068, 24, 8));
  }

  // ---------- Consola de proa ----------
  const bench = (t: number): Frame => ({ p: V((t * 2 - 1) * wall, desk, -BOW), out: V(0, 0, 1), up: V(0, 1, 0) });
  bin.add("graphite", sweep([[0, 0.08], [0.02, 0.012], [0.05, 0], [0.25, 0], [0.275, -0.008], [0.3, -0.03], [0.52, -0.17], [0.55, -0.2], [0.56, -0.6]], bench, 8));
  for (let i = 0; i < 9; i++) {
    const a = i / 9 + 0.0012, b = (i + 1) / 9 - 0.0012;
    bin.add("ceramic", sweep([[0.052, 0], [0.055, 0.007], [0.24, 0.007], [0.262, 0.001], [0.274, -0.006]], (t) => bench(a + (b - a) * t), 2));
  }
  bin.add("light", sweep([[0.277, -0.0075], [0.28, -0.0105]], bench, 8));
  if (!room.narrow) {
    // Tableros inclinados del pupitre, de lado a lado.
    const tilt = Math.atan2(0.14, 0.22), n = 5;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * (wall - 0.24) * 2, m = new THREE.Matrix4().makeRotationX(-Math.PI / 2 + tilt).setPosition(x, desk - 0.1, -BOW + 0.41);
      fit.board(m, ((wall - 0.24) * 2) / n - 0.012, 0.235, 91 + i, i !== 2);
    }
  }
}

/** Pantallas del tablero: osciloscopio, barras, relieve y registros. Todo decorativo. */
export function displayMaterial(accent: THREE.Color): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 }, uSong: { value: 0 }, uTint: { value: accent } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 vUv; uniform float uTime, uPower, uSong; uniform vec3 uTint;
      float h1(float n) { return fract(sin(n * 91.345) * 47453.5453); }
      float line(float d, float w) { float a = fwidth(d); return 1.0 - smoothstep(w, w + a * 1.5, abs(d)); }
      void main() { float kind = floor(vUv.x); vec2 p = vec2(fract(vUv.x), vUv.y); vec3 ice = mix(uTint, vec3(0.75, 0.95, 1.0), 0.55), c = vec3(0.004, 0.018, 0.028);
        vec2 g = abs(fract(p * vec2(8.0, 4.0)) - 0.5); c += ice * 0.05 * smoothstep(0.47, 0.5, max(g.x, g.y));
        if (kind < 0.5) { float a = 0.07 + 0.22 * uSong, y = 0.5 + a * sin(p.x * 26.0 - uTime * 3.0) * sin(p.x * 3.14159) + 0.05 * sin(p.x * 61.0 + uTime * 5.0); c += ice * line(p.y - y, 0.012) * 0.95; }
        else if (kind < 1.5) { float i = floor(p.x * 14.0), f = fract(p.x * 14.0), v = 0.2 + 0.6 * (0.5 + 0.5 * sin(uTime * (0.5 + h1(i)) + i * 2.1)) * h1(i + 3.0) + 0.2 * uSong * h1(i + 8.0);
          c += mix(ice, vec3(1.0, 0.62, 0.2), step(0.62, p.y)) * step(p.y, v) * step(0.18, f) * step(0.25, fract(p.y * 16.0)) * 0.7; }
        else if (kind < 2.5) { for (int k = 0; k < 5; k++) { float q = float(k), y = 0.14 + q * 0.15 + 0.1 * sin(p.x * (4.0 + q) + q * 2.0 + uTime * 0.15) * sin(p.x * 3.0 + q); c += ice * line(p.y - y, 0.006) * (0.25 + q * 0.14); }
          float s = fract(uTime * 0.12); c += ice * smoothstep(0.12, 0.0, s - p.x) * step(p.x, s) * 0.18; }
        else { float r = floor(p.y * 7.0), f = fract(p.y * 7.0), w = 0.25 + 0.65 * h1(r + floor(uTime * 0.4 + h1(r) * 5.0)); float word = step(0.25, fract(p.x * 9.0 + h1(r) * 3.0));
          c += mix(ice, vec3(1.0, 0.7, 0.3), step(0.8, h1(r + 2.0))) * step(0.06, p.x) * step(p.x, w) * step(0.35, f) * step(f, 0.75) * word * 0.55; }
        float e = min(min(p.x, 1.0 - p.x) * 2.0, min(p.y, 1.0 - p.y)); c *= smoothstep(0.0, 0.1, e);
        gl_FragColor = vec4(c * uPower, 1.0); }`,
  });
}

export function merged(list: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  if (!list.length) return null;
  const g = mergeGeometries(list);
  for (const x of list) x.dispose();
  return g;
}
