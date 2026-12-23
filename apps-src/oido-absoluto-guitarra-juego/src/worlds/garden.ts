// garden.ts — Los tres mundos con vegetación: el patio de la guitarra, el bosque del corno y el
// cañaveral del fagot.

import * as THREE from "three";
import { motes } from "../art/fields";
import { Builder, broadleaf, conifer, crossGeometry, hsl, leafTexture, needleTexture, paint, plantMaterial, randomDir, rockModel } from "../art/flora";
import { groundMaterial } from "../art/ground";
import { box, extrude, fuse, lump, makeRng, painted, rod, scatter, tint, tube, wobble, type Placement } from "../art/kit";
import { surface } from "../art/surfaces";
import { lampPost, overhead, SkyStrings, wallPart, type Scenery } from "./common";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Suelo del camino: del rosetón a la espalda del robot. */
export function path(material: THREE.Material, width: number, north = -92, south = 74): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, south - north).rotateX(-Math.PI / 2).translate(0, 0, (south + north) / 2), material);
  mesh.receiveShadow = true;
  return mesh;
}

/** Terreno alrededor del camino: plano dentro de `flat`, y después sube según `height`. */
export function terrain(material: THREE.Material, height: (x: number, z: number) => number, size = 420, seg = 110): THREE.Mesh {
  const g = new THREE.PlaneGeometry(size, size, seg, seg).rotateX(-Math.PI / 2), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) a.setY(i, height(a.getX(i), a.getZ(i)));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, material);
  mesh.receiveShadow = true;
  return mesh;
}

/** Siembra a los lados del camino sin invadirlo. */
function sow(count: number, seed: number, o: { inner: number; outer: number; north?: number; south?: number; s: [number, number]; y?: (x: number, z: number) => number; endGap?: number }): Placement[] {
  const rng = makeRng(seed), out: Placement[] = [], north = o.north ?? -150, south = o.south ?? 110;
  for (let guard = 0; out.length < count && guard < count * 20; guard++) {
    const x = (rng() < 0.5 ? -1 : 1) * (rng() ** 1.4) * o.outer, z = north + rng() * (south - north);
    if (Math.abs(x) < o.inner && z > -(o.endGap ?? 86) && z < 78) continue;
    out.push({ x, z, y: (o.y?.(x, z) ?? 0) - 0.1, ry: rng() * 6.28, s: o.s[0] + rng() * (o.s[1] - o.s[0]), shade: 0.72 + rng() * 0.4 });
  }
  return out;
}

// --- Guitarra: el patio ------------------------------------------------------------------

export function patio(): Scenery {
  const root = new THREE.Group();
  root.add(path(groundMaterial("patio"), 60));
  const plaster = surface(painted(0.86), "paint", { scale: 0.3, world: true });
  const stone = surface(painted(0.6), "stone", { scale: 0.4, world: true });

  // Galería de arcos de herradura: columnas finas, dovelas bicolores y alero de teja.
  const bay = 7.2, H = 9.4;
  // El intradós baja más de medio círculo: se dibuja como contorno, no como hueco.
  const shape = new THREE.Shape(), over = 0.28;
  shape.moveTo(-bay / 2, 4.6); shape.lineTo(-Math.cos(over) * 2.72, 4.6);
  shape.absarc(0, 5.35, 2.72, Math.PI + over, -over, true);
  shape.lineTo(bay / 2, 4.6); shape.lineTo(bay / 2, H); shape.lineTo(-bay / 2, H); shape.closePath();
  const front = tint(extrude(shape, 0.7, 20), "#c7a78c", (p) => (p.y < 4.7 ? 0.7 : 0.82 + 0.18 * Math.min(1, (p.y - 4.6) / 3)));
  const bayParts: THREE.BufferGeometry[] = [front];
  for (let i = 0; i <= 14; i++) {
    const a = -0.28 + (i / 14) * (Math.PI + 0.56);
    bayParts.push(tint(box(0.62, 0.5, 0.86).rotateZ(a).translate(Math.cos(a) * 2.98, 5.35 + Math.sin(a) * 2.98, 0), i % 2 ? "#a5472a" : "#e0cdb0"));
  }
  for (const dx of [-0.42, 0.42]) bayParts.push(tint(rod(0.19, 0.17, 4.1, -bay / 2 + dx, 0.2, 0, 12), "#d8cbbd"), tint(box(0.5, 0.45, 0.62, -bay / 2 + dx, 4.4, 0), "#bfa88e"), tint(box(0.52, 0.24, 0.6, -bay / 2 + dx, 0.12, 0), "#8d7a68"));
  bayParts.push(tint(box(bay, 0.22, 1.15, 0, H + 0.1, 0), "#8b5a3c"), tint(box(bay, 0.9, 0.12, 0, 8.55, 0.38), "#1c4470"));
  bayParts.push(tint(box(bay, 0.14, 2.6).rotateX(0.42).translate(0, H + 0.72, -0.35), "#74381f"));
  for (let i = 0; i < 12; i++) bayParts.push(tint(new THREE.CylinderGeometry(0.2, 0.2, 2.6, 7, 1).rotateZ(-Math.PI / 2).rotateY(-Math.PI / 2).rotateX(0.42).translate(-bay / 2 + (i + 0.5) * (bay / 12), H + 0.72, -0.35), i % 3 ? "#8a452c" : "#a1583a"));
  const bayGeometry = fuse(bayParts);
  const bays: Placement[] = [];
  for (let i = 0; i < 21; i++) { const z = -80 + i * bay; bays.push({ x: -25, z, ry: Math.PI / 2 }, { x: 25, z, ry: -Math.PI / 2 }); }
  for (let i = -3; i <= 3; i++) { bays.push({ x: i * bay, z: 71, ry: Math.PI }); if (Math.abs(i) > 1) bays.push({ x: i * bay, z: -82 }); }
  root.add(scatter(bayGeometry, plaster, bays, true));
  // Muro del fondo de la galería, cálido por dentro.
  const inner = new THREE.MeshBasicMaterial({ vertexColors: true });
  for (const side of [-1, 1]) {
    const back = new THREE.PlaneGeometry(151, 9.4, 210, 12).rotateY(side * -Math.PI / 2).translate(side * 30, 4.7, -8);
    root.add(new THREE.Mesh(tint(back, "#7a3d1c", (p) => {
      const near = (((p.z + 80 + bay / 2) % (bay * 2)) + bay * 2) % (bay * 2) - bay; // un farol cada dos arcos
      return (0.05 + 0.75 * Math.exp(-(near * near * 0.12 + (p.y - 4.2) ** 2 * 0.1))) * (p.y < 1.3 ? 0.55 : 1);
    }), inner));
  }
  const sconce = scatter(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffb45e").multiplyScalar(2.2) }), Array.from({ length: 22 }, (_, i) => ({ x: i % 2 ? 29.5 : -29.5, y: 4.3, z: -80 + bay / 2 + Math.floor(i / 2) * bay * 2 })));
  root.add(sconce);

  // Portada del rosetón: gran arco con alfiz de azulejo.
  const gate = new THREE.Shape([V(-11.2, 0), V(11.2, 0), V(11.2, 16), V(-11.2, 16)].map((p) => new THREE.Vector2(p.x, p.y)));
  const eye = new THREE.Path(); eye.absarc(0, 6.2, 5.55, 0, Math.PI * 2, true); gate.holes.push(eye);
  const gateParts = [tint(extrude(gate, 1.4, 40), "#c09a7c", (p) => 0.7 + 0.3 * Math.min(1, p.y / 9))];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    gateParts.push(tint(box(0.72, 0.72, 1.75).rotateZ(a).translate(Math.cos(a) * 5.95, 6.2 + Math.sin(a) * 5.95, 0), i % 2 ? "#a5472a" : "#e2d0b4"));
  }
  gateParts.push(tint(box(20.6, 0.9, 0.3, 0, 14.4, 0.75), "#1b4a7a"), tint(box(0.8, 13.4, 0.3, -9.9, 7.5, 0.75), "#1b4a7a"), tint(box(0.8, 13.4, 0.3, 9.9, 7.5, 0.75), "#1b4a7a"), tint(box(23.4, 0.5, 2.3, 0, 16.2, 0), "#8b5a3c"));
  const gateMesh = new THREE.Mesh(fuse(gateParts), plaster); gateMesh.position.z = -72.6; gateMesh.castShadow = true;
  const dusk = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: "#0d1024" })); dusk.position.set(0, 6.2, -73.5);
  root.add(gateMesh, dusk);

  // Cipreses tras los tejados y naranjos en tiesto entre las lámparas.
  const cypressLeaf = plantMaterial({ map: leafTexture(112, 26, 20, 16), wind: 0.4, translucency: 0.2 });
  const cypress = broadleaf(5, 17, 3.1, 2, "#3a2a20", "cipres", 210), rng = makeRng(8);
  const tall: Placement[] = Array.from({ length: 34 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (35 + rng() * 9), z: -92 + i * 5.2, ry: rng() * 6, s: 0.8 + rng() * 0.5, shade: 0.7 + rng() * 0.4 }));
  for (const x of [-16, -20, -26, 16, 20, 26]) tall.push({ x, z: -90 - rng() * 8, ry: x, s: 0.95 + rng() * 0.35 });
  root.add(scatter(cypress.leaf!, cypressLeaf, tall));
  const orange = broadleaf(21, 4.1, 1.7, 1, "#4a3426", "naranjo", 150);
  const potted: Placement[] = Array.from({ length: 18 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 21.9, z: 43.7 - Math.floor(i / 2) * 12.6, ry: i * 1.3, s: 1 }));
  const fruits = fuse(Array.from({ length: 16 }, (_, i) => { const d = randomDir(makeRng(i + 60)); return tint(new THREE.IcosahedronGeometry(0.13, 1).translate(d.x * 1.45, 3.1 + d.y * 0.95, d.z * 1.45), "#e8791c"); }));
  const pot = fuse([tint(new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.78, 0.75], [0.86, 0.8], [0.86, 0.95], [0.7, 0.95], [0.66, 0.8], [0, 0.8]].map(([x, y]) => new THREE.Vector2(x, y)), 18), "#a4522f")]);
  root.add(scatter(orange.wood!, painted(0.9), potted.map((p) => ({ ...p, y: 0.7 })), true), scatter(orange.leaf!, plantMaterial({ map: leafTexture(104, 40, 27, 20), wind: 0.4, translucency: 0.4 }), potted.map((p) => ({ ...p, y: 0.7 })), true), scatter(fruits, painted(0.5, 0, { emissive: new THREE.Color("#ff7a1a"), emissiveIntensity: 0.08 }), potted.map((p) => ({ ...p, y: 0.7 }))), scatter(pot, stone, potted, true));
  root.add(motes({ count: 70, size: 46, colors: ["#ffd98a", "#ffe9b8"], scale: 0.1, opacity: 0.8, wander: 1.4, blink: 1, band: [1.2, 5], gain: 2.4 }));

  const strings = new SkyStrings(overhead(6, 15, 12.6, 17), "#e2b45c");
  root.add(strings.root);

  // Seto de boj: masa recortada con hojas sueltas, sobre un bordillo de barro.
  const leafMap = leafTexture(100, 34, 26, 22, 0.8);
  const hedge = surface(painted(0.95), "leaf", { scale: 0.55, world: true });
  const body = (L: number) => fuse([
    tint(lump(L, 1.38, 0.66, [16, 5, 2], (p) => { const k = 0.07 * wobble(p.x * 2.2, p.y * 3, p.z * 4); p.z += Math.sign(p.z) * k; p.y += p.y > 1.2 ? k : 0; }).translate(0, 0.12, 0), "#3c5a24", (p) => 0.4 + 0.5 * Math.min(1, p.y / 1.4)),
    tint(box(L, 0.2, 0.84, 0, 0.1, 0), "#9c5434"),
  ]);
  const leaves = (L: number) => {
    const b = new Builder(), r = makeRng(Math.round(L * 100));
    for (let i = 0; i < 74; i++) {
      const top = r() < 0.4, side = r() < 0.5 ? -1 : 1, d = randomDir(r), x = d.clone().multiplyScalar(0.21), y = V().crossVectors(d, randomDir(r)).normalize().multiplyScalar(0.21);
      const at = top ? V((r() - 0.5) * L, 1.5, (r() - 0.5) * 0.62) : V((r() - 0.5) * L, 0.32 + r() * 1.1, side * 0.35);
      b.card(at, x, y, top ? V(0, 1, 0.1) : V(0, 0.45, side * 0.9), 0.55 + 0.45 * (at.y / 1.5));
    }
    return b.build();
  };
  const post = fuse([tint(box(0.62, 1.42, 0.62, 0, 0.71, 0), "#b59a82"), tint(box(0.8, 0.12, 0.8, 0, 1.46, 0), "#d6c4ae"), tint(box(0.78, 0.2, 0.78, 0, 0.1, 0), "#9c5434"), tint(new THREE.SphereGeometry(0.27, 14, 10).translate(0, 1.76, 0), "#d6c4ae")]);
  return {
    root, accent: "#ffb45e", portalY: 6.2,
    walls: { parts: [wallPart(body, hedge), wallPart(leaves, plantMaterial({ map: leafMap, wind: 0.2, translucency: 0.35 }), false)], posts: [{ geometry: post, material: stone }] },
    lamp: { geometry: lampPost("#2a2622", 3.1, 0.24), material: painted(0.4, 0.7), y: 3.1, radius: 0.2 },
    update: (t, d) => strings.update(t, d), pulse: () => strings.pulse(),
  };
}

// --- Corno: el bosque de otoño -----------------------------------------------------------

export function forest(): Scenery {
  const root = new THREE.Group();
  const hill = (x: number, z: number) => {
    const out = Math.max(0, Math.abs(x) - 23) + Math.max(0, -z - 92) * 0.8 + Math.max(0, z - 80) * 0.7;
    return -0.05 + Math.min(1, out / 14) * (1.1 + 0.9 * wobble(x * 0.07, 0, z * 0.06)) + Math.max(0, out - 8) * 0.2 + Math.min(1, out / 30) * 3.4 * wobble(x * 0.03, 1, z * 0.035);
  };
  root.add(path(groundMaterial("forest"), 48), terrain(groundMaterial("meadow"), (x, z) => (Math.abs(x) < 23 && z > -90 && z < 74 ? -0.4 : hill(x, z))));

  const autumn: [number, number, number][] = [[14, 72, 34], [28, 82, 42], [44, 80, 46]];
  autumn.forEach(([hue, sat, light], i) => {
    const map = leafTexture(hue, sat, light, 18), material = plantMaterial({ map, wind: 0.8, translucency: 0.9 });
    [0, 1].forEach((v) => {
      const tree = broadleaf(31 + i * 7 + v * 3, 9 + v * 3.5, 4 + v * 0.8, 1, i === 2 ? "#8f8578" : "#4b3626", `otono${i}`, 120);
      const spots = sow(17, 100 + i * 10 + v, { inner: 26, outer: 92, s: [0.8, 1.35], y: hill });
      root.add(scatter(tree.wood!, painted(0.92), spots, false), scatter(tree.leaf!, material, spots, false));
    });
  });
  // Primera fila cuidada: enmarca el camino sin taparlo.
  const near: Placement[] = Array.from({ length: 16 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (25.5 + (i * 7 % 5) * 0.7), z: 52 - i * 8.6, ry: i * 2.1, s: 0.9 + (i % 4) * 0.1, y: 0 }));
  const hero = broadleaf(77, 10, 4.4, 1, "#4b3626", "otono", 170);
  root.add(scatter(hero.wood!, painted(0.92), near, true), scatter(hero.leaf!, plantMaterial({ map: leafTexture(22, 80, 40, 26), wind: 0.8, translucency: 1 }), near, true));
  const fir = conifer(4, 15, 6.2, "abeto");
  const firs = sow(56, 7, { inner: 38, outer: 130, s: [0.8, 1.5], y: hill, endGap: 100 });
  root.add(scatter(fir.leaf!, plantMaterial({ map: needleTexture(140, 22, 0), wind: 0.4, translucency: 0.3 }), firs));

  const rockMat = surface(painted(0.92), "rock", { scale: 0.45, world: true, top: "#5d6a2a", topAmount: 0.7 });
  root.add(scatter(tint(rockModel(3), "#bdb6ab"), rockMat, sow(46, 19, { inner: 22.5, outer: 48, s: [0.5, 1.9], y: hill }), true));

  // El corno: un pabellón de latón muy fino alrededor del rosetón, con su tubo enroscado detrás.
  const brass = painted(0.46, 0.92), horn: THREE.BufferGeometry[] = [];
  const bell = Array.from({ length: 22 }, (_, i) => { const t = i / 21; return new THREE.Vector2(5.6 + 3.2 * Math.pow(t, 3.2), -5 + 5.6 * t); });
  horn.push(tint(new THREE.LatheGeometry(bell, 80).rotateX(Math.PI / 2), "#c08a3c", (p) => 0.22 + 0.78 * Math.max(0, (Math.hypot(p.x, p.y) - 5.4) / 3.4)));
  horn.push(tint(new THREE.TorusGeometry(8.8, 0.13, 8, 110).translate(0, 0, 0.6), "#f0cd86"));
  for (let c = 0; c < 3; c++) horn.push(tint(tube(Array.from({ length: 40 }, (_, i) => { const a = (i / 39) * Math.PI * 2; return V(Math.cos(a) * (9.9 + c * 0.95), Math.sin(a) * (9.9 + c * 0.95) * 0.94, -2.6 - c * 0.5 + Math.sin(a) * 0.5); }), 0.15 - c * 0.02, 120, 8), ["#d8a24c", "#c78d3c", "#e8bf72"][c]));
  const hornMesh = new THREE.Mesh(fuse(horn), brass); brass.side = THREE.DoubleSide;
  hornMesh.position.set(0, 6.4, -72.4); hornMesh.castShadow = true;
  root.add(hornMesh, scatter(tint(rockModel(9), "#bdb6ab"), rockMat, [{ x: -8, z: -73.5, s: 2.6, ry: 1 }, { x: 8.4, z: -73.2, s: 2.9, ry: 2.4 }, { x: -11.5, z: -72.6, s: 1.8 }, { x: 12, z: -73.4, s: 2.1, ry: 4 }], true));

  root.add(motes({ count: 150, size: 52, colors: ["#d9641c", "#e39a2c", "#a8331a"], scale: 0.24, opacity: 0.95, drift: [0.7, -0.75, 0.3], wander: 1.1, additive: false }));
  root.add(motes({ count: 26, size: 120, colors: ["#e8c6a4"], scale: 30, opacity: 0.07, drift: [0.6, 0, 0], band: [0.5, 5], additive: false, far: true }));

  // Muro de piedra seca con musgo.
  const stones = (L: number) => {
    const r = makeRng(Math.round(L * 10) + 3), parts: THREE.BufferGeometry[] = [];
    for (let row = 0; row < 4; row++) {
      let x = -L / 2 + 0.05;
      while (x < L / 2 - 0.12) {
        const w = Math.min(0.42 + r() * 0.62, L / 2 - x), h = row === 3 ? 0.24 : 0.36, tone = 0.75 + r() * 0.5;
        parts.push(tint(lump(w * 0.98, h * 1.04, (row === 3 ? 0.74 : 0.62) + r() * 0.08, [2, 2, 1], (p) => { const k = 1 - 0.1 * (Math.abs(p.x / (w / 2)) ** 3 + Math.abs((p.y - h / 2) / (h / 2)) ** 3); p.z *= k; p.x *= 0.97 + 0.03 * k; p.y += (r() - 0.5) * 0.03; }).translate(x + w / 2, row * 0.355, 0), ["#b0a99f", "#9a9086", "#bdb1a0"][Math.floor(r() * 3)], () => tone));
        x += w;
      }
    }
    return fuse(parts);
  };
  const cairn = fuse([0, 1, 2, 3].map((i) => tint(rockModel(40 + i, 1).scale(0.46 - i * 0.055, 0.3, 0.46 - i * 0.055).translate(0, 0.22 + i * 0.44, 0), ["#bdb6ab", "#a79d92", "#c8bdac", "#b3a99c"][i])));
  return {
    root, accent: "#ffbe6a", portalY: 6.4,
    walls: { parts: [wallPart(stones, surface(painted(0.94), "rock", { scale: 0.6, world: true, top: "#5f6e2a", topAmount: 0.9 }))], posts: [{ geometry: cairn, material: rockMat, spin: true }] },
    lamp: { geometry: lampPost("#6b4a22", 2.7, 0.22), material: painted(0.35, 0.8), y: 2.7, radius: 0.18 },
  };
}

// --- Fagot: el cañaveral -----------------------------------------------------------------

function reedTexture(): THREE.DataTexture {
  const rng = makeRng(515);
  return paint(512, (g, s) => {
    g.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      const x = s * (0.08 + rng() * 0.84), top = s * (0.05 + rng() * 0.3), lean = (rng() - 0.5) * 60, L = 24 + rng() * 22, hue = 54 + rng() * 34;
      g.strokeStyle = hsl(hue, 40, L); g.lineWidth = 3 + rng() * 2.4;
      g.beginPath(); g.moveTo(x, s); g.quadraticCurveTo(x, s * 0.5, x + lean, top); g.stroke();
      for (let k = 0; k < 3; k++) {
        const t = 0.25 + rng() * 0.5, lx = x + lean * t * t, ly = s - (s - top) * t, side = rng() < 0.5 ? -1 : 1, len = 50 + rng() * 60;
        g.lineWidth = 3.4; g.strokeStyle = hsl(hue + 14, 38, L * 0.95);
        g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx + side * len * 0.4, ly - len * 0.7, lx + side * len, ly - len * 0.25); g.stroke();
      }
      if (i % 2) { // penacho
        for (let k = 0; k < 26; k++) {
          const t = k / 26, px = x + lean + (rng() - 0.5) * 4, py = top + t * 62 - 12, w = 15 * Math.sin((0.12 + t * 0.85) * Math.PI);
          g.strokeStyle = hsl(32 + rng() * 10, 36, 40 + rng() * 18); g.lineWidth = 2.6;
          g.beginPath(); g.moveTo(px, py); g.lineTo(px + (rng() - 0.5) * 2 * w, py + 11); g.stroke();
        }
      }
    }
  });
}

export function reeds(): Scenery {
  const root = new THREE.Group();
  const deck = path(groundMaterial("planks"), 41.6, -84, 66);
  const water = path(groundMaterial("water"), 700, -420, 280); water.position.y = -0.75;
  root.add(deck, water);
  // Canto de la tarima: largueros y pilotes.
  const edge: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    edge.push(tint(box(0.3, 0.42, 150, side * 20.8, -0.1, -9), "#4c3420"));
    for (let i = 0; i < 26; i++) edge.push(tint(rod(0.19, 0.17, 2.3 + (i * 7 % 4) * 0.22, side * 21.05, -1.4, 64 - i * 6, 8), i % 3 ? "#57402a" : "#45321f"));
  }
  const timber = surface(painted(0.86), "wood", { scale: 0.4, world: true });
  const edgeMesh = new THREE.Mesh(fuse(edge), timber); edgeMesh.castShadow = true;
  root.add(edgeMesh);

  const map = reedTexture(), clump = crossGeometry(4.6, 5.4);
  // Lambert de planta con normales hacia arriba: el juncal se ilumina como una masa a contraluz.
  const plant = plantMaterial({ map, wind: 0.75, translucency: 1 }), rng = makeRng(66), spots: Placement[] = [];
  for (let i = 0; i < 150; i++) spots.push({ x: (i % 2 ? 1 : -1) * (23 + rng() * 5), z: -88 + rng() * 162, y: -0.9, ry: rng() * 6, s: 0.72 + rng() * 0.35, shade: 0.6 + rng() * 0.5 });
  for (let i = 0; i < 260; i++) {
    const x = (rng() * 2 - 1) * 130, z = -190 + rng() * 300;
    // Canales abiertos: el agua tiene que verse para que haya reflejo.
    if ((Math.abs(x) < 26 && z > -92 && z < 76) || Math.sin(x * 0.075 + 2) * Math.sin(z * 0.06 + x * 0.02) < 0.12 || (Math.abs(x) < 9 && z < -84)) continue;
    spots.push({ x, z, y: -0.9, ry: rng() * 6, s: 0.85 + rng() * 0.55, shade: 0.55 + rng() * 0.5 });
  }
  root.add(scatter(clump, plant, spots));
  // Sauces lejanos para romper el horizonte.
  const willow = broadleaf(91, 11, 5.4, 1, "#3d2f20", "sauce", 200);
  const trees: Placement[] = [[-48, -70, 1.2], [56, -96, 1.5], [-74, -20, 1.4], [70, 12, 1.2], [-40, -128, 1.5], [34, -140, 1.3], [-60, 48, 1.1]].map(([x, z, s]) => ({ x, z, y: -1, ry: x, s }));
  root.add(scatter(willow.wood!, painted(0.92), trees), scatter(willow.leaf!, plantMaterial({ map: leafTexture(86, 34, 28, 18), wind: 1, translucency: 0.8 }), trees));

  // La caña del fagot: dos palas de lengüeta que se cierran en punta sobre el rosetón.
  const blade: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const w = 6.3 + i * 0.42;
    blade.push(tint(tube([V(side * 2.6, -0.6, 0), V(side * w * 0.93, 3.4, 0), V(side * w, 7.4, 0), V(side * w * 0.66, 12.4, 0), V(side * 0.3, 16.6 + i * 0.7, 0)].map((p) => p.setZ(-i * 0.34)), 0.17, 46, 7), i % 2 ? "#c99b54" : "#a97838"));
  }
  for (const y of [0.35, 0.75, 1.15]) blade.push(tint(new THREE.TorusGeometry(3.5 + y * 0.9, 0.09, 6, 60).rotateX(Math.PI / 2).scale(1, 1, 0.4).translate(0, y, -0.7), "#8c2f22"));
  const bladeMesh = new THREE.Mesh(fuse(blade), surface(painted(0.55), "wood", { scale: 0.5 })); bladeMesh.position.z = -71.6; bladeMesh.castShadow = true;
  root.add(bladeMesh);

  root.add(motes({ count: 150, size: 60, colors: ["#ffd16a", "#ffe79c"], scale: 0.11, opacity: 0.9, wander: 1.6, blink: 1, band: [0.3, 5], gain: 2.6 }));
  root.add(motes({ count: 30, size: 130, colors: ["#f2b678"], scale: 28, opacity: 0.075, drift: [0.5, 0, 0.2], band: [-0.5, 3], additive: false, far: true }));

  // Empalizada de cañas atadas.
  const cane = (L: number) => {
    const r = makeRng(Math.round(L * 10) + 9), parts: THREE.BufferGeometry[] = [], n = Math.round(L / 0.235);
    for (let i = 0; i < n; i++) {
      const h = 1.36 + r() * 0.34, x = -L / 2 + (i + 0.5) * (L / n), tone = 0.72 + r() * 0.5, c = ["#c79a52", "#a9803c", "#93933f"][Math.floor(r() * 2.5)];
      parts.push(tint(new THREE.CylinderGeometry(0.1, 0.12, h, 7, 3, false).translate(x, h / 2, (r() - 0.5) * 0.1), c, (p) => tone * (0.55 + 0.5 * Math.min(1, p.y / 0.9))));
      if (i % 2) parts.push(tint(new THREE.CylinderGeometry(0.128, 0.128, 0.045, 7, 1, true).translate(x, 0.42 + r() * 0.6, 0), "#6c4c22"));
    }
    for (const y of [0.42, 1.1]) for (const z of [-0.16, 0.16]) parts.push(tint(rod(0.05, 0.05, L, 0, -L / 2, 0, 6).rotateZ(Math.PI / 2).translate(0, y, z), "#7a5426"));
    return fuse(parts);
  };
  const bundle = fuse([...Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI * 2, r = i === 6 ? 0 : 0.2; return tint(rod(0.12, 0.1, 1.72 + (i % 3) * 0.14, Math.cos(a) * r, 0, Math.sin(a) * r, 7), i % 2 ? "#c79a52" : "#a27a3a"); }), ...[0.4, 0.5, 1.2, 1.3].map((y) => tint(new THREE.TorusGeometry(0.33, 0.04, 5, 14).rotateX(Math.PI / 2).translate(0, y, 0), "#8c2f22"))]);
  const caneMat = painted(0.5);
  return {
    root, accent: "#ffc46a", portalY: 6.4,
    walls: { parts: [wallPart(cane, caneMat)], posts: [{ geometry: bundle, material: caneMat, spin: true }] },
    lamp: { geometry: lampPost("#3c2a18", 2.8, 0.22), material: painted(0.6, 0.3), y: 2.8, radius: 0.18 },
  };
}
