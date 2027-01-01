// El taller y el armazón del telar: madera, latón, piedra y luz. Todo lo que no se mueve.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { FINURA, HILOS, portada, SEDAS, type Tramo } from "./seda";

export const ANCHO = 4.2;
export const SUELO = -2.2;
/** Dónde queda cada pieza a lo largo del telar: el remate de la tela está en z = 0. */
export const Z_MALLAS = -1.9;
export const Z_ATRAS = -4.4;
export const Y_TABLA = 2.62;
/** La pared a espaldas de quien teje. */
export const FRENTE = 13.6;

const azar = (() => { let s = 7; return (): number => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
function ruido2(): (x: number, y: number) => number {
  const g = Float32Array.from({ length: 65536 }, azar), s = (t: number): number => t * t * (3 - 2 * t);
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j), q = (a: number, b: number): number => g[(((j + b) & 255) << 8) | ((i + a) & 255)]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v; };
}
const n2 = ruido2();
const fbm = (x: number, y: number): number => n2(x, y) * 0.5 + n2(x * 2.1 + 7, y * 2.1) * 0.27 + n2(x * 4.3, y * 4.3 + 3) * 0.15 + n2(x * 8.7, y * 8.7) * 0.08;

export function lienzo(w: number, h: number, f: (c: CanvasRenderingContext2D) => void, color = true): THREE.CanvasTexture {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; f(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); if (color) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 8; return t;
}
/** Textura calculada punto por punto: color y, aparte, relieve con aspereza. */
function materia(w: number, h: number, f: (x: number, y: number) => [number, number, number, number, number]): { map: THREE.Texture; orm: THREE.Texture; bump: THREE.Texture } {
  const a = new ImageData(w, h), b = new ImageData(w, h), d = new ImageData(w, h), A = a.data, B = b.data, D = d.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const v = f(x, y), k = v[3] * 255; A[i] = v[0]; A[i + 1] = v[1]; A[i + 2] = v[2]; B[i] = 255; B[i + 1] = v[4] * 255; D[i] = D[i + 1] = D[i + 2] = k; A[i + 3] = B[i + 3] = D[i + 3] = 255; }
  return { map: lienzo(w, h, (c) => c.putImageData(a, 0, 0)), orm: lienzo(w, h, (c) => c.putImageData(b, 0, 0), false), bump: lienzo(w, h, (c) => c.putImageData(d, 0, 0), false) };
}
function madera(claro: [number, number, number], oscuro: [number, number, number]): ReturnType<typeof materia> {
  return materia(256, 1024, (x, y) => {
    const v = fbm(x / 46, y / 330), anillo = 0.5 + 0.5 * Math.sin((x / 9 + v * 13) * 1.3), fibra = n2(x * 0.9, y / 34), poro = n2(x * 1.6 + 40, y / 11) > 0.83 ? 1 : 0;
    const k = Math.min(1, Math.max(0, 0.18 + anillo * 0.36 + fibra * 0.34 + (v - 0.5) * 0.9 - poro * 0.3));
    return [0, 1, 2].map((i) => oscuro[i] + (claro[i] - oscuro[i]) * k).concat(0.45 + fibra * 0.3 - poro * 0.4, 0.42 + (1 - k) * 0.24 + poro * 0.2) as [number, number, number, number, number];
  });
}
/** Yeso viejo: cálido, disparejo, con pátina y alguna grieta. */
function yeso(): ReturnType<typeof materia> {
  return materia(1024, 1024, (x, y) => {
    const g = fbm(x / 170, y / 170), f = fbm(x / 34 + 9, y / 34), p = n2(x / 2.2, y / 2.2), gr = Math.abs(fbm(x / 120 + 30, y / 120 + 11) - 0.5), grieta = gr < 0.0035 && g > 0.46 ? 1 : 0, llana = n2(x / 90 + y / 60, y / 14);
    const k = 0.62 + (g - 0.5) * 0.34 + (f - 0.5) * 0.16 + (llana - 0.5) * 0.08 + (p - 0.5) * 0.04 - grieta * 0.22;
    return [236 * k, 204 * k, 164 * k, 0.5 + (f - 0.5) * 0.7 + (llana - 0.5) * 0.3 - grieta * 0.4, 0.94];
  });
}
/** Losas de barro. */
function barro(): ReturnType<typeof materia> {
  const L = 256;
  return materia(1024, 1024, (x, y) => {
    const c = Math.floor(x / L), f = Math.floor(y / L), u = x - c * L, v = y - f * L, w = fbm(x / 30, y / 30) * 5, j = Math.min(1, Math.max(0, (Math.min(u, L - u, v, L - v) - 2 - w * 0.5) / 5)), t = n2(c * 7.3 + 2, f * 5.1), g = fbm(x / 60, y / 60), p = n2(x / 2.4, y / 2.4);
    const k = (0.62 + t * 0.26 + (g - 0.5) * 0.6 + (p - 0.5) * 0.1) * (0.4 + 0.6 * j); return [172 * k, 104 * k, 72 * k, j * 0.6 + g * 0.35, 0.5 + 0.4 * g + (1 - j) * 0.2];
  });
}
/** Zócalo de azulejo: estrellas de ocho puntas y cruces, como en Samarcanda. */
export function azulejo(): THREE.Texture {
  return lienzo(1024, 512, (c) => {
    c.fillStyle = "#c9b48c"; c.fillRect(0, 0, 1024, 512); const P = 128;
    const estrella = (x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + Math.PI / 8 * 0, q = i % 2 ? r * 0.765 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
    for (let y = 0; y <= 384; y += P) for (let x = 0; x <= 1024; x += P) {
      c.fillStyle = ["#1f6f78", "#2b8288", "#1b5f6c"][Math.floor(azar() * 3)]; c.save(); c.translate(x + P / 2, y + P / 2); c.rotate(Math.PI / 4); c.fillRect(-P * 0.33, -P * 0.33, P * 0.66, P * 0.66); c.restore();
      estrella(x, y, P * 0.5, "#c9b48c"); estrella(x, y, P * 0.465, ["#1d3a7a", "#23458a", "#18316a"][Math.floor(azar() * 3)]); estrella(x, y, P * 0.27, "#d9cba6"); estrella(x, y, P * 0.2, "#b8862f"); estrella(x, y, P * 0.09, "#1d3a7a");
    }
    c.fillStyle = "#c9b48c"; c.fillRect(0, 416, 1024, 96); c.fillStyle = "#1d3a7a"; c.fillRect(0, 424, 1024, 80);
    for (let x = 0; x < 1024; x += 64) { c.strokeStyle = "#d9cba6"; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 490); c.quadraticCurveTo(x + 32, 408, x + 64, 490); c.stroke(); c.fillStyle = "#3aa0a0"; c.beginPath(); c.arc(x + 32, 480, 11, 0, 7); c.fill(); }
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${azar() > 0.5 ? "255,240,210" : "20,14,10"},${azar() * 0.09})`; c.fillRect(azar() * 1024, azar() * 512, 2 + azar() * 26, 1 + azar() * 7); }
  });
}

/** Celosía de estrellas de ocho puntas: opaca donde hay madera. */
export function celosia(c: CanvasRenderingContext2D, w: number, h: number, paso: number, barra: string, hueco: string | CanvasGradient, grueso: number): void {
  c.fillStyle = hueco; c.fillRect(0, 0, w, h); c.strokeStyle = barra; c.lineWidth = grueso; c.lineJoin = "miter";
  for (let y = 0; y <= h + paso; y += paso) for (let x = 0; x <= w + paso; x += paso) {
    for (const [r, g] of [[0.5, 0], [0.5, Math.PI / 4]]) { c.save(); c.translate(x, y); c.rotate(g); const l = paso * r * 0.76; c.strokeRect(-l, -l, l * 2, l * 2); c.restore(); }
    c.beginPath(); c.moveTo(x - paso / 2, y); c.lineTo(x + paso / 2, y); c.moveTo(x, y - paso / 2); c.lineTo(x, y + paso / 2); c.stroke();
  }
}

export class Piezas {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  /** Maderas gruesas y derechas, con un palmo de aire: ahí no se para la cámara. */
  readonly cajas: THREE.Box3[] = [];
  poner(m: THREE.Material, geo: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): void {
    let q = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(k)) q.deleteAttribute(k);
    q = q.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
    if (!this.g.has(m)) this.g.set(m, []); this.g.get(m)!.push(q);
  }
  /** Viga con cantos matados y la veta a lo largo. */
  viga(m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, canto = 0.022): void {
    const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(canto, w / 2.1, h / 2.1, d / 2.1)), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, L = w >= h && w >= d ? 0 : h >= d ? 1 : 2, o = azar() * 5, o2 = azar() * 5;
    for (let i = 0; i < p.count; i++) {
      const q = [p.getX(i), p.getY(i), p.getZ(i)], a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]; let cara = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2; if (cara === L) cara = (L + 1) % 3;
      uv.setXY(i, q[3 - L - cara] * 1.15 + o, q[L] * 0.42 + o2);
    }
    this.poner(m, g, x, y, z, rx, ry, rz); if (!rx && !ry && !rz && Math.min(w, h, d) > 0.07) this.cajas.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, y, z), new THREE.Vector3(w + 0.3, h + 0.3, d + 0.3)));
  }
  /** Cilindro; `eje` 0 = x, 1 = y, 2 = z. */
  rollo(m: THREE.Material, r: number, l: number, x: number, y: number, z: number, eje: 0 | 1 | 2 = 0, r2 = r, n = 28): void {
    const g = new THREE.CylinderGeometry(r2, r, l, n), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r * 5, uv.getY(i) * l * 0.42);
    this.poner(m, g, x, y, z, eje === 2 ? Math.PI / 2 : 0, 0, eje === 0 ? Math.PI / 2 : 0);
  }
  torneado(m: THREE.Material, perfil: [number, number][], x: number, y: number, z: number, rx = 0, rz = 0): void { this.poner(m, new THREE.LatheGeometry(perfil.map(([r, h]) => new THREE.Vector2(r, h)), 24), x, y, z, rx, 0, rz); }
  armar(sombra = true): THREE.Group {
    const gr = new THREE.Group(); for (const [m, l] of this.g) { const x = new THREE.Mesh(mergeGeometries(l)!, m); x.castShadow = sombra; x.receiveShadow = true; gr.add(x); } return gr;
  }
}
export function engrane(r: number, dientes: number, grueso: number, radios = 6): THREE.BufferGeometry {
  const s = new THREE.Shape(), N = dientes * 4; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.88; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(q, 0); }
  for (let i = 0; i < radios; i++) { const a0 = (i / radios) * Math.PI * 2 + 0.16, a1 = ((i + 1) / radios) * Math.PI * 2 - 0.16, h = new THREE.Path(); h.absarc(0, 0, r * 0.72, a0, a1, false); h.absarc(0, 0, r * 0.3, a1 - 0.1, a0 + 0.1, true); h.closePath(); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: true, bevelSize: r * 0.018, bevelThickness: r * 0.02, bevelSegments: 1, curveSegments: 10 }); g.translate(0, 0, -grueso / 2); return g;
}

export interface Materiales { nogal: THREE.MeshStandardMaterial; ebano: THREE.MeshStandardMaterial; pino: THREE.MeshStandardMaterial; laton: THREE.MeshStandardMaterial; hierro: THREE.MeshStandardMaterial }
export function materiales(): Materiales {
  const n = madera([156, 100, 58], [52, 29, 17]), e = madera([84, 56, 40], [27, 17, 13]), p = madera([200, 156, 102], [118, 80, 48]);
  const m = (t: ReturnType<typeof madera>, r = 1): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ map: t.map, roughnessMap: t.orm, bumpMap: t.bump, bumpScale: 1.1, roughness: r, metalness: 0, envMapIntensity: 0.9 });
  return { nogal: m(n), ebano: m(e, 0.8), pino: m(p), laton: new THREE.MeshStandardMaterial({ color: "#c7923f", metalness: 1, roughness: 0.32 }), hierro: new THREE.MeshStandardMaterial({ color: "#5a5654", metalness: 0.9, roughness: 0.5 }) };
}

/** Reflejos: una sala de paneles de luz, para que el barniz, el latón y la seda tengan qué reflejar. */
export function reflejos(gl: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene(); s.background = new THREE.Color("#0c0b12");
  const panel = (col: string, k: number, w: number, h: number, x: number, y: number, z: number): void => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel("#ffd9a0", 7, 4, 6, -9, 4, 3); panel("#7f9fd8", 2.2, 5, 5, 6, 5, -8); panel("#ff9a4a", 5, 1.4, 1.4, 6, 2, 4); panel("#5a3a2a", 0.9, 20, 20, 0, -8, 0); panel("#8aa4d6", 0.8, 14, 5, 0, 9, 6);
  const p = new THREE.PMREMGenerator(gl), t = p.fromScene(s, 0.05).texture; p.dispose(); return t;
}

export function taller(m: Materiales): THREE.Group {
  const g = new THREE.Group(), st = yeso(), sl = barro(), az = azulejo(), P = new Piezas();
  const muro = (w: number, h: number, x: number, y: number, z: number, ry: number, rx = 0, st0 = st): THREE.MeshLambertMaterial => {
    const mat = new THREE.MeshLambertMaterial({ map: st0.map.clone(), bumpMap: st0.bump.clone(), bumpScale: 3, envMap: null }); for (const t of [mat.map!, mat.bumpMap!]) t.repeat.set(w / 4.6, h / 4.6);
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.receiveShadow = true; g.add(q); return mat;
  };
  muro(24, 10, 0, 2.8, -7.6, 0); muro(24, 10, -6.8, 2.8, 3, Math.PI / 2); muro(24, 10, 8.4, 2.8, 3, -Math.PI / 2); muro(24, 10, 0, 2.8, FRENTE, Math.PI); muro(24, 24, 0, SUELO, 3, 0, -Math.PI / 2, sl);
  // Zócalo de azulejo vidriado alrededor del cuarto.
  for (const [x, z, ry] of [[0, -7.56, 0], [-6.76, 3, Math.PI / 2], [8.36, 3, -Math.PI / 2], [0, FRENTE - 0.04, Math.PI]]) { const t = az.clone(); t.repeat.set(24 / 3.2, 1); const q = new THREE.Mesh(new THREE.PlaneGeometry(24, 1.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.28, envMapIntensity: 1.1 })); q.position.set(x, SUELO + 0.8, z); q.rotation.y = ry; q.receiveShadow = true; g.add(q); }
  // Techo de vigas.
  for (let i = 0; i < 10; i++) P.viga(m.ebano, 17, 0.34, 0.34, 0.6, 7.1, -6.6 + i * 2.1); P.viga(m.ebano, 0.5, 0.5, 22, -3.6, 6.7, 3); P.viga(m.ebano, 0.5, 0.5, 22, 5.2, 6.7, 3);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ map: m.ebano.map, color: "#554038", roughness: 1 })); techo.rotation.x = Math.PI / 2; techo.position.set(0, 7.4, 3); g.add(techo);

  // Ventanas de arco apuntado con celosía.
  const arco = (w: number, h: number): THREE.Shape => { const s = new THREE.Shape(), a = h - w * 0.72; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, a); s.bezierCurveTo(w / 2, a + w * 0.42, w * 0.2, h - w * 0.13, 0, h); s.bezierCurveTo(-w * 0.2, h - w * 0.13, -w / 2, a + w * 0.42, -w / 2, a); return s; };
  const ventana = (w: number, h: number, x: number, y: number, z: number, ry: number, fuerza: number): void => {
    const luz = lienzo(512, 1024, (c) => { const q = c.createLinearGradient(0, 0, 0, 1024); q.addColorStop(0, "#ffe9c2"); q.addColorStop(0.55, "#ffcf8c"); q.addColorStop(1, "#d98a4a"); celosia(c, 512, 1024, 128, "#1a0d0a", q, 15); });
    const f = new THREE.ShapeGeometry(arco(w, h), 16), uv = f.attributes.uv, p = f.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h);
    const v = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ map: luz, color: new THREE.Color(fuerza, fuerza, fuerza) })); v.position.set(x, y, z); v.rotation.y = ry; g.add(v);
    const marco = arco(w + 0.5, h + 0.34); marco.holes.push(new THREE.Path(arco(w, h).getPoints(16)));
    const mg = new THREE.Mesh(new THREE.ExtrudeGeometry(marco, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 16 }), new THREE.MeshStandardMaterial({ map: st.map, color: "#cdb59c", roughness: 0.9 })); mg.position.copy(v.position); mg.rotation.y = ry; g.add(mg);
  };
  ventana(2.1, 4.1, -6.72, 0.4, -2.6, Math.PI / 2, 1.05); ventana(2.1, 4.1, -6.72, 0.4, 1.4, Math.PI / 2, 1.05); ventana(1.7, 3.3, 5.4, 0.7, -7.5, 0, 0.5);

  // Detrás de quien teje: la puerta al bazar, con la ciudad al atardecer, y dos sedas colgadas.
  const atras = new THREE.Group(), R = new Piezas(); g.add(atras); g.userData.atras = atras;
  const pa = 3.5, ph = 5.6, pf = new THREE.ShapeGeometry(arco(pa, ph), 20), pu = pf.attributes.uv, pp = pf.attributes.position; for (let i = 0; i < pu.count; i++) pu.setXY(i, pp.getX(i) / pa + 0.5, pp.getY(i) / ph);
  const puerta = new THREE.Mesh(pf, new THREE.MeshBasicMaterial({ map: lienzo(640, 1024, ciudad), fog: false, color: new THREE.Color(0.8, 0.8, 0.8) })); puerta.position.set(0.8, SUELO, FRENTE - 0.1); puerta.rotation.y = Math.PI; atras.add(puerta);
  const jamba = arco(pa + 0.7, ph + 0.42); jamba.holes.push(new THREE.Path(arco(pa, ph).getPoints(20))); const jg = new THREE.Mesh(new THREE.ExtrudeGeometry(jamba, { depth: 0.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 20 }), new THREE.MeshStandardMaterial({ map: st.map, color: "#cdb59c", roughness: 0.9 })); jg.position.copy(puerta.position); jg.rotation.y = Math.PI; atras.add(jg);
  const seda = new THREE.MeshStandardMaterial({ map: deSeda(portada()), roughness: 0.52, envMapIntensity: 1.2, side: THREE.DoubleSide }); seda.emissiveMap = seda.map; seda.emissive.set("#ffd9b0"); seda.emissiveIntensity = 0.2;
  for (const x of [-3.7, 5.3]) {
    const w = 2.5, h = 4.6, q = new THREE.PlaneGeometry(w, h, 24, 8), a = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < a.count; i++) { a.setZ(i, Math.sin(a.getX(i) * 5.2 + x) * 0.07 * (0.35 + 0.65 * (0.5 - a.getY(i) / h))); uv.setY(i, uv.getY(i) * (h / w) * 2); } q.computeVertexNormals();
    const c = new THREE.Mesh(q, seda); c.position.set(x, 1.75, FRENTE - 0.26); c.rotation.y = Math.PI; atras.add(c); R.rollo(m.nogal, 0.06, w + 0.5, x, 1.75 + h / 2, FRENTE - 0.26); for (const s of [-1, 1]) R.torneado(m.laton, [[0, 0.11], [0.08, 0.05], [0.08, -0.05], [0, -0.11]], x + s * (w / 2 + 0.27), 1.75 + h / 2, FRENTE - 0.26, 0, Math.PI / 2);
  }
  atras.add(R.armar());

  // Estante con madejas y carretes de seda teñida.
  const X = -3.9, tintes = [...SEDAS.slice(0, 5), "#a8612a", "#5c2a55"];
  for (const y of [-0.9, 0.2, 1.3, 2.4]) P.viga(m.nogal, 3.6, 0.09, 0.62, X, y, -7.2); for (const s of [-1, 1]) P.viga(m.nogal, 0.12, 4.9, 0.64, X + s * 1.84, 0.2, -7.2);
  const car = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.56, 14), new THREE.MeshStandardMaterial({ roughness: 0.55 }), 3 * 10), M = new THREE.Matrix4(), col = new THREE.Color();
  for (let i = 0; i < 30; i++) { car.setMatrixAt(i, M.makeTranslation(X - 1.55 + (i % 10) * 0.34, -0.57 + Math.floor(i / 10) * 1.1, -7.14)); car.setColorAt(i, col.set(tintes[Math.floor(i * 1.7) % tintes.length])); } g.add(car);
  // Faroles.
  for (const [x, y, z] of [[4.2, 3.3, 1.2], [-4.6, 4.2, -5.4]]) {
    P.rollo(m.hierro, 0.012, 7 - y, x, (y + 7) / 2 + 0.2, z, 1, 0.012, 6); P.torneado(m.laton, [[0, 0.5], [0.05, 0.46], [0.09, 0.34], [0.24, 0.24], [0.26, 0.2]], x, y, z); P.torneado(m.laton, [[0.26, -0.24], [0.22, -0.3], [0.07, -0.36], [0.03, -0.46], [0, -0.48]], x, y, z);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; P.rollo(m.laton, 0.012, 0.46, x + Math.cos(a) * 0.25, y - 0.02, z + Math.sin(a) * 0.25, 1, 0.012, 6); }
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc877").multiplyScalar(1.6) })); b.scale.y = 1.5; b.position.set(x, y - 0.04, z); g.add(b);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo("255,190,110"), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4 })); h.scale.setScalar(2.4); h.onBeforeRender = (_, __, c) => { h.material.opacity = 0.4 * Math.min(1, Math.max(0, (c.position.distanceTo(h.position) - 1.6) / 4)); }; h.position.set(x, y, z); g.add(h);
  }
  g.add(P.armar());
  // Haces de luz de las ventanas.
  const haz = lienzo(64, 256, (c) => { const q = c.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "rgba(255,214,160,.5)"); q.addColorStop(1, "rgba(255,190,130,0)"); c.fillStyle = q; c.fillRect(0, 0, 64, 256); const v = c.createLinearGradient(0, 0, 64, 0); v.addColorStop(0, "#000"); v.addColorStop(0.3, "rgba(0,0,0,0)"); v.addColorStop(0.7, "rgba(0,0,0,0)"); v.addColorStop(1, "#000"); c.fillStyle = v; c.fillRect(0, 0, 64, 256); });
  for (const z of [-2.6, 1.4]) for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 9), new THREE.MeshBasicMaterial({ map: haz, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide })); q.position.set(-3.6, 0.9, z - 0.7 + i * 0.7); q.rotation.set(0, 0, Math.PI / 3.1); q.rotateY(0.5 - i * 0.5); q.renderOrder = 6; g.add(q); }
  return g;
}
/** La ciudad vista desde la puerta: cúpulas turquesa, un minarete y la caravana que llega. */
function ciudad(c: CanvasRenderingContext2D): void {
  const q = c.createLinearGradient(0, 0, 0, 1024); q.addColorStop(0, "#3d5f8c"); q.addColorStop(0.34, "#b98a86"); q.addColorStop(0.6, "#f3b26a"); q.addColorStop(0.72, "#ffdb9a"); c.fillStyle = q; c.fillRect(0, 0, 640, 1024);
  const sol = c.createRadialGradient(410, 690, 8, 410, 690, 260); sol.addColorStop(0, "rgba(255,248,214,1)"); sol.addColorStop(0.16, "rgba(255,232,170,.8)"); sol.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = sol; c.fillRect(0, 0, 640, 1024);
  c.fillStyle = "#b98361"; c.beginPath(); c.moveTo(0, 760); for (let x = 0; x <= 640; x += 20) c.lineTo(x, 748 - Math.sin(x / 90) * 20 - Math.sin(x / 37) * 7); c.lineTo(640, 1024); c.lineTo(0, 1024); c.fill();
  const cupula = (x: number, y: number, r: number, col: string, luz: string): void => { c.fillStyle = "#9a6547"; c.fillRect(x - r, y, r * 2, 300); const b = c.createLinearGradient(x - r, 0, x + r, 0); b.addColorStop(0, col); b.addColorStop(0.72, luz); b.addColorStop(1, col); c.fillStyle = b; c.beginPath(); c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.2, y - r * 0.9, x - r * 0.3, y - r * 1.25, x, y - r * 1.65); c.bezierCurveTo(x + r * 0.3, y - r * 1.25, x + r * 1.2, y - r * 0.9, x + r, y); c.fill(); c.fillStyle = "#d9b25c"; c.fillRect(x - 2, y - r * 1.65 - 22, 4, 26); c.fillStyle = "#1f4f78"; c.fillRect(x - r, y, r * 2, 9); };
  cupula(150, 700, 84, "#1e6a78", "#5fbdb4"); cupula(300, 742, 48, "#1b5f76", "#4fa9a8"); cupula(560, 726, 60, "#1e6a78", "#58b3ac");
  c.fillStyle = "#a8704c"; c.beginPath(); c.moveTo(30, 1024); c.lineTo(38, 520); c.lineTo(66, 520); c.lineTo(74, 1024); c.fill(); c.fillStyle = "#1f6f78"; for (let y = 548; y < 760; y += 46) c.fillRect(33, y, 38, 12); c.fillStyle = "#6f4530"; c.fillRect(26, 506, 52, 16);
  c.fillStyle = "#7f5138"; for (const [x, y, w, h] of [[208, 800, 90, 200], [380, 812, 120, 200], [470, 786, 74, 220], [90, 832, 130, 180], [590, 806, 70, 200]]) { c.fillRect(x, y, w, h); c.fillStyle = "#4d2f22"; c.fillRect(x + w * 0.4, y + 24, w * 0.18, 26); c.fillStyle = "#7f5138"; }
  const s = c.createLinearGradient(0, 850, 0, 1024); s.addColorStop(0, "#c98f5c"); s.addColorStop(1, "#7d4c31"); c.fillStyle = s; c.fillRect(0, 872, 640, 152);
}
/** La seda como textura, para colgarla. */
export function deSeda(q: Tramo): THREE.Texture {
  const w = HILOS * FINURA, h = q.filas * FINURA, rgb = SEDAS.map((s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)));
  const t = lienzo(w, h, (c) => { const im = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = rgb[q.casillas[i]], k = 0.86 + 0.14 * ((i % w) & 1); im.data.set([v[0] * k, v[1] * k, v[2] * k, 255], i * 4); } c.putImageData(im, 0, 0); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function brillo(rgb: string): THREE.Texture { return lienzo(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${rgb},.9)`); q.addColorStop(0.25, `rgba(${rgb},.3)`); q.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }); }

/** Armazón fijo del telar: postes, travesaños, tabla de arnés y la máquina Jacquard arriba. */
/** Medidas del mecanismo, como en un plano: medio ancho del marco, eje del que cuelga el batán y centro del cigüeñal. */
export const MARCO = 3.26, EJE = { y: 4.24, z: -0.3 }, CIGUENAL = { y: -1, z: -2.6 };
export function armazon(m: Materiales): THREE.Group {
  const P = new Piezas(), X = MARCO, B = X - 0.15;
  for (const s of [-1, 1]) {
    // Brazo que sale del poste y carga el eje del batán en su chumacera, con su tornapunta.
    P.viga(m.nogal, 0.22, 0.22, 0.86, s * X, 4.05, -0.4); P.viga(m.ebano, 0.16, 0.78, 0.15, s * X, 3.69, -0.5, 0.87); P.viga(m.laton, 0.24, 0.04, 0.3, s * X, 4.17, EJE.z); P.rollo(m.laton, 0.09, 0.15, s * X, EJE.y, EJE.z); for (const k of [-1, 1]) P.rollo(m.hierro, 0.022, 0.05, s * X, 4.205, EJE.z + k * 0.115, 1, 0.022, 6);
    // Pedestal del cigüeñal, parado en el larguero de abajo.
    P.viga(m.nogal, 0.2, 0.24, 0.36, s * X, -1.19, CIGUENAL.z); P.rollo(m.laton, 0.105, 0.22, s * X, CIGUENAL.y, CIGUENAL.z); for (const k of [-1, 1]) P.rollo(m.hierro, 0.022, 0.05, s * X, -1.05, CIGUENAL.z + k * 0.14, 1, 0.022, 6);
    // Largueros que sostienen la tabla de arnés.
    P.viga(m.nogal, 0.2, 0.2, 2.5, s * X, Y_TABLA - 0.15, -2.2);
  }
  for (const s of [-1, 1]) {
    for (const z of [-0.95, -3.5]) {
      P.viga(m.nogal, 0.34, 7, 0.34, s * X, SUELO + 3.5, z); P.viga(m.nogal, 0.5, 0.3, 0.5, s * X, SUELO + 0.15, z); P.viga(m.nogal, 0.46, 0.1, 0.46, s * X, SUELO + 0.36, z);
      for (const y of [0.42, 3.55]) P.viga(m.ebano, 0.42, 0.09, 0.42, s * X, y, z);
      P.torneado(m.laton, [[0, 0.2], [0.05, 0.18], [0.09, 0.1], [0.06, 0.03], [0.1, 0]], s * X, 4.79, z);
    }
    P.viga(m.nogal, 0.26, 0.42, 6.9, s * X, -0.34, -1.35); P.viga(m.nogal, 0.24, 0.3, 6.6, s * X, SUELO + 0.75, -1.35); P.viga(m.nogal, 0.24, 0.34, 2.9, s * X, 4.05, -2.2);
    P.viga(m.nogal, 0.34, 2.25, 0.34, s * X, SUELO + 1.1, 1.95); P.viga(m.nogal, 0.5, 0.3, 0.5, s * X, SUELO + 0.15, 1.95); P.torneado(m.laton, [[0, 0.24], [0.06, 0.22], [0.11, 0.12], [0.07, 0.04], [0.13, 0]], s * X, 0.06, 1.95);
    P.viga(m.nogal, 0.34, 2.4, 0.34, s * X, SUELO + 1.2, -4.6);
    // Ménsulas talladas.
    for (const [z, d] of [[-0.95, 1], [-3.5, -1]]) P.viga(m.ebano, 0.2, 0.9, 0.16, s * X, 3.57, z - d * 0.36, -d * 0.75);
  }
  // Enjulios: el antepecho, el rodillo de la tela y el de la urdimbre.
  P.viga(m.nogal, X * 2, 0.3, 0.3, 0, -0.22, 2.06, 0, 0, 0, 0.1); P.viga(m.nogal, X * 2, 0.26, 0.22, 0, SUELO + 0.72, 1.95); P.viga(m.nogal, X * 2, 0.4, 0.26, 0, 4.05, -0.95); P.viga(m.nogal, X * 2, 0.4, 0.26, 0, 4.05, -3.5); P.viga(m.ebano, X * 2 + 0.7, 0.14, 3.3, 0, 4.34, -2.2); P.viga(m.nogal, X * 2 + 0.46, 0.12, 3.05, 0, 4.47, -2.2);
  P.rollo(m.nogal, 0.14, X * 2, 0, -0.1, Z_ATRAS); P.rollo(m.pino, 0.52, ANCHO + 0.1, 0, -1.1, -4.55); for (const s of [-1, 1]) P.rollo(m.nogal, 0.78, 0.1, s * (ANCHO / 2 + 0.12), -1.1, -4.55, 0, 0.78, 40);
  // La urdimbre baja por detrás y espera enrollada: miles de hilos, aquí uno por cada hilo del telar.
  const hebra = (repite: number, w: number, alfa: boolean): THREE.MeshStandardMaterial => { const t = lienzo(w, 8, (c) => { c.clearRect(0, 0, w, 8); for (let x = 0; x < w; x += 8) { const k = 0.82 + azar() * 0.18, q = c.createLinearGradient(x, 0, x + 8, 0); q.addColorStop(0, alfa ? "rgba(60,38,20,0)" : "#4a3220"); q.addColorStop(0.3, `rgb(${232 * k},${206 * k},${160 * k})`); q.addColorStop(0.62, `rgb(${190 * k},${150 * k},${100 * k})`); q.addColorStop(1, alfa ? "rgba(60,38,20,0)" : "#4a3220"); c.fillStyle = q; c.fillRect(x, 0, 8, 8); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.x = repite; return new THREE.MeshStandardMaterial({ map: t, color: "#ffe3ba", roughness: 0.55, side: alfa ? THREE.DoubleSide : THREE.FrontSide, alphaTest: alfa ? 0.45 : 0 }); };
  const rollo = new THREE.CylinderGeometry(0.64, 0.64, ANCHO, 56, 1, true); { const uv = rollo.attributes.uv, p = rollo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getY(i) / ANCHO + 0.5, 0.5); } const ur = new THREE.Mesh(rollo, hebra(6, 512, false)); ur.rotation.z = Math.PI / 2; ur.position.set(0, -1.1, -4.55); ur.castShadow = ur.receiveShadow = true;
  const baja = new THREE.PlaneGeometry(ANCHO, 1, 1, 6), bp = baja.attributes.position, curvaB = [[0.04, -4.4], [0.0, -4.5], [-0.1, -4.545], [-0.35, -4.72], [-0.6, -4.92], [-0.85, -5.1], [-1.1, -5.19]]; for (let i = 0; i < bp.count; i++) { const [y, z] = curvaB[Math.floor(i / 2)]; bp.setY(i, y); bp.setZ(i, z); } baja.computeVertexNormals(); const bm = new THREE.Mesh(baja, hebra(6, 512, true)); bm.castShadow = true;
  // Tabla de arnés, por donde baja un cordón para cada hilo.
  P.viga(m.ebano, B * 2 + 0.3, 0.1, 0.62, 0, Y_TABLA, Z_MALLAS); for (const s of [-1, 1]) P.viga(m.laton, 0.06, 0.16, 0.66, s * (B + 0.1), Y_TABLA, Z_MALLAS);
  // Máquina Jacquard.
  const Y = 5.2;
  for (const s of [-1, 1]) for (const z of [-1.25, -2.9]) P.viga(m.nogal, 0.2, 1.7, 0.2, s * 1.5, Y + 0.15, z); P.viga(m.nogal, 3.4, 0.22, 2, 0, Y + 1.08, -2.08); P.viga(m.ebano, 3.6, 0.1, 2.2, 0, Y + 1.24, -2.08); P.viga(m.nogal, 2.9, 1.5, 0.1, 0, Y + 0.1, -2.95); for (const s of [-1, 1]) { P.viga(m.nogal, 0.08, 1.5, 1.5, s * 1.5, Y + 0.1, -2.08); P.viga(m.laton, 0.05, 1.3, 0.03, s * 0.72, Y + 0.1, -3.01); } for (const y of [Y - 0.5, Y + 0.7]) P.viga(m.ebano, 2.9, 0.12, 0.05, 0, y, -3.01);
  for (let i = 0; i < 48; i++) for (let j = 0; j < 4; j++) P.rollo(m.laton, 0.011, 1.2, -1.29 + i * 0.055, Y + 0.05, -1.66 - j * 0.22, 1, 0.011, 5);
  for (const y of [Y - 0.3, Y + 0.45]) P.viga(m.laton, 2.86, 0.06, 0.06, 0, y, -1.5);
  P.rollo(m.nogal, 0.2, 2.3, 0, Y + 0.02, -1.12); for (const s of [-1, 1]) { P.rollo(m.laton, 0.28, 0.05, s * 1.17, Y + 0.02, -1.12); P.viga(m.hierro, 0.05, 0.5, 0.08, s * 1.28, Y + 0.02, -1.18); }
  // Ruedas y varillaje del costado.
  for (const s of [-1, 1]) { P.poner(m.laton, engrane(0.52, 30, 0.07), s * 1.72, Y + 0.25, -1.9, 0, Math.PI / 2); P.poner(m.laton, engrane(0.27, 16, 0.07, 5), s * 1.72, Y - 0.3, -1.38, 0, Math.PI / 2); P.rollo(m.hierro, 0.022, 5.6, s * 2.3, 1.75, -1.55, 1, 0.022, 8); P.viga(m.hierro, 0.76, 0.05, 0.08, s * 2.0, Y - 0.55, -1.55); }
  P.poner(m.laton, engrane(0.42, 36, 0.06), X + 0.24, -0.5, 1.5, 0, Math.PI / 2); P.poner(m.laton, engrane(0.2, 18, 0.06, 5), X + 0.24, -0.02, 1.14, 0, Math.PI / 2);
  const g = P.armar(); g.add(ur, bm); g.userData.cajas = P.cajas; return g;
}
