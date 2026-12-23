// instruments.ts — El instrumento de cada mundo, a escala de monumento, alrededor del rosetón.
// Cada uno se enciende de abajo arriba con la racha (`awaken`).

import * as THREE from "three";
import { AWAKE } from "../art/stage";
import { box, extrude, fuse, painted, rod, scatter, tint, tube, type Placement } from "../art/kit";
import { surface } from "../art/surfaces";
import { SkyStrings } from "./common";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const V2 = (x: number, y: number) => new THREE.Vector2(x, y);

/** Luz propia que sube con la racha. `base` evita que el instrumento sea una silueta a contraluz. */
function awaken<T extends THREE.MeshStandardMaterial>(material: T, o: { base: number; gain: number; tone: string; top: number }): T {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey;
  const own = { uAwake: AWAKE, uAwBase: { value: o.base }, uAwGain: { value: o.gain }, uAwTone: { value: new THREE.Color(o.tone) }, uAwTop: { value: o.top } };
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    Object.assign(shader.uniforms, own);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying float vAwY;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvAwY = (modelMatrix * vec4(transformed, 1.0)).y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vAwY; uniform float uAwake; uniform float uAwBase; uniform float uAwGain; uniform float uAwTop; uniform vec3 uAwTone;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float awFront = uAwake * (uAwTop + 8.0);
        totalEmissiveRadiance += diffuseColor.rgb * (uAwBase + uAwTone * uAwGain * (1.0 - smoothstep(awFront - 8.0, awFront, vAwY)) * uAwake);`);
  };
  material.customProgramCacheKey = () => `${key.call(material)}-aw`;
  return material;
}

const mesh = (parts: THREE.BufferGeometry[], material: THREE.Material, z = 0) => {
  const m = new THREE.Mesh(fuse(parts), material);
  m.position.z = z; m.castShadow = m.receiveShadow = true;
  return m;
};
/** Media silueta suave (de arriba abajo) reflejada en el eje del instrumento. */
function mirrored(half: [number, number][], n = 48): THREE.Vector2[] {
  const curve = new THREE.CatmullRomCurve3(half.map(([x, y]) => V(x, y))), right = curve.getPoints(n).map((p) => V2(p.x, p.y));
  return [...right, ...right.map((p) => V2(-p.x, p.y)).reverse()];
}
const disc = (r: number, d: number, x: number, y: number, z: number, sides = 20) => new THREE.CylinderGeometry(r, r, d, sides).rotateX(Math.PI / 2).translate(x, y, z);

export interface Instrument { root: THREE.Group; strings?: SkyStrings }

// --- Guitarra: medio cuerpo brota del patio y el mástil sube a la noche --------------------

export function giantGuitar(): Instrument {
  const root = new THREE.Group(), Y = 6.2, NUT = 44, SCALE = 46;
  const outline = mirrored([[3, 21.6], [7.6, 21.5], [12.4, 19.8], [15.5, 16], [16, 11.6], [14.9, 7.2], [13.8, 3.2], [14.6, -1.4]]);
  const hole = () => { const p = new THREE.Path(); p.absarc(0, Y, 5.5, 0, Math.PI * 2, true); return p; };
  const top = new THREE.Shape(outline), side = new THREE.Shape(outline); top.holes.push(hole()); side.holes.push(hole());
  const glow = { gain: 0.34, tone: "#ffc27a", top: 56 };
  const spruce = awaken(surface(painted(0.42), "wood", { scale: 0.09 }), { ...glow, base: 0.16 });
  const dark = awaken(painted(0.3), { ...glow, base: 0.14 });
  root.add(mesh([tint(extrude(top, 0.5, 48), "#d39a55", (p) => 0.72 + 0.28 * Math.min(1, Math.max(0, p.y) / 12))], spruce, 0));
  const parts = [tint(extrude(side, 6, 48).translate(0, 0, -3.3), "#4a2114")];
  // Filetes del contorno.
  const rim = outline.map((p) => V(p.x, p.y, 0.3));
  parts.push(tint(tube(rim, 0.2, 180, 6), "#ecd9b4"), tint(tube(rim.map((p) => V(p.x * 0.968, p.y - (p.y > 12 ? 0.42 : 0), 0.3)), 0.07, 180, 5), "#2a120a"));
  // Roseta: mosaico entre dos aros.
  for (const [r, w, c] of [[5.62, 0.1, "#ecd9b4"], [6.02, 0.06, "#2a120a"], [7.15, 0.06, "#2a120a"], [7.45, 0.09, "#ecd9b4"]] as const) parts.push(tint(new THREE.TorusGeometry(r, w, 6, 96).translate(0, Y, 0.3), c));
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    parts.push(tint(box(0.46, 0.46, 0.14).rotateZ(Math.PI / 4).scale(1.25, 0.8, 1).rotateZ(a).translate(Math.cos(a) * 6.58, Y + Math.sin(a) * 6.58, 0.3), ["#1b4a7a", "#e2c48a", "#a5472a"][i % 3]));
  }
  // Mástil, diapasón y trastes en su sitio verdadero: el 12 cae en la unión con el cuerpo.
  parts.push(tint(box(6, NUT - 19, 2.4, 0, (NUT + 19) / 2, -0.9), "#5c2c18"), tint(box(6.8, NUT - 12.6, 0.7, 0, (NUT + 12.6) / 2, 0.6), "#1b120f"));
  for (let n = 1; n <= 19; n++) parts.push(tint(box(6.8, 0.16, 0.2, 0, NUT - SCALE * (1 - 2 ** (-n / 12)), 1.02), "#e6c47c"));
  parts.push(tint(box(6.8, 0.6, 1.1, 0, NUT + 0.2, 0.7), "#f3e6c8"));
  // Clavijero con sus dos ventanas y seis clavijas.
  const head = new THREE.Shape([V2(-3.3, NUT), V2(3.3, NUT), V2(4.5, NUT + 2.2), V2(4.6, NUT + 10.4), V2(2.6, NUT + 11.4), V2(1.5, NUT + 12.6), V2(0, NUT + 12), V2(-1.5, NUT + 12.6), V2(-2.6, NUT + 11.4), V2(-4.6, NUT + 10.4), V2(-4.5, NUT + 2.2)]);
  for (const s of [-1, 1]) { const w = new THREE.Path([V2(s * 1.3, NUT + 2.4), V2(s * 2.9, NUT + 2.4), V2(s * 2.9, NUT + 9.6), V2(s * 1.3, NUT + 9.6)]); head.holes.push(w); }
  parts.push(tint(extrude(head, 1.5, 6), "#5c2c18"));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const y = NUT + 3.6 + i * 2.4;
    parts.push(tint(rod(0.36, 0.36, 2, 0, -1, 0, 12).rotateZ(Math.PI / 2).translate(s * 2.1, y, 0), "#f3e6c8"), tint(rod(0.16, 0.16, 1.6, 0, -0.8, 0, 8).rotateZ(Math.PI / 2).translate(s * 5.2, y, 0), "#d8b05e"), tint(new THREE.SphereGeometry(0.8, 14, 10).scale(1, 0.75, 0.55).translate(s * 6.3, y, 0), "#f3e6c8"));
  }
  root.add(mesh(parts, dark));
  root.position.z = -72.6;
  const strings = new SkyStrings(Array.from({ length: 6 }, (_, i) => { const u = i - 2.5; return [V(u * 1.18, -1, -70.8), V(u * 1.1, 20, -70.95), V(u * 0.95, NUT, -71.1)]; }), "#e2b45c", 0.1, "x");
  return { root, strings };
}

// --- Corno: pabellón, vueltas, cilindros y un tubo que serpentea entre los árboles ----------

export function giantHorn(): Instrument {
  const root = new THREE.Group();
  const brass = awaken(painted(0.34, 0.9, { side: THREE.DoubleSide }), { base: 0.03, gain: 0.2, tone: "#ffb052", top: 25 });
  const parts: THREE.BufferGeometry[] = [];
  const flare = Array.from({ length: 28 }, (_, i) => { const t = i / 27; return V2(5.6 + 7.6 * t ** 2.4, -1.4 + 5.6 * t ** 0.9); });
  parts.push(tint(new THREE.LatheGeometry(flare, 96).rotateX(Math.PI / 2), "#d09a48", (p) => 0.2 + 0.8 * Math.min(1, (Math.hypot(p.x, p.y) - 5.6) / 7)));
  parts.push(tint(new THREE.TorusGeometry(13.2, 0.26, 10, 120).translate(0, 0, 4.2), "#f3d38e"));
  for (let c = 0; c < 3; c++) {
    const r = 14.6 + c * 1.55;
    parts.push(tint(tube(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return V(Math.cos(a) * r, Math.sin(a) * r * 0.93, -1.5 - c * 0.7 + Math.sin(a + c) * 0.5); }), 0.72 - c * 0.06, 130, 12, true), ["#d8a24c", "#c78d3c", "#e8bf72"][c]));
  }
  for (const a of [0.5, 1.2, 1.95, 2.65]) parts.push(tint(box(4.6, 0.42, 0.5).rotateZ(a).translate(Math.cos(a) * 16.1, Math.sin(a) * 15, -1.7), "#f3d38e"));
  // Tres cilindros con su palanca, sobre las vueltas.
  for (let i = 0; i < 3; i++) {
    const a = 0.62 + i * 0.24, x = Math.cos(a) * 16.2, y = Math.sin(a) * 15.1;
    parts.push(tint(disc(1.45, 2.4, x, y, -0.6, 28), "#e0b05a"), tint(disc(1.1, 0.4, x, y, 0.75, 28), "#f6dda4"), tint(disc(0.32, 0.5, x, y, 1.05, 12), "#b57f34"));
    parts.push(tint(tube([V(x, y, 1.1), V(x + 2, y + 1.1, 1.4), V(x + 4.2, y + 0.9, 1.2)], 0.16, 16, 6), "#f3d38e"), tint(disc(0.62, 0.2, x + 4.4, y + 0.9, 1.2, 16).scale(1, 1, 1), "#f6dda4"));
  }
  const horn = mesh(parts, brass, -72); horn.position.y = 6.4;
  root.add(horn);
  // El tubo asoma y se hunde en la tierra a los dos lados del camino, hasta llegar a las vueltas.
  const pipes: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const at = (z: number) => V(s * (23.4 + 1.1 * Math.sin(z * 0.07 + s)), 3.2 + 7.6 * Math.sin(z * 0.115 + s * 0.9), z);
    const points = Array.from({ length: 42 }, (_, i) => at(66 - i * 3.2));
    pipes.push(tint(tube([...points, V(s * 21, 10, -70), V(s * 17.4, 12, -74)], 0.78, 260, 12), s > 0 ? "#d8a24c" : "#c78d3c"));
    for (let i = 3; i < 40; i += 6) {
      const p = at(66 - i * 3.2), d = at(66.1 - i * 3.2).sub(p).normalize();
      pipes.push(tint(new THREE.CylinderGeometry(0.98, 0.98, 1.3, 16).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)).translate(p.x, p.y, p.z), "#f3d38e"));
    }
  }
  root.add(mesh(pipes, brass));
  return { root };
}

// --- Piano: un gran cola preso en el hielo, con la tapa abierta a la aurora -----------------

export function giantPiano(): Instrument {
  const root = new THREE.Group();
  // Planta: teclado en x = -22, cola en x = 22; el lado recto (bisagra) queda atrás.
  const bend = new THREE.CatmullRomCurve3([V(22, -9), V(20.6, -4.6), V(16, -2.6), V(9.5, -0.6), V(3.5, 5.4), V(-3, 13), V(-10, 15.8), V(-22, 16)]).getPoints(60).map((p) => V2(p.x, p.y));
  const plan = [V2(-22, -16), V2(17, -16), V2(20.6, -14), V2(22, -9), ...bend.slice(1)];
  const inset = plan.map((p) => V2(p.x * 0.945, (p.y + 1) * 0.93 - 1));
  const lie = (g: THREE.BufferGeometry) => g.rotateX(Math.PI / 2); // plano XY → planta XZ
  const glow = { gain: 0.45, tone: "#ffd59a", top: 34 };
  const lacquer = awaken(painted(0.14, 0.15), { base: 0.35, gain: 0.5, tone: "#9fe0ff", top: 34 }), gold = awaken(painted(0.36, 0.8), { ...glow, base: 0.22 });
  const rimShape = new THREE.Shape(plan); rimShape.holes.push(new THREE.Path(inset));
  const black = [tint(lie(extrude(rimShape, 8, 8)).translate(0, 2, 0), "#0d1017")];
  const edge = (points: THREE.Vector2[], y: number, r: number) => tint(tube(points.map((p) => V(p.x, y, p.y)), r, 220, 6, true), "#e2b965");
  const brass = [edge(plan, 6.05, 0.14), edge(plan, 1.2, 0.09)];
  // Bastidor de hierro dorado, con sus barras.
  brass.push(tint(lie(extrude(new THREE.Shape(inset), 0.4, 8)).translate(0, 3.9, 0), "#a9792f"));
  for (let i = 0; i < 6; i++) brass.push(tint(box(34 - i * 4.6, 0.5, 0.5, -3 - i * 2.2, 4.5, -13 + i * 4.8), "#e2b965"));
  // Teclado: 29 blancas y sus negras.
  black.push(tint(box(8.6, 2.6, 33.4, -25.6, 1.3, 0), "#0d1017"), tint(box(0.8, 3.6, 32, -22.2, 4.4, 0), "#0d1017"));
  for (const z of [-16.4, 16.4]) black.push(tint(box(8.8, 4.6, 1.4, -25.6, 2.3, z), "#0d1017"));
  const ivory: THREE.BufferGeometry[] = [], w = 31 / 29;
  for (let i = 0; i < 29; i++) {
    const z = -15.5 + (i + 0.5) * w;
    ivory.push(tint(box(6.6, 0.7, w * 0.93, -26.2, 2.9, z), "#eef2f6"));
    if (![2, 6].includes(i % 7) && i < 28) black.push(tint(box(4, 0.8, w * 0.56, -24.8, 3.6, z + w / 2), "#0a0c11"));
  }
  // Tapa: la misma planta, girada sobre la bisagra del fondo; el reverso recoge el reflejo del bastidor.
  const tilt = -0.98, lift = (g: THREE.BufferGeometry) => g.translate(0, 0, 16).rotateX(tilt).translate(0, 6.1, -16);
  black.push(tint(lift(lie(extrude(new THREE.Shape(plan), 0.5, 8))), "#1a2338", (p) => 0.9 + 2.2 * Math.exp(-Math.max(0, p.y - 6) / 7)));
  brass.push(tint(lift(tube(plan.map((p) => V(p.x, -0.2, p.y)), 0.27, 220, 6, true)), "#e2b965"));
  const hold = V(-7, 0, 13).add(V(0, 0, 16)).applyAxisAngle(V(1, 0, 0), tilt).add(V(0, 6, -16));
  black.push(tint(tube([V(-6, 5.6, 13.6), V(-6.5, (5.6 + hold.y) / 2, (13.6 + hold.z) / 2), hold], 0.32, 8, 8), "#0d1017"));
  const piano = new THREE.Group();
  piano.add(mesh(black, lacquer), mesh(brass, gold), mesh(ivory, awaken(painted(0.3), { base: 0.18, gain: 0.3, tone: "#ffffff", top: 12 })));
  piano.position.set(4, 0, -107); piano.rotation.y = 0.52; piano.scale.setScalar(1.12);
  // Aro del rosetón, exento sobre el hielo.
  const hoop = mesh([tint(new THREE.TorusGeometry(5.65, 0.3, 12, 100).translate(0, 6.4, 0), "#0d1017"), tint(new THREE.TorusGeometry(5.65, 0.07, 6, 100).translate(0, 6.4, 0.29), "#e2b965"), tint(box(5.4, 1.4, 1.6, 0, 0.3, 0), "#0d1017"), tint(box(5.5, 0.12, 1.7, 0, 1, 0), "#e2b965")], lacquer, -72.3);
  root.add(piano, hoop);
  // Las cuerdas suben del borde del mueble al borde de la tapa: el piano abierto es también un arpa.
  piano.updateMatrix();
  const strings = new SkyStrings(Array.from({ length: 15 }, (_, i) => {
    const x = -19.5 + i * 2.7, front = bend.reduce((best, p) => (Math.abs(p.x - x) < Math.abs(best.x - x) ? p : best)).y - 1.2;
    const a = V(x, 5.2, front), b = V(x, -0.4, front + 0.4 + 16).applyAxisAngle(V(1, 0, 0), tilt).add(V(0, 6.1, -16));
    return [a, a.clone().lerp(b, 0.5), b].map((p) => p.applyMatrix4(piano.matrix));
  }), "#cfe6f6", 0.15, "x");
  return { root, strings };
}

// --- Fagot: se alza entre los juncos y su tudel baja hasta la caña del rosetón --------------

export function giantBassoon(): Instrument {
  const root = new THREE.Group(), glow = { gain: 0.3, tone: "#ffb86a", top: 48 };
  const wood = awaken(surface(painted(0.28), "paint", { scale: 0.2 }), { ...glow, base: 0.1 });
  const silver = awaken(painted(0.24, 0.92), { ...glow, gain: 0.14, base: 0.03, tone: "#ffe2b8" });
  const w: THREE.BufferGeometry[] = [], m: THREE.BufferGeometry[] = [];
  const ring = (x: number, y: number, r: number, h = 0.7) => m.push(tint(rod(r, r, h, x, y, 0, 28), "#dfe3e6"));
  // Bota (dos taladros juntos), tudelera y tubo largo con pabellón.
  const boot = new THREE.Shape(); boot.absarc(-2.1, 0, 2.5, Math.PI / 2, Math.PI * 1.5, false); boot.absarc(2.1, 0, 2.5, -Math.PI / 2, Math.PI / 2, false);
  w.push(tint(extrude(boot, 15, 18).rotateX(Math.PI / 2).translate(0, 5.5, 0), "#5c2816"));
  m.push(tint(extrude(boot, 0.9, 18).rotateX(Math.PI / 2).scale(1.05, 1, 1.05).translate(0, 13.2, 0), "#dfe3e6"));
  w.push(tint(rod(1.75, 1.45, 16, -2.1, 13, 0, 28), "#6e331d"), tint(rod(1.9, 1.6, 23, 2.1, 13, 0, 28), "#5c2816"), tint(rod(1.7, 2.1, 9, 2.1, 36, 0, 28), "#6e331d"));
  ring(-2.1, 28.4, 1.65, 0.9); ring(2.1, 35.6, 1.95, 0.9); ring(2.1, 24, 1.95, 0.4); ring(-2.1, 20.4, 1.8, 0.4);
  m.push(tint(rod(2.3, 2.35, 1.3, 2.1, 44.4, 0, 28), "#f5ecd8"));
  // Varillas y llaves con zapatilla.
  for (const [x, y0, y1] of [[0.1, 14, 34], [3.6, 15, 33], [-3.5, 2, 12], [0, 1, 12]]) m.push(tint(rod(0.13, 0.13, y1 - y0, x, y0, 1.95, 8), "#cfd5d9"));
  for (const [x, y, size] of [[2.1, 18, 1], [2.1, 22, 0.8], [2.1, 27.5, 1.05], [2.1, 32, 0.9], [-2.1, 16, 0.6], [-2.1, 19, 0.55], [-2.1, 23.6, 0.7], [-2.1, 4, 1.05], [2.1, 7, 1.15], [-2.1, 9.6, 0.75], [2.1, 11, 0.6]]) {
    const z = y < 13 ? 2.65 : 2;
    const r = size * 0.74;
    m.push(tint(disc(r, 0.34, x, y, z, 22), "#eef1f3"), tint(disc(r * 0.45, 0.2, x, y, z + 0.25, 14), "#b9c1c6"), tint(box(1.9, 0.24, 0.24, x + (x > 0 ? 1 : -1) * 0.9, y, z), "#cfd5d9"));
  }
  const body = new THREE.Group(); body.add(mesh(w, wood), mesh(m, silver));
  body.position.set(15.5, -0.6, -83); body.rotation.set(0, -0.25, 0.13);
  body.updateMatrix();
  // Tudel: sale de la tudelera y se curva hasta la base de la caña.
  const from = V(-2.1, 28.8, 0).applyMatrix4(body.matrix);
  const bocal = mesh([tint(tube([from, from.clone().add(V(-0.7, 3.6, 0.2)), V(6.4, 34.5, -81), V(1.6, 31, -78.5), V(0.2, 25, -75), V(0, 19.2, -72.4)], 0.34, 90, 10), "#e6eaec"), tint(new THREE.CylinderGeometry(0.62, 0.62, 1.2, 14).translate(0, 19.4, -72.4), "#8c2f22")], silver);
  root.add(body, bocal);
  return { root };
}

// --- Coro: dos atriles monumentales, y las sillas y atriles del coro en las naves ------------

export function choirStalls(): Instrument {
  const root = new THREE.Group();
  const wood = awaken(surface(painted(0.5), "wood", { scale: 0.3 }), { base: 0.12, gain: 0.25, tone: "#ffd08a", top: 18 });
  const brass = "#c99a48", oak = "#7a4726";
  // Atril: pie, fuste y tablero con partitura abierta.
  const stand = (h: number, detail: boolean) => {
    const p = [tint(rod(0.09 * h, 0.05 * h, 0.05 * h, 0, 0, 0, 8), oak), tint(rod(0.03 * h, 0.022 * h, h * 0.74, 0, 0, 0, 8), brass), tint(new THREE.SphereGeometry(0.045 * h, 10, 8).translate(0, h * 0.42, 0), brass)];
    const lean = (g: THREE.BufferGeometry) => g.rotateX(-0.42).translate(0, h * 0.86, 0);
    p.push(tint(lean(box(h * 0.62, h * 0.42, h * 0.03)), oak), tint(lean(box(h * 0.66, h * 0.03, h * 0.09, 0, -h * 0.21, h * 0.03)), brass));
    for (const s of [-1, 1]) {
      p.push(tint(lean(box(h * 0.27, h * 0.36, h * 0.015).rotateY(s * -0.12).translate(s * h * 0.14, 0, h * 0.035)), "#efe3c8"));
      if (detail) for (let k = 0; k < 4; k++) {
        const y = h * (0.13 - k * 0.085);
        for (let l = 0; l < 5; l++) p.push(tint(lean(box(h * 0.23, h * 0.0022, h * 0.004).rotateY(s * -0.12).translate(s * h * 0.14, y - l * h * 0.009, h * 0.046)), "#3a2618"));
        for (let n = 0; n < 5; n++) p.push(tint(lean(new THREE.SphereGeometry(h * 0.007, 8, 6).scale(1.3, 1, 0.5).translate(s * h * 0.14 + (n - 2) * h * 0.042, y - ((n * 3 + k * 2 + (s > 0 ? 1 : 0)) % 5) * h * 0.009, h * 0.05)), "#1a0f08"));
      }
    }
    return fuse(p);
  };
  const giant = stand(15, true);
  root.add(scatter(giant, wood, [{ x: -16.6, z: -68.4, ry: 0.42 }, { x: 16.6, z: -68.4, ry: -0.42 }], true));
  const chair = fuse([
    tint(box(1, 0.12, 0.95, 0, 0.92, 0), "#8d2f2a"), tint(box(1.04, 0.12, 1, 0, 0.82, 0), oak), tint(box(1, 1.15, 0.1, 0, 1.72, -0.46), oak), tint(box(0.74, 0.8, 0.06, 0, 1.72, -0.39), "#8d2f2a"), tint(box(1.12, 0.12, 0.16, 0, 2.34, -0.46), brass),
    ...[-0.45, 0.45].flatMap((x) => [-0.42, 0.42].map((z) => tint(box(0.1, 0.82, 0.1, x, 0.41, z), oak))),
  ]);
  const seats: Placement[] = [], stands: Placement[] = [];
  for (let g = 0; g < 10; g++) for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) {
    const z = 43.7 - g * 12.6 + i * 2.5;
    if (z < -62) continue;
    seats.push({ x: s * 21.4, z, ry: s * -Math.PI / 2, s: 1.12, shade: 0.9 + ((g * 3 + i * 5 + 9) % 4) * 0.06 });
    if (i) stands.push({ x: s * 19.7, z: z - i * 1.2, ry: s * Math.PI / 2 });
  }
  root.add(scatter(chair, wood, seats, true), scatter(stand(2.3, false), wood, stands, true));
  return { root };
}

// --- Cello: diapasón y voluta sobre la pared, y el puente como arco del cañón ----------------

export function giantCello(): Instrument {
  const root = new THREE.Group(), NUT = 43, BZ = -32;
  const glow = { gain: 0.34, tone: "#ffc27a", top: 54 };
  const varnish = awaken(surface(painted(0.36), "wood", { scale: 0.1 }), { ...glow, base: 0.14 }), ebony = awaken(painted(0.3), { ...glow, base: 0.2 });
  root.add(mesh([tint(new THREE.CylinderGeometry(2.3, 3.5, NUT - 12.4, 20, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 0.42).translate(0, (NUT + 12.4) / 2, 0), "#1c1310"), tint(box(4.8, 0.7, 1.4, 0, NUT + 0.2, 0.4), "#f0dfbd")], ebony, -72.2));
  const neck = [tint(rod(2.6, 2.1, NUT - 18, 0, 18, -0.8, 16), "#8a3c18")];
  neck.push(tint(box(3.4, 7, 2.6, 0, NUT + 3.6, -0.6), "#9a451c"));
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? 1 : -1, y = NUT + 1.6 + i * 1.45;
    neck.push(tint(rod(0.42, 0.3, 5.4, 0, -1.6, 0, 12).rotateZ(s * -Math.PI / 2).translate(0, y, -0.4), "#1c1310"), tint(new THREE.SphereGeometry(0.95, 14, 10).scale(1, 0.85, 0.42).translate(s * 4.5, y, -0.4), "#1c1310"));
  }
  // Voluta girada tres cuartos para que se lea la espiral.
  const curl = Array.from({ length: 60 }, (_, i) => { const t = (i / 59) * Math.PI * 4.2, r = 4.4 * Math.exp(-0.135 * t), a = -Math.PI / 2 - t; return V(Math.cos(a) * r, Math.sin(a) * r, 0.6 * (i / 59)); });
  const scroll = fuse([tint(tube(curl, 0.98, 170, 12).scale(1, 1, 1.7), "#a94c1f"), tint(disc(3.3, 2.2, 0, 0, 0, 36), "#7c3414"), tint(new THREE.SphereGeometry(0.95, 16, 12).scale(1, 1, 1.9).translate(0, 0, 0.7), "#c4622b")]);
  neck.push(scroll.rotateY(-0.55).translate(0.4, NUT + 11, -0.6));
  root.add(mesh(neck, varnish, -72.6));

  // Puente: arce, dos pies fuera del laberinto y el corazón calado.
  const outer = mirrored([[0, 21.2], [6, 20.6], [11.6, 18.4], [13.4, 15.6], [17.6, 13.2], [17.4, 9.8], [20.4, 6.4], [21.6, 2.6], [23.4, -0.6]]).slice(0, 49);
  const inner = new THREE.CatmullRomCurve3([V(19.2, -0.6), V(18.4, 4), V(15, 8.8), V(8, 12.2), V(0, 13)]).getPoints(40).map((p) => V2(p.x, p.y));
  const half = [...outer, ...inner], bridge = new THREE.Shape([...half, ...half.slice(1, -1).map((p) => V2(-p.x, p.y)).reverse()]);
  const heart = new THREE.Path(); heart.moveTo(0, 14.6); heart.bezierCurveTo(-3.6, 16.2, -2.6, 19, 0, 17.6); heart.bezierCurveTo(2.6, 19, 3.6, 16.2, 0, 14.6); bridge.holes.push(heart);
  for (const s of [-1, 1]) { const k = new THREE.Path(); k.absellipse(s * 9.6, 14.6, 2.3, 1.15, 0, Math.PI * 2, true, s * -0.5); bridge.holes.push(k); }
  root.add(mesh([tint(extrude(bridge, 1.7, 24, 0.12), "#d8a25e", (p) => 0.7 + 0.3 * Math.min(1, Math.max(0, p.y) / 9))], awaken(surface(painted(0.5), "wood", { scale: 0.14 }), { ...glow, top: 22, base: 0.1 }), BZ));
  // Las cuerdas: de la cejilla al puente, y del puente hacia el que juega.
  const strings = new SkyStrings([-1.5, -0.5, 0.5, 1.5].map((u) => {
    const a = V(u * 1.1, NUT + 0.5, -71.2), b = V(u * 5.2, 21.45 - u * u * 0.75, BZ), c = V(u * 7.6, 15.5, 66);
    return [a, a.clone().lerp(b, 0.5), a.clone().lerp(b, 0.93), b, b.clone().lerp(c, 0.05), b.clone().lerp(c, 0.5), c];
  }), "#ffd9a0", 0.07, "x");
  return { root, strings };
}
