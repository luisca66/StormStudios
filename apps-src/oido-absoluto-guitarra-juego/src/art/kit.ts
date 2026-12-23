// kit.ts — Taller de piezas: geometrías con color por vértice que se funden en una sola malla.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeRng } from "./flora";

export { makeRng };
export type Rng = () => number;

/** Pinta la pieza y la deja lista para fundirse (sin índice, con position/normal/color/uv). */
export function tint(g: THREE.BufferGeometry, color: THREE.ColorRepresentation, vary?: (p: THREE.Vector3, n: THREE.Vector3) => number): THREE.BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color(color), n = out.attributes.position.count, data = new Float32Array(n * 3), p = new THREE.Vector3(), q = new THREE.Vector3();
  if (!out.attributes.normal) out.computeVertexNormals();
  for (let i = 0; i < n; i++) {
    const k = vary ? vary(p.fromBufferAttribute(out.attributes.position, i), q.fromBufferAttribute(out.attributes.normal, i)) : 1;
    data.set([c.r * k, c.g * k, c.b * k], i * 3);
  }
  out.setAttribute("color", new THREE.BufferAttribute(data, 3));
  if (!out.attributes.uv) out.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  for (const name of Object.keys(out.attributes)) if (!["position", "normal", "color", "uv"].includes(name)) out.deleteAttribute(name);
  out.morphAttributes = {};
  return out;
}

export function fuse(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false);
  if (!g) throw new Error("Piezas incompatibles al fundir");
  g.computeBoundingSphere();
  return g;
}

export const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
export const rod = (r0: number, r1: number, h: number, x = 0, y = 0, z = 0, sides = 8) => new THREE.CylinderGeometry(r1, r0, h, sides, 1).translate(x, y + h / 2, z);

/** Caja subdividida que se deforma punto a punto; `shape` recibe y modifica la posición. */
export function lump(w: number, h: number, d: number, seg: [number, number, number], shape: (p: THREE.Vector3) => void): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d, ...seg).translate(0, h / 2, 0), a = g.attributes.position, p = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); shape(p); a.setXYZ(i, p.x, p.y, p.z); }
  g.computeVertexNormals();
  return g;
}

export function tube(points: THREE.Vector3[], radius: number, segments = 64, sides = 6, closed = false): THREE.BufferGeometry {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), segments, radius, sides, closed);
}

/** Contorno de arco: medio punto (k = 0) u ojival (k > 0), con su base en y = 0. */
export function archPath(path: THREE.Path, cx: number, y0: number, half: number, spring: number, kind: "round" | "horseshoe" | "pointed"): void {
  path.moveTo(cx - half, y0);
  path.lineTo(cx - half, spring);
  if (kind === "pointed") {
    // Dos arcos con centro en el arranque opuesto: ojiva equilátera.
    path.absarc(cx + half, spring, half * 2, Math.PI, Math.PI * 2 / 3, true);
    path.absarc(cx - half, spring, half * 2, Math.PI / 3, 0, true);
  } else {
    const over = kind === "horseshoe" ? 0.42 : 0, r = half / Math.cos(over);
    path.absarc(cx, spring + r * Math.sin(over), r, Math.PI + over, -over, true);
  }
  path.lineTo(cx + half, y0);
  path.closePath();
}

export const extrude = (shape: THREE.Shape, depth: number, curveSegments = 10, bevel = 0) =>
  new THREE.ExtrudeGeometry(shape, { depth, curveSegments, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }).translate(0, 0, -depth / 2);

export interface Placement { x: number; y?: number; z: number; ry?: number; s?: number; sy?: number; shade?: number }
export function scatter(geometry: THREE.BufferGeometry, material: THREE.Material, items: Placement[], shadow = false): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, items.length));
  const o = new THREE.Object3D(), c = new THREE.Color();
  items.forEach((it, i) => {
    o.position.set(it.x, it.y ?? 0, it.z); o.rotation.set(0, it.ry ?? 0, 0);
    o.scale.set(it.s ?? 1, it.sy ?? it.s ?? 1, it.s ?? 1); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, c.setScalar(it.shade ?? 1));
  });
  mesh.count = items.length;
  mesh.castShadow = shadow; mesh.receiveShadow = shadow;
  mesh.computeBoundingSphere();
  return mesh;
}

/** Metal y laca comparten este material: el color viene de los vértices. */
export const painted = (roughness: number, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness, metalness, ...extra });

/** Ruido barato y determinista para deformar piezas. */
export const wobble = (x: number, y: number, z: number) =>
  (Math.sin(x * 1.7 + z * 0.9 + 1.3) * Math.sin(y * 2.3 + x * 0.6) + Math.sin(z * 2.1 - y * 1.1 + 4.2) * Math.sin(x * 0.8 + 2.0)) * 0.5;
