// stone.ts — Los tres mundos minerales: el lago helado del piano, la catedral abierta del coro y el
// cañón del cello.

import * as THREE from "three";
import { motes } from "../art/fields";
import { conifer, needleTexture, plantMaterial, rockModel } from "../art/flora";
import { groundMaterial } from "../art/ground";
import { archPath, box, extrude, fuse, lump, makeRng, painted, rod, scatter, tint, tube, wobble, type Placement } from "../art/kit";
import { surface } from "../art/surfaces";
import { lampPost, overhead, SkyStrings, wallPart, type Scenery } from "./common";
import { path, terrain } from "./garden";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// --- Piano: el lago helado ---------------------------------------------------------------

export function lake(): Scenery {
  const root = new THREE.Group();
  const shore = (x: number, z: number) => {
    const out = Math.max(0, Math.abs(x) - 27) + Math.max(0, -z - 96) + Math.max(0, z - 82);
    return -0.35 + Math.min(1, out / 9) * (1.4 + wobble(x * 0.08, 0, z * 0.07)) + Math.max(0, out - 6) * 0.13 + Math.min(1, out / 34) * 4 * wobble(x * 0.028, 2, z * 0.03);
  };
  root.add(path(groundMaterial("ice"), 62, -104, 90), terrain(groundMaterial("snow"), shore));
  const fir = conifer(12, 13, 5.6, "nevado"), rng = makeRng(31), firs: Placement[] = [];
  while (firs.length < 150) {
    const x = (rng() * 2 - 1) * 110, z = -170 + rng() * 270;
    if (Math.abs(x) < 33 && z > -104 && z < 88) continue;
    firs.push({ x, z, y: shore(x, z) - 0.2, ry: rng() * 6, s: 0.6 + rng() * 0.8, shade: 0.75 + rng() * 0.35 });
  }
  root.add(scatter(fir.leaf!, plantMaterial({ map: needleTexture(165, 20, 0.6), wind: 0.3, translucency: 0.25 }), firs), scatter(fir.wood!, painted(0.95), firs));

  // Témpanos en la orilla: cristales de hielo con luz por dentro.
  const iceMat = surface(painted(0.16, 0, { emissive: new THREE.Color("#2b7fb0"), emissiveIntensity: 0.1 }), "paint", { scale: 0.5, world: true, rim: 0.7 });
  const shard = fuse([[0, 0, 1, 3.4, 0], [0.8, 0.3, 0.62, 2.3, 0.3], [-0.7, 0.4, 0.55, 1.8, -0.35], [0.1, -0.8, 0.5, 1.5, 0.2]].map(([x, z, r, h, lean]) => tint(new THREE.CylinderGeometry(r * 0.12, r, h, 6, 1).translate(0, h / 2 - 0.2, 0).rotateZ(-lean).rotateY(x * 3).translate(x, 0, z), "#a8d4ea", (p) => 0.55 + 0.5 * Math.min(1, p.y / 3))));
  const shards: Placement[] = Array.from({ length: 40 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (23.5 + rng() * 6), z: 66 - i * 3.9 + rng() * 2, ry: rng() * 6, s: 0.55 + rng() * 0.95 }));
  root.add(scatter(shard, iceMat, shards, true));

  // El arpa del piano: curva de laca negra y un abanico de cuerdas que no llega a tapar el rosetón.
  const lacquer = painted(0.12, 0.1);
  const outline = [V(-10.6, -1, 0), V(-10.6, 8, 0), V(-10.2, 17, 0), V(-6.4, 20.4, 0), V(-1.4, 18.6, 0), V(2.4, 14.4, 0), V(6.8, 12.4, 0), V(10.4, 9, 0), V(10.8, 3, 0), V(10.6, -1, 0)];
  const curve = new THREE.CatmullRomCurve3(outline);
  const harp = [tint(new THREE.TubeGeometry(curve, 140, 0.34, 10), "#0c0e14"), tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outline.map((p) => p.clone().setZ(0.36))), 140, 0.06, 6), "#d9b061")];
  harp.push(tint(new THREE.TorusGeometry(5.6, 0.22, 10, 90).translate(0, 6.4, 0), "#0c0e14"), tint(new THREE.TorusGeometry(5.6, 0.05, 6, 90).translate(0, 6.4, 0.22), "#d9b061"));
  const harpMesh = new THREE.Mesh(fuse(harp), lacquer); harpMesh.position.z = -72; harpMesh.castShadow = true;
  root.add(harpMesh);
  // Cuerdas verticales: del borde de la tapa al hielo, interrumpidas por el aro del rosetón.
  const wires: THREE.Vector3[][] = [];
  for (let i = 0; i < 25; i++) {
    const x = -9.8 + i * (19.6 / 24); let top = 0;
    for (let k = 0; k <= 200; k++) { const p = curve.getPoint(k / 200); if (Math.abs(p.x - x) < 0.35) top = Math.max(top, p.y); }
    const inside = Math.abs(x) < 5.6, low = inside ? 6.4 + Math.sqrt(5.6 ** 2 - x * x) : 0;
    if (top > low + 0.4) wires.push([V(x, low, -72), V(x, (low + top) / 2, -72), V(x, top, -72)]);
  }
  const strings = new SkyStrings(wires, "#cfe0f0", 0.042);
  root.add(strings.root);

  root.add(motes({ count: 420, size: 48, colors: ["#e8f3ff", "#cfe4fa"], scale: 0.1, opacity: 0.85, drift: [0.5, -0.9, 0.25], wander: 0.7, additive: false }));

  // Muro de bloques de hielo con nieve encima. Postes de laca negra: las teclas del laberinto.
  const blocks = (L: number) => {
    const r = makeRng(Math.round(L * 10) + 5), parts: THREE.BufferGeometry[] = []; let x = -L / 2;
    while (x < L / 2 - 0.05) {
      const w = Math.min(0.85 + r() * 0.5, L / 2 - x), h = 1.12 + r() * 0.3, tone = 0.8 + r() * 0.35, tilt = (r() - 0.5) * 0.05;
      parts.push(tint(lump(w * 0.97, h, 0.56 + r() * 0.1, [1, 3, 1], (p) => { p.x *= 1 - 0.05 * (p.y / h); p.z *= 1 - 0.14 * (p.y / h) + 0.04 * Math.sin(p.y * 5 + x); }).rotateY(tilt).translate(x + w / 2, 0, 0), "#7fbcdc", (p) => tone * (0.42 + 0.62 * Math.min(1, p.y / 1.2))));
      x += w;
    }
    return fuse(parts);
  };
  const snowcap = (L: number) => tint(lump(L, 0.26, 0.7, [18, 2, 3], (p) => { const e = 1 - (Math.abs(p.z) / 0.35) ** 3 * 0.5; p.y = p.y * e * (0.8 + 0.4 * wobble(p.x * 2.1, 0, p.z)) + 1.2 + 0.05 * Math.sin(p.x * 2.4); }), "#dfeaf6");
  const key = fuse([tint(box(0.5, 1.72, 0.5, 0, 0.86, 0), "#0b0d13"), tint(box(0.53, 0.05, 0.53, 0, 1.5, 0), "#d9b061"), tint(lump(0.58, 0.2, 0.58, [3, 2, 3], (p) => { p.y *= 1 - 1.4 * (p.x * p.x + p.z * p.z); }).translate(0, 1.7, 0), "#dfeaf6")]);
  return {
    root, accent: "#9fe0ff", portalY: 6.4,
    walls: { parts: [wallPart(blocks, iceMat), wallPart(snowcap, painted(0.85))], posts: [{ geometry: key, material: lacquer }] },
    lamp: { geometry: lampPost("#10131b", 2.9, 0.22), material: painted(0.25, 0.5), y: 2.9, radius: 0.19 },
    update: (t, d) => strings.update(t, d), pulse: () => strings.pulse(),
  };
}

// --- Coro: la catedral abierta -----------------------------------------------------------

export function cathedral(): Scenery {
  const root = new THREE.Group();
  const marble = groundMaterial("marble");
  root.add(path(marble, 54, -84, 72));
  const stone = surface(painted(0.78), "paint", { scale: 0.4, world: true, rim: 0.25 });
  const slab = new THREE.Mesh(fuse([tint(box(55, 1.6, 157, 0, -0.85, -6), "#b3a090"), tint(box(51, 3.4, 152, 0, -3.2, -6), "#94847a"), tint(box(44, 7, 140, 0, -8, -6), "#7c6e6a")]), stone);
  root.add(slab);

  // Un tramo de nave: pilar fasciculado, ojiva calada y pináculo. El techo se perdió: queda el cielo.
  const bay = 11.4, parts: THREE.BufferGeometry[] = [];
  // Arco principal abierto por abajo: se dibuja como contorno, no como hueco.
  const span = new THREE.Shape(); const half = 4.5;
  span.moveTo(-bay / 2, 8.4); span.lineTo(-half, 8.4); span.absarc(half, 8.4, half * 2, Math.PI, Math.PI * 2 / 3, true); span.absarc(-half, 8.4, half * 2, Math.PI / 3, 0, true);
  span.lineTo(bay / 2, 8.4); span.lineTo(bay / 2, 19.4); span.lineTo(-bay / 2, 19.4); span.closePath();
  for (const cx of [-3.7, 3.7]) { const q = new THREE.Path(); q.absarc(cx, 16.6, 1.15, 0, Math.PI * 2, true); span.holes.push(q); }
  parts.push(tint(extrude(span, 0.9, 16, 0.08), "#dccbb9", (p) => 0.82 + 0.18 * Math.min(1, (p.y - 8) / 10)));
  for (const r of [0, 0.36]) {
    const rib = Array.from({ length: 21 }, (_, i) => { const t = i / 20, left = t < 0.5, u = left ? t * 2 : 2 - t * 2, a = Math.PI - u * Math.PI / 3, R = half * 2 - 0.16 - r; const x = half + Math.cos(a) * R; return V(left ? x : -x, 8.4 + Math.sin(a) * R, 0.52 - r * 0.9); });
    parts.push(tint(tube(rib, 0.13, 60, 6), "#efe2d2"));
  }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; parts.push(tint(rod(0.24, 0.22, 8, -bay / 2 + Math.cos(a) * 0.72, 0.5, Math.sin(a) * 0.72, 8), i % 2 ? "#e6d7c6" : "#cdbcaa")); }
  parts.push(tint(rod(0.72, 0.68, 8.2, -bay / 2, 0.4, 0, 12), "#bcaa9a"), tint(rod(1.35, 1.1, 0.6, -bay / 2, 0, 0, 8), "#cbbbab"), tint(rod(0.95, 1.3, 0.6, -bay / 2, 8.2, 0, 8), "#e6d7c6"));
  parts.push(tint(rod(0.55, 0.5, 3, -bay / 2, 19.2, 0, 8), "#d8c8b6"), tint(new THREE.ConeGeometry(0.72, 3.6, 8).translate(-bay / 2, 24, 0), "#e8dac9"), tint(box(bay, 0.4, 1.3, 0, 19.5, 0), "#e8dac9"));
  const nave = fuse(parts), spots: Placement[] = [];
  for (let i = 0; i < 13; i++) { const z = -72 + i * bay; spots.push({ x: -23.4, z, ry: Math.PI / 2 }, { x: 23.4, z, ry: -Math.PI / 2 }); }
  root.add(scatter(nave, stone, spots, true));
  // Nervios de la bóveda perdida: finos, uno sí y uno no, enmarcan el rosetón en fuga.
  const ribs: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const z = -66.3 + i * bay * 2, W = 22.6, R = W * 1.36, cx = R - W, top = Math.acos(cx / R);
    for (const side of [-1, 1]) ribs.push(tint(tube(Array.from({ length: 16 }, (_, k) => { const a = (k / 15) * top; return V(side * (Math.cos(a) * R - cx), 19 + Math.sin(a) * R * 0.62, z); }), 0.27, 36, 6), "#dccbb9"));
  }
  const ribMesh = new THREE.Mesh(fuse(ribs), stone); ribMesh.castShadow = true;
  root.add(ribMesh);

  // Fachada del rosetón: gablete con tracería.
  const front = new THREE.Shape([V(-11.6, 0), V(11.6, 0), V(11.6, 14.5), V(0, 24), V(-11.6, 14.5)].map((p) => new THREE.Vector2(p.x, p.y)));
  const eye = new THREE.Path(); eye.absarc(0, 6.6, 5.7, 0, Math.PI * 2, true); front.holes.push(eye);
  const small = new THREE.Path(); small.absarc(0, 16.6, 1.7, 0, Math.PI * 2, true); front.holes.push(small);
  for (const cx of [-9.4, -7.5, 7.5, 9.4]) { const p = new THREE.Path(); archPath(p, cx, Math.abs(cx) > 8 ? 1.4 : 12.2, 0.62, Math.abs(cx) > 8 ? 9 : 13.4, "pointed"); front.holes.push(p); }
  const facade = [tint(extrude(front, 1.3, 40, 0.1), "#dccbb9", (p) => 0.8 + 0.2 * Math.min(1, p.y / 12))];
  for (let i = 0; i < 3; i++) facade.push(tint(new THREE.TorusGeometry(5.75 + i * 0.42, 0.13, 8, 90).translate(0, 6.6, 0.75 - i * 0.05), i % 2 ? "#cbb9a6" : "#f0e4d5"));
  for (const x of [-12.2, 12.2]) facade.push(tint(rod(1.1, 0.95, 17, x, 0, 0, 8), "#d8c8b6"), tint(new THREE.ConeGeometry(1.25, 6.4, 8).translate(x, 20.2, 0), "#e8dac9"));
  const face = new THREE.Mesh(fuse(facade), stone); face.position.z = -72.4; face.castShadow = true;
  root.add(face);

  root.add(motes({ count: 200, size: 60, colors: ["#fff0d8", "#ffdcb8"], scale: 0.07, opacity: 0.7, wander: 1.6, drift: [0.15, 0.08, 0], gain: 1.3 }));
  root.add(motes({ count: 22, size: 150, colors: ["#ffe3d6"], scale: 34, opacity: 0.1, drift: [1, 0, 0.2], band: [-9, -3], additive: false, far: true }));

  // Antepecho calado: ojivas pequeñas entre zócalo y pasamanos.
  const parapet = (L: number) => {
    const s = new THREE.Shape([new THREE.Vector2(-L / 2, 0.2), new THREE.Vector2(L / 2, 0.2), new THREE.Vector2(L / 2, 1.34), new THREE.Vector2(-L / 2, 1.34)]);
    const n = 7, w = (L - 0.5) / n;
    for (let i = 0; i < n; i++) { const p = new THREE.Path(); archPath(p, -L / 2 + 0.25 + (i + 0.5) * w, 0.32, w * 0.36, 0.72, "pointed"); s.holes.push(p); }
    return fuse([tint(extrude(s, 0.24, 6), "#d9c9b8", (p) => 0.68 + 0.32 * p.y / 1.3), tint(box(L, 0.24, 0.5, 0, 0.12, 0), "#b9a898"), tint(box(L, 0.16, 0.48, 0, 1.4, 0), "#f0e4d5"), tint(box(L, 0.035, 0.5, 0, 1.3, 0), "#c08f3e")]);
  };
  const pinnacle = fuse([tint(rod(0.36, 0.36, 0.3, 0, 0, 0, 8), "#b9a898"), tint(rod(0.27, 0.25, 1.4, 0, 0.2, 0, 8), "#d9c9b8"), tint(rod(0.34, 0.34, 0.12, 0, 1.5, 0, 8), "#f0e4d5"), tint(new THREE.ConeGeometry(0.25, 0.62, 8).translate(0, 1.93, 0), "#e8dac9"), tint(new THREE.SphereGeometry(0.075, 8, 6).translate(0, 2.27, 0), "#c08f3e")]);
  return {
    root, accent: "#ffd08a", portalY: 6.6,
    walls: { parts: [wallPart(parapet, stone)], posts: [{ geometry: pinnacle, material: stone }] },
    lamp: { geometry: lampPost("#9a743a", 2.9, 0.2), material: painted(0.3, 0.9), y: 2.9, radius: 0.17 },
  };
}

// --- Cello: el cañón ---------------------------------------------------------------------

/** La roca se pinta en el shader («strata»); los vértices solo llevan la sombra hacia el suelo. */
const layer = (g: THREE.BufferGeometry, dim: (p: THREE.Vector3) => number = () => 1) => tint(g, "#ffffff", dim);

export function canyon(): Scenery {
  const root = new THREE.Group();
  root.add(path(groundMaterial("sand"), 130, -130, 110));
  const rock = surface(painted(0.9), "strata", { scale: 0.13, world: true, topAmount: 0.62 });
  /** Cuánto sale la roca a esa altura: repisas duras y gargantas blandas, con caderas como las del cello. */
  const profile = (y: number, z: number) => {
    const h = y + 1.6 * wobble(0, 0.4, z * 0.045);
    return 1.7 * Math.sin(h * 0.62) + 0.7 * Math.sin(h * 1.55 + 1) + y * 0.1 + 5.5 * Math.sin(z * 0.075 + 0.6) * Math.min(1, y / 16) + 2.4 * wobble(z * 0.11, y * 0.05, 1.4);
  };
  for (const side of [-1, 1]) {
    const g = new THREE.PlaneGeometry(210, 40, 190, 56), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const z = a.getX(i) - 12, v = (a.getY(i) + 20) / 40, crest = 27 + 9 * wobble(z * 0.06, side, 0.3) + side * 2, y = v * crest - 0.6;
      a.setXYZ(i, side * Math.max(22.6, 27.5 + profile(y, z + side * 40) + (v > 0.97 ? 7 : 0)), y, z);
    }
    g.computeVertexNormals();
    // La normal debe mirar al camino.
    const n = g.attributes.normal;
    if (n.getX(3000) * side > 0) { for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); g.index!.array.reverse(); }
    const mesh = new THREE.Mesh(layer(g, (p) => 0.62 + 0.38 * Math.min(1, p.y / 9)), rock);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }
  // Pared del fondo: el rosetón entre dos efes por las que entra la luz.
  const front = new THREE.Shape(); front.moveTo(-34, -1);
  front.lineTo(34, -1); for (let i = 0; i <= 24; i++) { const x = 34 - i * (68 / 24); front.lineTo(x, 21 + 5.5 * Math.cos(x * 0.13) + 1.1 * Math.sin(x * 0.7)); } front.closePath();
  const eye = new THREE.Path(); eye.absarc(0, 6.4, 5.6, 0, Math.PI * 2, true); front.holes.push(eye);
  for (const side of [-1, 1]) {
    const f = new THREE.Path(), cx = side * 10.6, ctr = new THREE.CatmullRomCurve3([V(-1.5, 3.4), V(-0.95, 2.5), V(-0.5, 4.2), V(-0.12, 8), V(0.12, 9.4), V(0.5, 13.2), V(0.95, 14.9), V(1.5, 14)]);
    const L: [number, number][] = [], R: [number, number][] = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40, p = ctr.getPoint(t), d = ctr.getTangent(t), w = 0.16 + 0.36 * Math.sin(t * Math.PI) ** 1.4; L.push([cx + side * (p.x - d.y * w), p.y - 1]); R.push([cx + side * (p.x + d.y * w), p.y - 1]); }
    f.setFromPoints([...L, ...R.reverse()].map(([x, y]) => new THREE.Vector2(x, y))); f.closePath(); front.holes.push(f);
    for (const [ox, oy] of [[-1.95, 3.4], [1.95, 12]]) { const c = new THREE.Path(); c.absarc(cx + side * ox, oy, 0.5, 0, Math.PI * 2, true); front.holes.push(c); }
  }
  const back = new THREE.Mesh(layer(extrude(front, 2.4, 34), (p) => 0.7 + 0.3 * Math.min(1, p.y / 10)), rock); back.position.z = -73.6; back.castShadow = true;
  // La luz solo entra por las efes: detrás del rosetón queda en sombra.
  const glow = scatter(new THREE.PlaneGeometry(7, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc78a").multiplyScalar(0.9) }), [-1, 1].map((side) => ({ x: side * 10.6, y: 7.6, z: -75.2 })));
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ color: "#1d0d08" })); shade.position.set(0, 6.4, -75.1);
  root.add(back, glow, shade);
  const rng = makeRng(12), rocks: Placement[] = Array.from({ length: 46 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (21.4 + rng() * 2.4), z: 66 - rng() * 138, ry: rng() * 6, s: 0.35 + rng() ** 2 * 1.5, y: -0.1 }));
  root.add(scatter(layer(rockModel(15)), rock, rocks, true));

  const strings = new SkyStrings(overhead(4, 12, 13.2, 17), "#ffd9a0", 0.05);
  root.add(strings.root);
  root.add(motes({ count: 170, size: 56, colors: ["#ffdcae", "#ffc88a"], scale: 0.07, opacity: 0.6, wander: 1.2, drift: [0.5, 0.04, 0.3], gain: 1.1 }));

  // Muro de estratos: capas duras que sobresalen, vetadas como la madera.
  const ledge = (L: number) => layer(lump(L, 1.5, 0.66, [20, 12, 2], (p) => {
    const y = p.y, out = 0.05 * Math.sin(y * 8.4 + 0.5 * Math.sin(p.x * 1.3)) + 0.035 * Math.sin(y * 19 + p.x) + 0.05 * wobble(p.x * 1.6, y, 0.2) - 0.05 * (y / 1.5);
    p.z += Math.sign(p.z) * out; if (y > 1.4) p.y += 0.07 * Math.sin(p.x * 2.2) + 0.05 * Math.sin(p.x * 5.1);
  }), (p) => 0.6 + 0.4 * Math.min(1, p.y / 1.1));
  const hoodoo = layer(new THREE.LatheGeometry([[0, 0], [0.46, 0], [0.4, 0.3], [0.43, 0.5], [0.31, 0.75], [0.35, 0.95], [0.27, 1.25], [0.3, 1.4], [0.46, 1.52], [0.42, 1.74], [0.2, 1.86], [0, 1.88]].map(([x, y]) => new THREE.Vector2(x, y)), 12), (p) => 0.6 + 0.4 * Math.min(1, p.y / 1.1));
  const small = surface(painted(0.9), "strata", { scale: 0.4, world: true, topAmount: 4.2 });
  return {
    root, accent: "#ffc27a", portalY: 6.4,
    walls: { parts: [wallPart(ledge, small)], posts: [{ geometry: hoodoo, material: small, spin: true }] },
    lamp: { geometry: lampPost("#4a2a1a", 2.8, 0.22), material: painted(0.5, 0.4), y: 2.8, radius: 0.18 },
    update: (t, d) => strings.update(t, d), pulse: () => strings.pulse(),
  };
}
