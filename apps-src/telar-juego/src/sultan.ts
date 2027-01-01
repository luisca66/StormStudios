// El gran sultán: caftán de brocado, turbante con penacho, barba mechón por mechón y brazos articulados.
// No sigue una grabación: cada gesto es una meta y el cuerpo llega con inercia, así pasa de uno a otro sin cortes.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { lienzo } from "./taller";

type V3 = [number, number, number];
const v = (a: V3): THREE.Vector3 => new THREE.Vector3(...a), lim = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const TAU = Math.PI * 2;
let semilla = 11; const azar = (): number => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };

/** Brocado otomano: ojivas con granada y tulipanes. Devuelve el color y, aparte, dónde va el hilo de oro. */
function brocado(fondo: string, oro: string, flor: string, hoja: string): { map: THREE.Texture; metal: THREE.Texture } {
  const pinta = (c: CanvasRenderingContext2D, F: string, O: string, R: string, H: string): void => {
    c.fillStyle = F; c.fillRect(0, 0, 512, 512); c.lineCap = "round";
    const motivo = (x: number, y: number): void => {
      c.save(); c.translate(x, y); c.strokeStyle = O; c.lineWidth = 9; c.beginPath(); c.moveTo(0, -128); c.bezierCurveTo(20, -84, 118, -62, 118, 0); c.bezierCurveTo(118, 62, 20, 84, 0, 128); c.bezierCurveTo(-20, 84, -118, 62, -118, 0); c.bezierCurveTo(-118, -62, -20, -84, 0, -128); c.stroke(); c.strokeStyle = H; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = O; c.beginPath(); c.ellipse(0, 6, 46, 54, 0, 0, TAU); c.fill(); c.fillStyle = R; c.beginPath(); c.ellipse(0, 8, 35, 42, 0, 0, TAU); c.fill(); c.fillStyle = O; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j < 6) { c.beginPath(); c.arc(i * 12 + (j & 1) * 6, 8 + j * 13, 3.6, 0, TAU); c.fill(); }
      for (const s of [-1, 0, 1]) { c.save(); c.translate(0, -44); c.rotate(s * 0.55); c.fillStyle = s ? H : R; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-16, -14, -12, -34, 0, -50); c.bezierCurveTo(12, -34, 16, -14, 0, 0); c.fill(); c.strokeStyle = O; c.lineWidth = 2.6; c.stroke(); c.restore(); }
      for (const s of [-1, 1]) { c.fillStyle = H; c.beginPath(); c.moveTo(s * 20, 62); c.bezierCurveTo(s * 66, 62, s * 84, 24, s * 78, -18); c.bezierCurveTo(s * 66, 16, s * 44, 34, s * 20, 62); c.fill(); c.strokeStyle = O; c.lineWidth = 2.4; c.stroke(); } c.restore();
    };
    for (const [x, y] of [[128, 128], [384, 128], [128, 384], [384, 384], [0, 0], [256, 0], [512, 0], [0, 256], [256, 256], [512, 256], [0, 512], [256, 512], [512, 512]]) motivo(x, y);
  };
  const map = lienzo(512, 512, (c) => pinta(c, fondo, oro, flor, hoja)), metal = lienzo(512, 512, (c) => pinta(c, "#00c000", "#0048ff", "#00b000", "#00a800"), false); for (const t of [map, metal]) t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map, metal };
}
/** Tubo que se adelgaza: mechones, dedos, plumas. */
function mecha(ps: V3[], r: (t: number) => number, n = 10, lados = 7): THREE.BufferGeometry {
  const k = new THREE.CatmullRomCurve3(ps.map(v)), g = new THREE.TubeGeometry(k, n, 1, lados), p = g.attributes.position, q = new THREE.Vector3(), c = new THREE.Vector3(); for (let i = 0; i <= n; i++) { k.getPointAt(i / n, c); const e = Math.max(0.0004, r(i / n)); for (let j = 0; j <= lados; j++) { const m = i * (lados + 1) + j; q.fromBufferAttribute(p, m).sub(c).multiplyScalar(e).add(c); p.setXYZ(m, q.x, q.y, q.z); } } return g;
}
const bola = (r: V3, en: V3 = [0, 0, 0], n = 24): THREE.BufferGeometry => { const g = new THREE.SphereGeometry(1, n, Math.round(n * 0.75)); g.scale(...r); g.translate(...en); return g; };
/** Torno con pliegues: el radio se ondula alrededor. */
function torno(perfil: [number, number][], f0: number, largo: number, pliegue: (a: number, h: number) => number, n = 96, aplana = 0.86): THREE.BufferGeometry {
  const k = new THREE.CatmullRomCurve3(perfil.map(([r, h]) => new THREE.Vector3(r, h, 0)), false, "catmullrom", 0.35).getPoints(48).map((p) => new THREE.Vector2(Math.max(0.001, p.x), p.y)), g = new THREE.LatheGeometry(k, n, f0, largo), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), e = 1 + pliegue(a, y); p.setXYZ(i, x * e, y, z * e * aplana); } g.computeVertexNormals();
  // En un torno cerrado, la costura de atrás comparte normal para que no se note.
  if (largo > TAU - 0.01) { const m = g.attributes.normal, w = k.length; for (let j = 0; j < w; j++) { const a = j, b = n * w + j, x = m.getX(a) + m.getX(b), y = m.getY(a) + m.getY(b), z = m.getZ(a) + m.getZ(b), l = Math.hypot(x, y, z) || 1; m.setXYZ(a, x / l, y / l, z / l); m.setXYZ(b, x / l, y / l, z / l); } } return g;
}

/** Resorte sin rebote (o con un poco): lleva un vector a su meta con inercia. */
class Resorte {
  readonly x = new THREE.Vector3(); private d = new THREE.Vector3(); constructor(p: V3, private w: number, private z = 1) { this.x.set(...p); }
  a(meta: THREE.Vector3, dt: number): THREE.Vector3 { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { const { x, d, w } = this; d.x += (w * w * (meta.x - x.x) - 2 * this.z * w * d.x) * h; d.y += (w * w * (meta.y - x.y) - 2 * this.z * w * d.y) * h; d.z += (w * w * (meta.z - x.z) - 2 * this.z * w * d.z) * h; x.addScaledVector(d, h); } return this.x; }
}
/** La forma del traje vista desde su eje: qué tan afuera llega en cada rumbo y altura, con faja, broche y armiño. Sirve para que la tela se recargue en él. */
class Molde {
  private static readonly N = 180; private static readonly PASO = 0.01; private r: Float32Array; private filas: number; private ida = new THREE.Matrix4(); private vuelta = new THREE.Matrix4();
  constructor(readonly g: THREE.Object3D, fuera: THREE.Object3D | null, private y0: number, y1: number) {
    const N = Molde.N, F = (this.filas = Math.ceil((y1 - y0) / Molde.PASO) + 1), q = new Float32Array(N * F), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Matrix4();
    const marca = (x: number, y: number, z: number): void => { const j = Math.round((y - y0) / Molde.PASO); if (j < 0 || j >= F) return; const i = ((Math.round((Math.atan2(x, z) / TAU) * N) % N) + N) % N, k = j * N + i; q[k] = Math.max(q[k], Math.hypot(x, z)); };
    const entra = (o: THREE.Object3D, M: THREE.Matrix4): void => { if (o === fuera) return; if (o instanceof THREE.Mesh) { const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count, e = (i: number, u: THREE.Vector3): THREE.Vector3 => u.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(M); for (let i = 0; i < n; i += 3) { e(i, a); e(i + 1, b); e(i + 2, c); const k = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.007)); for (let u = 0; u <= k; u++) for (let w = 0; w <= k - u; w++) { const f = u / k, h = w / k, l = 1 - f - h; marca(a.x * l + b.x * f + c.x * h, a.y * l + b.y * f + c.y * h, a.z * l + b.z * f + c.z * h); } } } for (const h of o.children) { h.updateMatrix(); entra(h, M.clone().multiply(h.matrix)); } };
    entra(g, m); // Cada casilla toma lo más salido de sus vecinas y luego se alisa, para que la tela no copie escalones.
    const pasa = (d: Float32Array, junta: (l: number[]) => number): Float32Array => { const o = new Float32Array(d.length); for (let j = 0; j < F; j++) for (let i = 0; i < N; i++) { const l: number[] = []; for (let y = Math.max(0, j - 1); y <= Math.min(F - 1, j + 1); y++) for (let x = -1; x <= 1; x++) l.push(d[y * N + ((i + x + N) % N)]); o[j * N + i] = junta(l); } return o; };
    this.r = pasa(pasa(q, (l) => Math.max(...l)), (l) => { const v1 = l.filter((x) => x > 0); return v1.length ? v1.reduce((t, x) => t + x, 0) / v1.length : 0; });
  }
  /** Prepara el cuadro: `m` lleva de la tela al espacio del sultán. */
  desde(m: THREE.Matrix4): void { this.g.updateMatrix(); this.ida.copy(this.g.matrix).invert().multiply(m); this.vuelta.copy(this.ida).invert(); }
  /** Si el punto quedó dentro del traje, lo saca hasta la superficie. */
  saca(p: THREE.Vector3, margen: number): void {
    p.applyMatrix4(this.ida); const N = Molde.N, y = (p.y - this.y0) / Molde.PASO, j = Math.floor(y); if (j >= 0 && j < this.filas - 1) { const a = ((Math.atan2(p.x, p.z) / TAU) * N + N) % N, i = Math.floor(a), i1 = (i + 1) % N, i0 = i % N, u = a - i, w = y - j, r = this.r, h = (r[j * N + i0] * (1 - u) + r[j * N + i1] * u) * (1 - w) + (r[(j + 1) * N + i0] * (1 - u) + r[(j + 1) * N + i1] * u) * w, d = Math.hypot(p.x, p.z); if (h > 0 && d < h + margen && d > 1e-4) { const k = (h + margen) / d; p.x *= k; p.z *= k; } }
    p.applyMatrix4(this.vuelta);
  }
}
/** La manga abierta del manto: se apoya en el antebrazo y cuelga por debajo. Como el brazo es el que la sostiene, no puede atravesarla. */
class Manga {
  readonly g = new THREE.Group(); private telas: { q: THREE.BufferGeometry; p: Float32Array; cose: boolean; margen: number }[] = [];
  /** `cose`: la tela recalcula su luz al deformarse; la piel del borde conserva la suya. */
  pon(q: THREE.BufferGeometry, m: THREE.Material, cose: boolean, margen: number): void { const o = new THREE.Mesh(q, m); o.castShadow = o.receiveShadow = true; this.g.add(o); this.telas.push({ q, p: new Float32Array(q.attributes.position.array), cose, margen }); }
  /** `c`: hacia dónde cae la tela, visto desde el brazo (+y va del codo a la muñeca). */
  cae(c: THREE.Vector3, traje: Molde[]): void {
    this.g.updateMatrix(); for (const t of traje) t.desde(this.g.matrix); const e = new THREE.Vector3(), e0 = new THREE.Vector3(), cede = (m: number): void => { for (const t of traje) t.saca(e, m); };
    const l = Math.hypot(c.x, c.z), m = Math.min(1, l), gx = l > 1e-5 ? c.x / l : 0, gz = l > 1e-5 ? c.z / l : 0, sube = lim(-c.y, 0, 1);
    const cuelga = (x: number, y: number, z: number): THREE.Vector3 => { const t = lim(y / 0.2, 0, 1.15), w = (x * gx + z * gz) / (Math.hypot(x, z) || 1), b = Math.max(0, w), f = m * (0.06 * t + 0.1 * t * t * b * b); return e.set(x + gx * f, y * (1 - 0.2 * sube) + m * t * t * (w > 0 ? 0.03 : 0.05) * w, z + gz * f); };
    for (const { q, p, cose, margen } of this.telas) { const a = q.attributes.position as THREE.BufferAttribute, o = a.array as Float32Array;
      for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2];
        if (cose) { cuelga(x, y, z); cede(margen); e.toArray(o, i); continue; }
        // El borde de piel se recorre entero, sin aplastarse: lo que se mueve es su centro.
        const g = Math.atan2(x, z), r = 0.15 * (1 + Math.cos(g * 5) * 0.05); cuelga(Math.sin(g) * r, 0.2, Math.cos(g) * r); e0.copy(e); cede(margen); e0.subVectors(e, e0); cuelga(x, y, z).add(e0).toArray(o, i); }
      a.needsUpdate = true; if (!cose) continue; q.computeVertexNormals(); const n = q.attributes.normal as THREE.BufferAttribute, k = 49, u = n.count - k; for (let j = 0; j < k; j++) { const nx = n.getX(j) + n.getX(u + j), ny = n.getY(j) + n.getY(u + j), nz = n.getZ(j) + n.getZ(u + j), h = Math.hypot(nx, ny, nz) || 1; n.setXYZ(j, nx / h, ny / h, nz / h); n.setXYZ(u + j, nx / h, ny / h, nz / h); } }
  }
}
/** Una mano: dónde va la muñeca, hacia dónde apuntan los dedos, hacia dónde mira la palma y qué tan cerrada está. */
interface Meta { p: V3; f: V3; n: V3; c: number }
export type Gesto = "reposo" | "palmas" | "alza" | "sigue" | "muestra" | "barba" | "beso" | "orgullo" | "reverencia" | "bienvenida";
interface Pose { d: Meta; i: Meta; cab: V3; tor: V3; ceja: number; sonrie: number }

const HOMBRO = 0.235, ALTO_H = 1.405, BRAZO = 0.3, ANTE = 0.285, CINTURA = 1.0, Y = new THREE.Vector3(0, 1, 0);

export class Sultan {
  readonly g = new THREE.Group(); private torso = new THREE.Group(); private cuello = new THREE.Group(); private falda = new THREE.Group(); private parpados: THREE.Mesh[] = []; private ojos: THREE.Group[] = []; private cejas = new THREE.Group(); private bigote = new THREE.Group(); private barba = new THREE.Group(); private penacho = new THREE.Group();
  private lados: Record<"d" | "i", { brazo: THREE.Group; ante: THREE.Group; manga: THREE.Group; caida: Manga; boca: THREE.Vector3 | null; mano: THREE.Group; dedos: THREE.Group[]; p: Resorte; f: Resorte; n: Resorte; c: Resorte; cuelga: Resorte; /** Cuánto se aparta la muñeca para que la mano descanse sobre el traje y no dentro. */ aparta: Resorte; s: number }>;
  private rc = new Resorte([0, 0, 0], 5.5, 0.9); private rt = new Resorte([0, 0, 0], 4.2, 0.95); private re = new Resorte([0, 0, 0], 9); private rp = new Resorte([0, 0, 0], 11, 0.28); private rf = new Resorte([0, 0, 0], 5, 0.35); private traje: Molde[] = []; private guino = 2; private antesC = 0;
  gesto: Gesto = "reposo"; /** Punto del mundo que señala o mira. */ readonly punto = new THREE.Vector3(0, 4, 0); /** Segundos dentro del gesto. */ t = 0; /** Cuánto mira a quien lo visita (0 a 1). */ teMira = 0; readonly camara = new THREE.Vector3(0, 2, 9);
  /** Se llama en el momento exacto en que se juntan las palmas. */
  alAplaudir: (() => void) | null = null;

  constructor() {
    const rojo = brocado("#6d0f20", "#d9a440", "#8f1c2c", "#e9d6ae"), azul = brocado("#12575b", "#d8a94c", "#9c2434", "#e6d9b6");
    const tela = (b: ReturnType<typeof brocado>, rx: number, ry: number, brillo: string): THREE.MeshPhysicalMaterial => { const f = (t: THREE.Texture): THREE.Texture => { const q = t.clone(); q.repeat.set(rx, ry); q.needsUpdate = true; return q; }, m = f(b.metal); return new THREE.MeshPhysicalMaterial({ map: f(b.map), metalnessMap: m, roughnessMap: m, metalness: 0.85, roughness: 0.95, sheen: 0.45, sheenRoughness: 0.35, sheenColor: new THREE.Color(brillo), side: THREE.DoubleSide, envMapIntensity: 1.3 }); };
    const manto = tela(rojo, 7, 3.6, "#a8434f"), mantoT = tela(rojo, 7, 1.5, "#a8434f"), caftan = tela(azul, 7, 3.4, "#4f9a94"), mangaR = tela(rojo, 2, 1.1, "#a8434f"), mangaA = tela(azul, 2, 1, "#4f9a94");
    const oro = new THREE.MeshStandardMaterial({ color: "#e0a63e", metalness: 1, roughness: 0.24, envMapIntensity: 1.6 }), rubi = new THREE.MeshPhysicalMaterial({ color: "#c4082a", roughness: 0.05, clearcoat: 1, emissive: "#5a0010", emissiveIntensity: 0.7, envMapIntensity: 2.4 }), esmeralda = new THREE.MeshPhysicalMaterial({ color: "#078a55", roughness: 0.05, clearcoat: 1, emissive: "#013d22", emissiveIntensity: 0.7, envMapIntensity: 2.4 });
    const piel = new THREE.MeshPhysicalMaterial({ color: "#bd7f57", roughness: 0.56, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ff9a78"), envMapIntensity: 0.7 }), pelo = new THREE.MeshPhysicalMaterial({ color: "#2a1c17", roughness: 0.5, sheen: 0.7, sheenRoughness: 0.35, sheenColor: new THREE.Color("#8d7464"), envMapIntensity: 0.9 });
    // Armiño: blanco con motas negras.
    const motas = lienzo(256, 256, (c) => { c.fillStyle = "#efe6d6"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { c.strokeStyle = `rgba(${azar() < 0.5 ? "255,252,244" : "176,158,138"},.35)`; const x = azar() * 256, y = azar() * 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (azar() - 0.5) * 5, y + 8); c.stroke(); } for (const [x, y] of [[64, 50], [192, 50], [0, 178], [128, 178], [256, 178]]) { c.fillStyle = "#1b1310"; c.beginPath(); c.moveTo(x - 8, y - 14); c.quadraticCurveTo(x - 9, y + 12, x, y + 32); c.quadraticCurveTo(x + 9, y + 12, x + 8, y - 14); c.fill(); } }); motas.wrapS = motas.wrapT = THREE.RepeatWrapping;
    const armino = (rx: number, ry: number): THREE.MeshPhysicalMaterial => { const t = motas.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: t, roughness: 1, sheen: 1, sheenRoughness: 0.7, sheenColor: new THREE.Color("#fff4e2"), envMapIntensity: 0.8 }); };
    const pon = (en: THREE.Object3D, geo: THREE.BufferGeometry | THREE.BufferGeometry[], m: THREE.Material): THREE.Mesh => { const l = Array.isArray(geo) ? geo : [geo], q = new THREE.Mesh(l.length > 1 ? mergeGeometries(l.map((x) => (x.index ? x.toNonIndexed() : x)))! : l[0], m); q.castShadow = q.receiveShadow = true; en.add(q); return q; };
    const piel2 = (g: THREE.BufferGeometry): THREE.BufferGeometry => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const h = Math.sin(Math.round(p.getX(i) * 4000) * 12.99 + Math.round(p.getY(i) * 4000) * 78.23 + Math.round(p.getZ(i) * 4000) * 37.7) * 43758.5, e = (h - Math.floor(h) - 0.5) * 0.008; p.setXYZ(i, p.getX(i) + n.getX(i) * e, p.getY(i) + n.getY(i) * e, p.getZ(i) + n.getZ(i) * e); } return g; };

    // ---- De la cintura para abajo: caftán cerrado, manto abierto y babuchas.
    const ab = 0.42, pl = (k: number, a: number) => (g: number, h: number): number => Math.cos(g * k + Math.sin(h * 3) * 0.7) * a * lim((CINTURA - h) * 1.25, 0, 1) + Math.cos(g * (k * 2 + 1)) * a * 0.25 * lim((CINTURA - h) * 1.25, 0, 1);
    pon(this.falda, torno([[0.33, 0.05], [0.325, 0.25], [0.29, 0.55], [0.25, 0.85], [0.235, 1.03]], 0, TAU, pl(11, 0.045)), caftan);
    const mp: [number, number][] = [[0.47, 0.015], [0.445, 0.14], [0.385, 0.42], [0.325, 0.72], [0.285, 0.95], [0.28, 1.05]]; pon(this.falda, torno(mp, ab, TAU - ab * 2, pl(9, 0.05)), manto);
    const bordeDe = (perfil: [number, number][], s: number, f: (a: number, h: number) => number): V3[] => new THREE.CatmullRomCurve3(perfil.map(([r, h]) => new THREE.Vector3(r, h, 0)), false, "catmullrom", 0.35).getPoints(12).map((q) => { const e = 1 + f(s * ab, q.y); return [Math.sin(s * ab) * q.x * e, q.y, Math.cos(s * ab) * q.x * e * 0.86 + 0.012] as V3; });
    for (const s of [-1, 1]) pon(this.falda, piel2(mecha(bordeDe(mp, s, pl(9, 0.05)), () => 0.042, 60, 14)), armino(9, 2));
    const ruedo: V3[] = []; for (let i = 0; i <= 60; i++) { const a = ab + (i / 60) * (TAU - ab * 2), e = 1 + pl(9, 0.05)(a > Math.PI ? a - TAU : a, 0.03); ruedo.push([Math.sin(a) * 0.47 * e, 0.045, Math.cos(a) * 0.47 * e * 0.86]); } pon(this.falda, piel2(mecha(ruedo, () => 0.042, 160, 12)), armino(26, 2));
    for (const s of [-1, 1]) { pon(this.falda, [bola([0.058, 0.045, 0.13], [s * 0.1, 0.045, 0.27]), mecha([[s * 0.1, 0.05, 0.36], [s * 0.1, 0.06, 0.42], [s * 0.1, 0.105, 0.445], [s * 0.1, 0.125, 0.415]], (t) => 0.036 * (1 - t) + 0.008)], new THREE.MeshStandardMaterial({ color: "#b8862f", metalness: 0.7, roughness: 0.4 })); pon(this.falda, bola([0.014, 0.014, 0.014], [s * 0.1, 0.13, 0.41], 12), rubi); }
    this.g.add(this.falda);

    // ---- Torso: se dobla desde la cintura.
    this.torso.position.y = CINTURA; const T = this.torso, sub = (q: [number, number][]): [number, number][] => q.map(([r, h]) => [r, h - CINTURA]), nada = (): number => 0;
    pon(T, torno(sub([[0.235, 0.96], [0.235, 1.1], [0.24, 1.26], [0.215, 1.38], [0.13, 1.47], [0.085, 1.51]]), 0, TAU, nada, 64, 0.78), caftan);
    const tp: [number, number][] = sub([[0.285, 0.97], [0.272, 1.1], [0.285, 1.26], [0.285, 1.37], [0.225, 1.45], [0.13, 1.505]]); pon(T, torno(tp, ab, TAU - ab * 2, nada, 72, 0.8), mantoT);
    for (const s of [-1, 1]) { const b = new THREE.CatmullRomCurve3(tp.map(([r, h]) => new THREE.Vector3(r, h, 0)), false, "catmullrom", 0.35).getPoints(10).map((q) => [Math.sin(s * ab) * q.x, q.y, Math.cos(s * ab) * q.x * 0.8 + 0.014] as V3); pon(T, piel2(mecha(b, (t) => 0.042 + 0.018 * Math.sin(t * Math.PI), 40, 14)), armino(6, 2)); }
    const cue: V3[] = []; for (let i = 0; i <= 28; i++) { const a = ab + (i / 28) * (TAU - ab * 2); cue.push([Math.sin(a) * 0.145, 0.495 + 0.02 * Math.cos(a - Math.PI), Math.cos(a) * 0.125]); } pon(T, piel2(mecha(cue, () => 0.052, 60, 14)), armino(8, 2));
    pon(T, torno(sub([[0.07, 1.47], [0.072, 1.55], [0.068, 1.62]]), 0, TAU, nada, 32, 1), piel);
    // Faja de seda con broche, botonadura y collar.
    const faja = new THREE.MeshPhysicalMaterial({ color: "#d9a13c", roughness: 0.42, metalness: 0.35, sheen: 1, sheenColor: new THREE.Color("#ffe2a0"), sheenRoughness: 0.3 }); for (let i = 0; i < 5; i++) { const g = new THREE.TorusGeometry(0.262 + Math.sin(i * 2.1) * 0.006, 0.019, 10, 80); g.rotateX(Math.PI / 2 + (i % 2 ? 0.05 : -0.04)); g.scale(1, 1, 0.82); g.translate(0, -0.035 + i * 0.027, 0); pon(T, g, faja); }
    const br = new THREE.Group(); br.position.set(0, 0.02, 0.235); pon(br, new THREE.CylinderGeometry(0.062, 0.07, 0.022, 8).rotateX(Math.PI / 2), oro); pon(br, bola([0.036, 0.036, 0.022], [0, 0, 0.014]), esmeralda); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; pon(br, bola([0.009, 0.009, 0.009], [Math.cos(a) * 0.052, Math.sin(a) * 0.052, 0.014], 10), i % 2 ? rubi : oro); } T.add(br);
    for (let i = 0; i < 6; i++) pon(T, bola([0.0135, 0.0135, 0.0105], [0, 0.125 + i * 0.056, 0.187 + (i < 4 ? 0.004 : -0.018 * (i - 3))], 14), oro);
    for (let i = 0; i < 25; i++) { const a = (i / 24 - 0.5) * 2.1, y = 0.33 + 0.145 * Math.abs(Math.sin(a / 1.05 * 0.9)) ** 1.6, r = i === 12 ? 0.019 : 0.0105; pon(T, bola([r, r, r], [Math.sin(a) * 0.15, y, 0.206 - Math.abs(a) * 0.05], 12), i === 12 ? rubi : i % 3 ? oro : esmeralda); }
    this.g.add(T);

    // ---- Cabeza.
    const C = this.cuello; C.position.y = 1.575 - CINTURA; T.add(C);
    const craneo = bola([1, 1, 1], [0, 0, 0], 56), cp = craneo.attributes.position; for (let i = 0; i < cp.count; i++) { let x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i); const q = lim(-y, 0, 1), f = lim(z, 0, 1); x *= 0.112 * (1 - q * 0.2) + (y > -0.35 && y < 0.1 ? 0.004 * f : 0); z *= 0.128 * (1 - q * 0.06); y *= 0.15; const cu = Math.exp(-(((Math.abs(x) - 0.043) / 0.024) ** 2) - ((y - 0.016) / 0.02) ** 2) * f; z -= cu * 0.013; const po = Math.exp(-(((Math.abs(x) - 0.055) / 0.028) ** 2) - ((y + 0.026) / 0.024) ** 2) * f; z += po * 0.008; cp.setXYZ(i, x, y + 0.13, z + 0.01); } craneo.computeVertexNormals(); pon(C, craneo, piel);
    pon(C, [mecha([[0, 0.158, 0.126], [0, 0.135, 0.142], [0, 0.112, 0.16], [0, 0.098, 0.158]], (t) => 0.0105 + 0.0085 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62), 14, 14), bola([0.0115, 0.0095, 0.013], [0.0135, 0.1, 0.146], 14), bola([0.0115, 0.0095, 0.013], [-0.0135, 0.1, 0.146], 14)], piel);
    const ojo = new THREE.MeshPhysicalMaterial({ color: "#f1e8da", roughness: 0.16, clearcoat: 1 }), iris = new THREE.MeshPhysicalMaterial({ color: "#3a1c0d", roughness: 0.08, clearcoat: 1 }), luz = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.3) });
    for (const s of [-1, 1]) {
      const o = new THREE.Group(); o.position.set(s * 0.0435, 0.147, 0.1075); C.add(o); const gira = new THREE.Group(); o.add(gira); this.ojos.push(gira); pon(gira, bola([0.0185, 0.0185, 0.0185]), ojo); pon(gira, bola([0.0112, 0.0112, 0.005], [0, 0, 0.0152], 20), iris); const br1 = pon(gira, bola([0.0022, 0.0022, 0.0018], [0.0042, 0.005, 0.0196], 8), luz); br1.castShadow = false;
      const pa = pon(o, new THREE.SphereGeometry(0.0206, 24, 12, 0, TAU, 0, Math.PI / 2), piel); this.parpados.push(pa); const ba = pon(o, new THREE.SphereGeometry(0.0204, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2), piel); ba.rotation.x = 0.5;
      pon(pa, mecha([[-0.019, 0, 0.0085], [-0.009, 0, 0.0192], [0.009, 0, 0.0192], [0.019, 0, 0.0085]], () => 0.0016, 10, 6), pelo);
      // Arrugas de quien se ríe mucho.
      pon(C, [0, 1].map((k) => mecha([[s * 0.068, 0.143 - k * 0.009, 0.101], [s * 0.078, 0.141 - k * 0.013, 0.09], [s * 0.086, 0.136 - k * 0.016, 0.076]], (t) => 0.0021 * (1 - t), 6, 5)), new THREE.MeshStandardMaterial({ color: "#8f5536", roughness: 0.8 }));
      const ce: THREE.BufferGeometry[] = []; for (let i = 0; i < 9; i++) { const t = i / 8, x = 0.018 + t * 0.052, y = 0.178 + Math.sin(t * 2.5) * 0.0085; ce.push(mecha([[s * x, y - 0.003, 0.131 - t * 0.022], [s * (x + 0.01), y + 0.0035, 0.1325 - t * 0.027], [s * (x + 0.022), y + 0.002 - t * 0.004, 0.126 - t * 0.032]], (u) => 0.0052 * (1 - u * 0.85), 6, 6)); } pon(this.cejas, ce, pelo);
    }
    C.add(this.cejas); pon(C, mecha([[-0.021, 0.0665, 0.132], [-0.01, 0.0625, 0.1395], [0, 0.0615, 0.141], [0.01, 0.0625, 0.1395], [0.021, 0.0665, 0.132]], (t) => 0.0065 * Math.sin(Math.PI * (0.12 + t * 0.76)), 14, 10), new THREE.MeshPhysicalMaterial({ color: "#a04c3d", roughness: 0.4 }));
    // Barba: capas de mechones que nacen en la mandíbula y se juntan en punta. Un puñado ya son canas.
    const cana = pelo.clone(); cana.color.set("#8b7b70"); const ba: THREE.BufferGeometry[][] = [[], []];
    for (let c = 0; c < 5; c++) { const n = 25 - c * 2; for (let i = 0; i < n; i++) { const a = ((i + 0.5 + (azar() - 0.5) * 0.6) / n - 0.5) * 2, g = a * (1.5 - c * 0.13), y0 = 0.032 + Math.abs(a) ** 1.8 * (0.105 - c * 0.012) - c * 0.006, r = 0.105 - Math.abs(a) * 0.004 + c * 0.003, x = Math.sin(g) * r, z = Math.cos(g) * r * 1.12 + 0.016, l = (0.17 - c * 0.012) * (1 - Math.abs(a) * 0.62) + azar() * 0.02, j = (azar() - 0.5) * 0.014; if (Math.abs(a) < 0.2 && c === 4) continue; ba[azar() < 0.1 || Math.abs(a) < 0.1 && azar() < 0.5 ? 1 : 0].push(mecha([[x * 0.95, y0, z * 0.95], [x * 1.05 + j * 0.3, y0 - l * 0.34, z * 1.07 + 0.008], [x * 0.8 + j, y0 - l * 0.72, z * 1.03 + 0.012], [x * 0.42 + j * 1.5, y0 - l, z * 0.93 + 0.014]], (t) => 0.0128 * Math.sin(Math.PI * (0.03 + t * 0.94)) + 0.0005, 9, 6)); } }
    pon(this.barba, ba[0], pelo); pon(this.barba, ba[1], cana); C.add(this.barba);
    for (const s of [-1, 1]) { const q: THREE.BufferGeometry[] = []; for (let i = 0; i < 9; i++) { const e = (i - 4) * 0.0032; q.push(mecha([[s * 0.003, 0.0865 + e * 0.45, 0.151], [s * 0.026, 0.0805 + e, 0.1525 - Math.abs(e) * 0.5], [s * 0.056, 0.0735 + e * 1.1, 0.134], [s * 0.083, 0.0855 + e * 0.8, 0.113], [s * 0.096, 0.108 + e * 0.5, 0.106], [s * 0.0865, 0.119 + e * 0.3, 0.109]], (t) => 0.0068 * Math.sin(Math.PI * (0.09 + t * 0.88)) + 0.0005, 16, 6)); } const m = new THREE.Group(); pon(m, q, pelo); this.bigote.add(m); } C.add(this.bigote);
    // Turbante: vueltas de muselina que se cruzan al frente, sobre un bonete de terciopelo.
    const tur = new THREE.SphereGeometry(1, 128, 96), tq = tur.attributes.position, col = new Float32Array(tq.count * 3); for (let i = 0; i < tq.count; i++) { const x = tq.getX(i), y = tq.getY(i), z = tq.getZ(i), a = Math.atan2(x, z), lat = Math.asin(lim(y, -1, 1)), dir = Math.sin(a) > 0 ? 1 : -1, cr = (lat + 0.4 * Math.cos(a) * 0.55 * dir * Math.min(1, Math.abs(Math.sin(a)) * 3) + 0.1 * Math.sin(a * 2)) * 5.1, w = Math.abs(Math.sin(cr)), fo = Math.pow(w, 0.55), fin = Math.abs(Math.sin(cr * 5 + a * 1.5)), e = 0.945 + fo * 0.07 + fin * 0.007, so = lim(w * 2.6, 0, 1); tq.setXYZ(i, x * 0.213 * e, y * (y > 0 ? 0.185 : 0.125) * e, z * 0.215 * e); const k = 0.55 + 0.45 * so; col[i * 3] = k; col[i * 3 + 1] = k * (0.94 + 0.06 * so); col[i * 3 + 2] = k * (0.86 + 0.14 * so); }
    tur.setAttribute("color", new THREE.BufferAttribute(col, 3)); tur.computeVertexNormals(); tur.rotateX(-0.1); tur.translate(0, 0.302, -0.012); pon(C, tur, new THREE.MeshPhysicalMaterial({ color: "#f0e5cf", vertexColors: true, roughness: 0.82, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color("#fff2d8"), envMapIntensity: 0.9 }));
    const bon = torno([[0.14, 0], [0.135, 0.05], [0.105, 0.1], [0.05, 0.135], [0.001, 0.145]], 0, TAU, (a) => Math.abs(Math.cos(a * 6)) * 0.07, 96, 1); bon.rotateX(-0.1); bon.translate(0, 0.43, -0.03); pon(C, bon, new THREE.MeshPhysicalMaterial({ color: "#7c1024", roughness: 0.7, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color("#ff6a78") })); pon(C, bola([0.017, 0.022, 0.017], [0, 0.585, -0.045], 16), oro);
    // Broche y penacho de garza.
    const J = this.penacho; J.position.set(0, 0.315, 0.2); C.add(J); pon(J, new THREE.CylinderGeometry(0.036, 0.042, 0.014, 12).rotateX(Math.PI / 2 - 0.12), oro); pon(J, bola([0.0215, 0.028, 0.016], [0, 0, 0.011], 20), rubi); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; pon(J, bola([0.0056, 0.0056, 0.0056], [Math.cos(a) * 0.032, Math.sin(a) * 0.032, 0.01], 8), i % 2 ? oro : ojo); } pon(J, bola([0.009, 0.014, 0.009], [0, -0.05, 0.008], 12), ojo); pon(J, mecha([[0, 0.02, 0.004], [0, 0.06, 0.006], [0, 0.085, 0]], (t) => 0.012 - t * 0.004, 6, 10), oro); pon(J, bola([0.012, 0.016, 0.01], [0, 0.09, 0.004], 14), esmeralda);
    const plu: THREE.BufferGeometry[] = []; for (let i = 0; i < 34; i++) { const a = (azar() - 0.5) * 1.15, l = 0.2 + azar() * 0.13, b = (azar() - 0.5) * 0.05; plu.push(mecha([[0, 0.09, 0], [Math.sin(a) * l * 0.35, 0.09 + l * 0.5, -0.012 + b * 0.4], [Math.sin(a) * l * 0.8, 0.09 + l * 0.86, -0.04 + b], [Math.sin(a) * l * 1.2, 0.09 + l * 0.93, -0.085 + b]], (t) => 0.0034 * (1 - t) + 0.0011 * Math.sin(t * Math.PI), 12, 5)); } pon(J, plu, new THREE.MeshPhysicalMaterial({ color: "#f6efe0", roughness: 0.6, sheen: 1, sheenColor: new THREE.Color("#ffffff"), emissive: "#3a3026", emissiveIntensity: 0.5 }));
    for (const s of [-1, 1]) pon(C, [mecha([[s * 0.108, 0.155, 0], [s * 0.121, 0.17, -0.008], [s * 0.12, 0.14, -0.012], [s * 0.11, 0.115, -0.002]], (t) => 0.013 * Math.sin(Math.PI * (0.25 + t * 0.6)), 10, 10)], piel);

    // ---- Brazos.
    const lado = (s: number): (typeof this.lados)["d"] => {
      const brazo = new THREE.Group(), ante = new THREE.Group(), caida = new Manga(), manga = caida.g, mano = new THREE.Group(), tubo = (q: [number, number][], pl2: number): THREE.BufferGeometry => torno(q, 0, TAU, (a) => Math.cos(a * 5) * pl2, 40, 1);
      pon(brazo, tubo([[0.001, -0.115], [0.07, -0.1], [0.108, -0.04], [0.112, 0.03], [0.1, 0.13], [0.09, 0.24], [0.085, 0.31]], 0.02), mangaR); pon(brazo, bola([0.088, 0.088, 0.088], [0, BRAZO, 0]), mangaR);
      pon(ante, tubo([[0.06, -0.03], [0.061, 0.06], [0.052, 0.17], [0.043, 0.255]], 0.012), mangaA); pon(ante, bola([0.066, 0.066, 0.066]), mangaA); pon(ante, tubo([[0.044, 0.232], [0.049, 0.236], [0.048, 0.268], [0.043, 0.272]], 0), oro); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; pon(ante, bola([0.0065, 0.0065, 0.0065], [Math.sin(a) * 0.049, 0.252, Math.cos(a) * 0.049], 8), i % 2 ? rubi : esmeralda); }
      // La manga del manto cae abierta desde el codo y se mece un poco después que el brazo.
      caida.pon(tubo([[0.088, -0.05], [0.1, 0.03], [0.128, 0.13], [0.15, 0.2]], 0.05), mangaR, true, 0.006); const fo = new THREE.MeshStandardMaterial({ color: "#c9952f", roughness: 0.5, metalness: 0.4, side: THREE.BackSide }); caida.pon(tubo([[0.084, -0.05], [0.096, 0.03], [0.124, 0.13], [0.147, 0.2]], 0.05), fo, true, 0.01); const av: V3[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, r = 0.15 * (1 + Math.cos(a * 5) * 0.05); av.push([Math.sin(a) * r, 0.2, Math.cos(a) * r]); } caida.pon(piel2(mecha(av, () => 0.022, 60, 10)), armino(10, 1), false, 0.027);
      // Mano: dedos hacia +y, palma hacia +z.
      const dedos: THREE.Group[] = []; pon(mano, [bola([0.036, 0.046, 0.0175], [0, 0.046, 0]), bola([0.026, 0.03, 0.018], [0, 0.008, 0]), bola([0.016, 0.026, 0.015], [-s * 0.026, 0.03, 0.008])], piel);
      [[-0.0265, 0.083, 0.064], [-0.009, 0.0895, 0.074], [0.0095, 0.088, 0.069], [0.0265, 0.08, 0.054]].forEach(([x, y, l], i) => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(s * x, y - 0.008, 0); b.position.y = l * 0.48; a.add(b); pon(a, mecha([[0, -0.008, 0], [0, l * 0.25, 0.0005], [0, l * 0.5, 0]], () => 0.0092, 6, 10), piel); pon(a, bola([0.0094, 0.0094, 0.0094], [0, l * 0.48, 0], 12), piel); pon(b, mecha([[0, 0, 0], [0, l * 0.3, 0.001], [0, l * 0.55, 0.003]], (t) => 0.0091 - t * 0.0022, 6, 10), piel); pon(b, bola([0.0071, 0.0074, 0.0068], [0, l * 0.55, 0.003], 12), piel); if (i === 2) { pon(a, new THREE.TorusGeometry(0.0102, 0.0027, 8, 20).rotateX(Math.PI / 2).translate(0, l * 0.22, 0), oro); pon(a, bola([0.0072, 0.0072, 0.005], [0, l * 0.22, -0.0125], 12), rubi); } mano.add(a); dedos.push(a); });
      const pu = new THREE.Group(); pu.position.set(-s * 0.031, 0.024, 0.006); pon(pu, [mecha([[0, 0, 0], [-s * 0.014, 0.02, 0.005], [-s * 0.02, 0.046, 0.007]], (t) => 0.0112 - t * 0.0035, 8, 10), bola([0.0078, 0.0085, 0.0074], [-s * 0.02, 0.046, 0.007], 12)], piel); mano.add(pu); dedos.push(pu); mano.scale.setScalar(1.12);
      this.g.add(brazo, ante, manga, mano); const q: V3 = [s * 0.06, 1.12, 0.32];
      return { brazo, ante, manga, caida, boca: null, mano, dedos, s, p: new Resorte(q, 7.5, 0.92), f: new Resorte([-s, 0.2, 0.2], 9), n: new Resorte([0, 0, -1], 9), c: new Resorte([0.3, 0, 0], 11), cuelga: new Resorte([0, -1, 0], 6.5, 0.45), aparta: new Resorte([0, 0, 0], 30) };
    };
    // Mirando hacia la sala, su derecha queda en -x.
    this.lados = { d: lado(-1), i: lado(1) }; this.unir(); this.traje = [new Molde(this.falda, null, 0, 1.06), new Molde(this.torso, this.cuello, -0.06, 0.52)]; this.g.traverse((o) => { o.frustumCulled = false; });
  }

  /** Junta en una sola malla las piezas de un mismo grupo y material: se ve igual y la gráfica descansa. */
  private unir(): void {
    const grupos: THREE.Object3D[] = []; this.g.traverse((o) => { if (!(o instanceof THREE.Mesh)) grupos.push(o); }); const fijas = new Set<THREE.Object3D>([...this.parpados, ...this.lados.d.manga.children, ...this.lados.i.manga.children]);
    for (const g of grupos) { const por = new Map<THREE.Material, THREE.Mesh[]>(); for (const o of g.children) if (o instanceof THREE.Mesh && !fijas.has(o) && !o.children.length) { const m = o.material as THREE.Material; por.set(m, [...(por.get(m) ?? []), o]); }
      for (const [m, l] of por) { if (l.length < 2) continue; const q = mergeGeometries(l.map((o) => { o.updateMatrix(); const x = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix); for (const k of Object.keys(x.attributes)) if (!["position", "normal", "uv"].includes(k)) x.deleteAttribute(k); return x; }))!, u = new THREE.Mesh(q, m); u.castShadow = u.receiveShadow = true; for (const o of l) { g.remove(o); o.geometry.dispose(); } g.add(u); } }
  }

  haz(g: Gesto): void { if (g !== this.gesto) { this.gesto = g; this.t = 0; } }

  private pose(): Pose {
    const q = this.g.worldToLocal(this.punto.clone()), h = new THREE.Vector3(HOMBRO, ALTO_H, 0), dir = q.clone().sub(h).normalize(), t = this.t, mira = (x: THREE.Vector3): V3 => { const d = x.clone().sub(new THREE.Vector3(0, 1.72, 0.05)); return [lim(Math.atan2(d.x, d.z), -1.05, 1.05), lim(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.62, 0.5), 0]; }, aSeda = mira(q), aTi = mira(this.g.worldToLocal(this.camara.clone())), mez = (k: number): V3 => [0, 1, 2].map((i) => aSeda[i] * (1 - k) + aTi[i] * k) as V3;
    const d: Meta = { p: [-0.065, 1.135, 0.315], f: [0.93, 0.05, 0.34], n: [0.2, 0.1, -1], c: 0.25 }, i: Meta = { p: [0.085, 1.1, 0.325], f: [-0.93, 0.08, 0.32], n: [-0.2, 0.1, -1], c: 0.25 }, r: Pose = { d, i, cab: mez(this.teMira), tor: [0, 0, 0], ceja: 0, sonrie: 0.35 };
    const alza = (k: number): void => { const p = h.clone().addScaledVector(dir, 0.53); i.p = [p.x, p.y, p.z + 0.05]; i.f = [dir.x, dir.y + 0.1, dir.z + 0.05]; i.n = [-0.1, -dir.y * 0.2 + 0.55, 1]; i.c = k; r.cab = aSeda; r.tor = [0.16, -0.03, 0.02]; r.ceja = 0.7; };
    switch (this.gesto) {
      case "palmas": { const b = (t % 0.52) / 0.52, a = t < 1.04 ? 0.5 - 0.5 * Math.cos(Math.min(1, b * 1.18) * TAU) : 0.15, k = 0.014 + a * 0.2; d.p = [-k, 1.37 + a * 0.03, 0.335]; i.p = [k, 1.35, 0.335]; d.f = [0.22, 0.93, 0.42]; i.f = [-0.22, 0.9, 0.46]; d.n = [1, -0.1, 0]; i.n = [-1, -0.1, 0]; d.c = i.c = 0.06; r.tor = [0, -0.05, 0]; r.ceja = 0.8; r.sonrie = 0.7; break; }
      case "alza": alza(0.1); break;
      case "sigue": alza(0.08); r.tor[1] = lim((3.4 - q.y) * 0.05, -0.04, 0.12); r.ceja = 0.5; break;
      case "muestra": { const o = Math.sin(t * 1.3) * 0.03; i.p = [0.62, 1.4 + o, 0.3]; i.f = [0.93, 0.3, 0.12]; i.n = [-0.25, 0.9, 0.5]; i.c = 0.12; d.p = [-0.34, 1.06, 0.13]; d.f = [0.62, -0.5, 0.55]; d.n = [0.55, -0.1, -0.7]; d.c = 0.35; r.tor = [0.13, -0.07, -0.02]; r.ceja = 0.55; r.sonrie = 1; break; }
      case "barba": { const b = (t % 1.7) / 1.7, k = b < 0.62 ? b / 0.62 : 1 - (b - 0.62) / 0.38, u = k * k * (3 - 2 * k); d.p = [-0.085, 1.475 - u * 0.11, 0.285 + Math.sin(u * 3.1) * 0.012]; d.f = [0.62, 0.66, 0.02]; d.n = [0.35, 0.05, -1]; d.c = 0.42 + u * 0.2; i.p = [0.33, 1.06, 0.13]; i.f = [-0.62, -0.5, 0.55]; i.n = [-0.55, -0.1, -0.7]; i.c = 0.35; r.cab[1] += 0.06 * Math.sin(t * 3.2); r.cab[2] = -0.07; r.ceja = 0.35; r.sonrie = 0.8; break; }
      case "beso": { if (t < 0.85) { d.p = [-0.045, 1.53, 0.285]; d.f = [0.22, 0.86, -0.3]; d.n = [0.2, 0, -1]; d.c = 0.92; r.cab = [aTi[0], aTi[1] + 0.07, 0]; r.ceja = 0.2; r.sonrie = 0; } else { d.p = [-0.47, 1.76, 0.34]; d.f = [-0.35, 0.92, 0.2]; d.n = [0.2, 0.1, 1]; d.c = 0; r.cab = [aTi[0], aTi[1] - 0.07, 0.07]; r.tor = [-0.08, -0.08, 0]; r.ceja = 1; r.sonrie = 1; } i.p = [0.33, 1.06, 0.13]; i.f = [-0.62, -0.5, 0.55]; i.n = [-0.55, -0.1, -0.7]; i.c = 0.35; break; }
      case "orgullo": d.p = [-0.215, 1.08, 0.25]; i.p = [0.215, 1.08, 0.25]; d.f = [0.75, -0.3, 0.3]; i.f = [-0.75, -0.3, 0.3]; d.c = i.c = 0.6; r.tor = [Math.sin(t * 0.8) * 0.06, -0.09, 0]; r.cab[1] -= 0.06; r.ceja = 0.6; r.sonrie = 0.9; break;
      case "bienvenida": d.p = [-0.52, 1.33, 0.3]; i.p = [0.52, 1.33, 0.3]; d.f = [-0.72, 0.42, 0.5]; i.f = [0.72, 0.42, 0.5]; d.n = [0.35, 0.75, 0.65]; i.n = [-0.35, 0.75, 0.65]; d.c = i.c = 0.1; r.cab = [aTi[0], aTi[1], Math.sin(t) * 0.03]; r.tor = [0, -0.06, 0]; r.ceja = 0.8; r.sonrie = 1; break;
      case "reverencia": { const k = t < 0.5 ? 0 : t < 3.1 ? 1 : 0, c = Math.cos(k * 0.62), s0 = Math.sin(k * 0.62), po = (p: V3): V3 => [p[0], CINTURA + (p[1] - CINTURA) * c - p[2] * s0, (p[1] - CINTURA) * s0 + p[2] * c]; d.p = po([0.02, 1.33, 0.27]); d.f = [0.9, 0.3, 0.1]; d.n = [0.1, 0.2 * k, -1]; d.c = 0.1; i.p = po([0.56, 1.22, 0.02]); i.f = [0.9, -0.2, 0.15]; i.n = [-0.1, 0.6, 0.8]; i.c = 0.08; r.cab = [aTi[0] * (1 - k * 0.8), k ? 0.34 : aTi[1], 0]; r.tor = [0, k * 0.62, 0]; r.sonrie = 1; break; }
      default:
    }
    return r;
  }

  /** Brazo de dos huesos: dado el hombro y a dónde va la muñeca, pone codo, antebrazo y mano. */
  private dobla(L: (typeof this.lados)["d"], S: THREE.Vector3, meta: THREE.Vector3, f0: THREE.Vector3, n0: THREE.Vector3): { E: THREE.Vector3; e1: THREE.Vector3; e2: THREE.Vector3 } {
    const dir = meta.clone().sub(S), l = lim(dir.length(), 0.16, BRAZO + ANTE - 0.012); dir.normalize(); const mano = S.clone().addScaledVector(dir, l);
    // El codo cae hacia abajo y afuera, y se inclina con el cuerpo para no meterse en él al hacer la reverencia.
    const a = (BRAZO * BRAZO - ANTE * ANTE + l * l) / (2 * l), h = Math.sqrt(Math.max(0, BRAZO * BRAZO - a * a)), polo = new THREE.Vector3(L.s * 0.85, -0.9, -0.5).applyQuaternion(this.torso.quaternion); polo.addScaledVector(dir, -polo.dot(dir)).normalize(); const E = S.clone().addScaledVector(dir, a).addScaledVector(polo, h), e1 = E.clone().sub(S).normalize(), e2 = mano.clone().sub(E).normalize();
    const f = f0.clone(), dobla = f.angleTo(e2); if (dobla > 1.15) f.applyAxisAngle(new THREE.Vector3().crossVectors(f, e2).normalize(), dobla - 1.15); /* la muñeca no se dobla más que una de verdad */ const n = n0.clone(); n.addScaledVector(f, -n.dot(f)).normalize();
    L.mano.position.copy(E).addScaledVector(e2, ANTE - 0.018); L.mano.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(f, n), f, n)); return { E, e1, e2 };
  }
  /** Cuánto se hunden la mano y el antebrazo en el traje, tal como están ahora. */
  private hunde(L: (typeof this.lados)["d"], codo: THREE.Vector3, rumbo: THREE.Vector3, puno: number): THREE.Vector3 {
    const a = puno * 1.7, peor = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3();
    const prueba = (margen: number, k: number): void => { q.copy(p); for (const t of this.traje) t.saca(q, margen); q.sub(p).multiplyScalar(k); if (q.lengthSq() > peor.lengthSq()) peor.copy(q); };
    for (const [x, y, z] of [[-0.03, 0.06, 0], [0.03, 0.06, 0], [-0.03, 0.1, 0], [0.03, 0.1, 0], [-0.02, 0.09 + 0.06 * Math.cos(a), 0.06 * Math.sin(a)], [0.02, 0.09 + 0.06 * Math.cos(a), 0.06 * Math.sin(a)], [-L.s * 0.055, 0.075, 0.015 + 0.03 * puno], [-L.s * 0.04, 0.04, 0.01], [0, 0.01, 0]]) { p.set(x, y, z).multiplyScalar(1.12).applyQuaternion(L.mano.quaternion).add(L.mano.position); prueba(0.027, 1); }
    for (const d of [0.08, 0.14, 0.2, 0.255]) { p.copy(codo).addScaledVector(rumbo, d); prueba(0.082 - d * 0.06, Math.min(1.8, 0.2 / d + 0.3)); }
    return peor;
  }
  /** Cuánto apartar la muñeca. Se resuelve aquí mismo desde la postura pedida, sin mirar el cuadro anterior: si se corrige sobre lo ya corregido, la mano tiembla. */
  private aparte(L: (typeof this.lados)["d"], S: THREE.Vector3, meta: THREE.Vector3, f: THREE.Vector3, n: THREE.Vector3, puno: number): THREE.Vector3 {
    const I = new THREE.Matrix4(), ap = new THREE.Vector3(), q = new THREE.Vector3(); for (const t of this.traje) t.desde(I);
    for (let i = 0; i < 6; i++) { const { E, e2 } = this.dobla(L, S, q.copy(meta).add(ap), f, n), h = this.hunde(L, E, e2, puno); if (h.lengthSq() < 1e-6) break; ap.addScaledVector(h, 0.7).clampLength(0, 0.3); } return ap;
  }

  cuadro(dt: number, reloj: number): void {
    if (dt <= 0) return; this.t += dt; const P = this.pose(), res = Math.sin(reloj * 1.45), A = new THREE.Vector3(), B = new THREE.Vector3();
    const to = this.rt.a(A.set(P.tor[0] + Math.sin(reloj * 0.53) * 0.018, P.tor[1] + res * 0.006, P.tor[2] + Math.sin(reloj * 0.41) * 0.012), dt), T = this.torso; T.rotation.set(to.y, to.x, to.z, "YXZ"); T.scale.set(1 + res * 0.006, 1, 1 + res * 0.014); T.position.x = Math.sin(reloj * 0.41) * 0.008;
    // La falda y el penacho se quedan un poco atrás de lo que hace el cuerpo.
    const fa = this.rf.a(B.set(to.x * 0.35, to.y * 0.16, to.z), dt); this.falda.rotation.set(-fa.y * 0.35, fa.x, fa.z * 0.5);
    const ca = this.rc.a(A.set(P.cab[0] - to.x, P.cab[1] - to.y * 0.85 + Math.sin(reloj * 0.9) * 0.012, P.cab[2] + Math.sin(reloj * 0.67) * 0.014), dt), C = this.cuello; C.rotation.set(ca.y, ca.x, ca.z, "YXZ");
    const pe = this.rp.a(B.set(ca.y + to.y, 0, ca.z - ca.x * 0.4), dt); this.penacho.rotation.set((pe.x - ca.y - to.y) * 1.5, 0, (pe.z - ca.z + ca.x * 0.4) * 1.5 + Math.sin(reloj * 2.3) * 0.015);
    const ge = this.re.a(A.set(P.ceja, P.sonrie, 0), dt); this.cejas.position.y = ge.x * 0.0085; this.bigote.children.forEach((m, k) => { m.rotation.z = (k ? 1 : -1) * ge.y * 0.1; m.position.y = -Math.abs(ge.y) * 0.001; }); this.barba.rotation.x = -ge.y * 0.04; this.barba.position.y = -ge.y * 0.003;
    this.guino -= dt; if (this.guino < -0.16) this.guino = 1.6 + azar() * 3.4; const ab = this.guino < 0 ? Math.sin(Math.min(1, -this.guino / 0.16) * Math.PI) : 0, beso = this.gesto === "beso" && this.t < 0.95 ? 1 : 0, cie = Math.max(ab, beso, this.gesto === "reverencia" && this.t > 0.5 && this.t < 2.9 ? 0.9 : 0); for (const x of this.parpados) x.rotation.x += (THREE.MathUtils.lerp(-0.86 + ge.y * 0.2 - ge.x * 0.12, 0.72, cie) - x.rotation.x) * Math.min(1, dt * 34);
    for (const o of this.ojos) { o.rotation.y = lim((P.cab[0] - to.x - ca.x) * 1.1, -0.45, 0.45); o.rotation.x = lim((P.cab[1] - to.y - ca.y) * 0.9, -0.3, 0.3); }
    T.updateMatrix(); const R = new THREE.Matrix4().copy(T.matrix);
    for (const k of ["d", "i"] as const) {
      const L = this.lados[k], m = P[k], S = new THREE.Vector3(L.s * HOMBRO, ALTO_H - CINTURA, 0).applyMatrix4(R), rapida = this.gesto === "palmas" ? 3 : 1, meta = L.p.a(A.set(m.p[0], m.p[1] + res * 0.003, m.p[2]), dt * rapida).clone(), f = L.f.a(A.set(...m.f).normalize(), dt * rapida).clone().normalize(), n = L.n.a(B.set(...m.n).normalize(), dt * rapida).clone(), c = L.c.a(A.set(m.c, 0, 0), dt).x;
      meta.add(L.aparta.a(this.aparte(L, S, meta, f, n, c), dt)); const { E, e1, e2 } = this.dobla(L, S, meta, f, n);
      L.brazo.position.copy(S); L.brazo.quaternion.setFromUnitVectors(Y, e1); L.ante.position.copy(E); L.ante.quaternion.setFromUnitVectors(Y, e2); const boca = E.clone().addScaledVector(e2, 0.2), vuelo = L.boca ? L.boca.clone().sub(boca).multiplyScalar(0.45 / dt).clampLength(0, 0.8) : new THREE.Vector3(); L.boca = boca; const cu = L.cuelga.a(vuelo.add(new THREE.Vector3(0, -1, 0)), dt); L.manga.position.copy(E); L.manga.quaternion.copy(L.ante.quaternion); L.caida.cae(B.copy(cu).applyQuaternion(L.ante.quaternion.clone().invert()), this.traje);
      L.dedos.forEach((q, i) => { if (i < 4) { q.rotation.x = c * 1.15 + (3 - i) * 0.02 + Math.sin(reloj * 1.1 + i) * 0.015; q.rotation.z = -L.s * (i - 1.5) * 0.085 * (1 - c); q.children[0].rotation.x = c * 1.2 + 0.05; } else { q.rotation.x = c * 0.55; q.rotation.z = L.s * c * 0.5; } });
    }
    if (this.gesto === "palmas") { const n = this.t < 1.1 ? Math.floor((this.t + 0.07) / 0.52) : this.antesC; if (n > this.antesC && n <= 2) this.alAplaudir?.(); this.antesC = n; } else this.antesC = 0;
  }
}
