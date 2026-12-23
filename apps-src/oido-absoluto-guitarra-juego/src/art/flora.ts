// flora.ts — Taller de plantas: texturas de hojas pintadas, troncos con ramas, follaje de
// tarjetas iluminado como masa y material con viento y contraluz. Viene del Expreso Tonal.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ATMO } from "./atmosphere";

type Rng = () => number;
/** Azar con semilla: cada variante de árbol sale siempre igual. */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// --- Texturas pintadas ------------------------------------------------------------------

export function paint(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, height = size): THREE.DataTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = height;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  draw(g, size);
  const image = g.getImageData(0, 0, size, height), d = image.data;
  // El borde transparente toma el color medio: sin esto las hojas salen con halo negro.
  let r = 0, gr = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; n++; }
  n = Math.max(1, n);
  const out = new Uint8Array(d.length);
  for (let y = 0; y < height; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4, o = ((height - 1 - y) * size + x) * 4;
    const solid = d[i + 3] > 60;
    out[o] = solid ? d[i] : r / n; out[o + 1] = solid ? d[i + 1] : gr / n; out[o + 2] = solid ? d[i + 2] : b / n;
    out[o + 3] = d[i + 3];
  }
  const texture = new THREE.DataTexture(out, size, height, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function hsl(h: number, s: number, l: number): string { return `hsl(${h},${s}%,${l}%)`; }

export function leafTexture(hue: number, sat: number, light: number, spread: number, size = 1): THREE.DataTexture {
  const rng = makeRng(hue * 131 + 7);
  return paint(512, (g, s) => {
    g.lineCap = "round";
    const leaf = (x: number, y: number, a: number, L: number) => {
      const h = (15 + rng() * 10) * size, w = h * (0.42 + rng() * 0.18), H = hue + (rng() - 0.5) * spread;
      g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.55 + rng() * 0.45);
      const grad = g.createLinearGradient(0, -w, 0, w);
      grad.addColorStop(0, hsl(H + 4, sat, L * 1.16)); grad.addColorStop(0.5, hsl(H, sat, L)); grad.addColorStop(1, hsl(H - 4, sat, L * 0.7));
      g.fillStyle = grad;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(h * 0.7, -w * 1.5, h * 2, 0); g.quadraticCurveTo(h * 0.7, w * 1.5, 0, 0); g.fill();
      g.restore();
    };
    // Ramillas que salen del centro; las hojas nacen de ellas y dejan huecos de cielo.
    const twigs: Array<{ x: number; y: number; a: number; t: number }> = [];
    const grow = (x: number, y: number, a: number, len: number, depth: number) => {
      const steps = 9;
      let px = x, py = y, ang = a;
      for (let i = 1; i <= steps; i++) {
        ang += (rng() - 0.5) * 0.34;
        const nx = px + Math.cos(ang) * len / steps, ny = py + Math.sin(ang) * len / steps;
        g.strokeStyle = hsl(30, 22, 17); g.lineWidth = 1.2 + depth * 1.5;
        g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
        px = nx; py = ny;
        if (Math.hypot(px - s / 2, py - s / 2) > s * 0.44) return;
        twigs.push({ x: px, y: py, a: ang, t: i / steps });
        if (depth > 0 && i % 2 === 0) grow(px, py, ang + (rng() < 0.5 ? -1 : 1) * (0.5 + rng() * 0.6), len * 0.55, depth - 1);
      }
    };
    for (let i = 0; i < 7; i++) grow(s / 2, s / 2, (i / 7) * 6.283 + rng() * 0.6, s * (0.34 + rng() * 0.14), 2);
    for (let layer = 0; layer < 3; layer++) for (const t of twigs) {
      if (rng() < 0.6) continue;
      const L = light - 13 + layer * 9 + rng() * 12;
      leaf(t.x + (rng() - 0.5) * 12, t.y + (rng() - 0.5) * 12, t.a + (rng() < 0.5 ? -1 : 1) * (0.3 + rng() * 1.0), L);
    }
  });
}

export function needleTexture(hue: number, light: number, snow: number): THREE.DataTexture {
  const rng = makeRng(hue * 77 + 3);
  return paint(256, (g, s) => {
    g.lineCap = "round";
    const spray = (x0: number, y0: number, x1: number, y1: number, width: number) => {
      g.strokeStyle = hsl(26, 28, 17); g.lineWidth = 3;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      const n = 90, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      for (let i = 0; i < n; i++) for (const side of [-1, 1]) {
        const t = i / n, w = width * (1 - t * 0.6) * (0.75 + rng() * 0.4);
        const x = x0 + dx * t, y = y0 + dy * t;
        const top = snow > 0 && rng() < snow;
        g.strokeStyle = top ? hsl(215, 30, 80 + rng() * 14) : hsl(hue + rng() * 14 - 7, 30 + rng() * 12, light - 5 + rng() * 12);
        g.lineWidth = top ? 3 : 1.7;
        g.beginPath(); g.moveTo(x, y);
        g.lineTo(x + (ux * 0.75 - uy * side) * w, y + (uy * 0.75 + ux * side) * w); g.stroke();
      }
    };
    // Rama vista desde arriba: eje a lo largo de X, ramitas a los lados.
    for (let i = 0; i < 7; i++) {
      const x = s * (0.06 + i * 0.12), reach = s * 0.4 * (1 - i * 0.105);
      for (const side of [-1, 1]) spray(x, s / 2, x + reach * 0.72, s / 2 + side * reach, 17);
    }
    spray(4, s / 2, s - 6, s / 2, 20);
  });
}

type BloomKind = "meadow" | "fern" | "desert" | "dune";
export function bloomTexture(kind: BloomKind): THREE.DataTexture {
  const rng = makeRng(kind.length * 991);
  const palette: Record<BloomKind, string[]> = {
    meadow: ["#d8321e", "#e2431f", "#f3efe2", "#f5c22b", "#7a5fd0"], fern: ["#6f8d3a"], desert: ["#f2c230", "#e88a2a"], dune: ["#d667a0", "#f0e6ea", "#efc93c"],
  };
  return paint(256, (g, s) => {
    g.lineCap = "round";
    if (kind === "fern") {
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.27, len = s * (0.62 + rng() * 0.25);
        for (let k = 0; k < 34; k++) {
          const t = k / 34, bend = t * t * (i - 4) * 0.11;
          const x = s / 2 + Math.cos(a + bend) * len * t, y = s - 3 + Math.sin(a + bend) * len * t;
          const w = 21 * Math.sin((t * 0.86 + 0.14) * Math.PI);
          g.strokeStyle = hsl(84 + rng() * 16, 30, 12 + rng() * 10); g.lineWidth = 3;
          g.beginPath(); g.moveTo(x - Math.sin(a + bend) * w, y + Math.cos(a + bend) * w - w * 0.4);
          g.lineTo(x, y); g.lineTo(x + Math.sin(a + bend) * w, y - Math.cos(a + bend) * w - w * 0.4); g.stroke();
        }
      }
      return;
    }
    for (let i = 0; i < 30; i++) {
      const x0 = s * (0.25 + rng() * 0.5), x1 = x0 + (rng() - 0.5) * s * 0.5, y1 = s * (0.08 + rng() * 0.55);
      g.strokeStyle = hsl(80 + rng() * 20, 38, 24 + rng() * 10); g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(x0, s); g.quadraticCurveTo(x0, (s + y1) / 2, x1, y1); g.stroke();
      const c = palette[kind][Math.floor(rng() * palette[kind].length)], r = 7 + rng() * 6;
      g.fillStyle = c;
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * 6.283;
        g.beginPath(); g.ellipse(x1 + Math.cos(a) * r * 0.62, y1 + Math.sin(a) * r * 0.45, r * 0.6, r * 0.46, a, 0, 7); g.fill();
      }
      g.fillStyle = c === "#f3efe2" || c === "#f0e6ea" ? "#e8b52a" : "#33200f";
      g.beginPath(); g.arc(x1, y1, r * 0.3, 0, 7); g.fill();
    }
  });
}

// --- Constructor de mallas --------------------------------------------------------------

export class Builder {
  p: number[] = []; n: number[] = []; c: number[] = []; u: number[] = []; i: number[] = [];

  vert(p: THREE.Vector3, n: THREE.Vector3, shade: number | THREE.Color, u: number, v: number): number {
    this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z);
    if (typeof shade === "number") this.c.push(shade, shade, shade); else this.c.push(shade.r, shade.g, shade.b);
    this.u.push(u, v);
    return this.p.length / 3 - 1;
  }

  tube(points: THREE.Vector3[], radii: number[], sides: number, color: THREE.Color, ribs = 0): void {
    const base = this.p.length / 3, dir = V(), a = V(), b = V(), n = V();
    let ref = V(1, 0, 0.13).normalize();
    points.forEach((pt, k) => {
      dir.copy(points[Math.min(points.length - 1, k + 1)]).sub(points[Math.max(0, k - 1)]).normalize();
      a.copy(ref).addScaledVector(dir, -ref.dot(dir)).normalize(); ref = a.clone(); b.crossVectors(dir, a);
      for (let s = 0; s <= sides; s++) {
        const t = (s / sides) * Math.PI * 2;
        const rib = ribs ? 1 + 0.13 * Math.cos(t * ribs) : 1;
        n.copy(a).multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t));
        const shade = ribs ? 0.72 + 0.32 * (rib - 0.87) / 0.26 : 1;
        this.vert(pt.clone().addScaledVector(n, radii[k] * rib), n, color.clone().multiplyScalar(shade), s / sides * 2, k * 0.5);
      }
    });
    const w = sides + 1;
    for (let k = 0; k < points.length - 1; k++) for (let s = 0; s < sides; s++) {
      const q = base + k * w + s;
      this.i.push(q, q + 1, q + w, q + 1, q + w + 1, q + w);
    }
  }

  /** Tarjeta: centro, ejes y normal de sombreado (esférica: el follaje se ilumina como masa). */
  card(center: THREE.Vector3, x: THREE.Vector3, y: THREE.Vector3, normal: THREE.Vector3, shade: number): void {
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) =>
      this.vert(center.clone().addScaledVector(x, a).addScaledVector(y, b), normal, shade, (a + 1) / 2, (b + 1) / 2));
    this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.u, 2));
    g.setIndex(this.i);
    g.computeBoundingSphere();
    return g;
  }
}

export interface TreeModel { wood: THREE.BufferGeometry | null; leaf: THREE.BufferGeometry | null; height: number; width: number; leafKey: string }

export const randomDir = (rng: Rng) => {
  const z = rng() * 2 - 1, a = rng() * 6.283, r = Math.sqrt(1 - z * z);
  return V(Math.cos(a) * r, z, Math.sin(a) * r);
};

export function broadleaf(seed: number, height: number, crown: number, slim: number, bark: string, leafKey: string, cards = 260): TreeModel {
  const rng = makeRng(seed), wood = new Builder(), leaf = new Builder(), col = new THREE.Color(bark);
  const column = slim > 1.5, r = height * (column ? 0.017 : 0.027);
  const lean = V((rng() - 0.5) * 0.8, 0, (rng() - 0.5) * 0.8), top = height * (column ? 0.9 : 0.6);
  const trunkAt = (t: number) => V(lean.x * t * t + Math.sin(t * 5 + seed) * 0.14, top * t, lean.z * t * t + Math.cos(t * 4 + seed) * 0.14 - 0.14);
  const ts = [0, 0.04, 0.12, 0.3, 0.55, 0.8, 1];
  wood.tube(ts.map((t) => trunkAt(t).add(V(0, t === 0 ? -0.3 : 0, 0))), [1.9, 1.3, 1.05, 0.9, 0.68, 0.42, 0.16].map((k) => k * r), 8, col);
  const clumps: Array<{ c: THREE.Vector3; r: number }> = [];
  if (column) {
    for (let k = 0; k < 20; k++) {
      const t = 0.16 + (k / 20) * 0.9, a = k * 2.4, w = crown * Math.pow(Math.sin(Math.min(1, t * 0.86 + 0.12) * Math.PI), 0.7) * 0.62;
      const start = trunkAt(Math.min(1, t)), end = start.clone().add(V(Math.cos(a) * w, height * 0.07, Math.sin(a) * w));
      if (k % 2) wood.tube([start, end], [r * 0.24, r * 0.06], 3, col);
      clumps.push({ c: end, r: crown * (0.3 + rng() * 0.16) + w * 0.15 });
    }
  } else {
    // Ramas maestras que se abren y se vuelven a partir: la copa sale desigual, con ventanas.
    for (let k = 0; k < 7; k++) {
      const t = 0.42 + (k / 7) * 0.58, a = k * 2.4 + rng() * 0.8, start = trunkAt(t);
      const reach = crown * (0.92 - 0.5 * (k / 7)) * (0.72 + rng() * 0.42), rise = height * (0.08 + 0.24 * (k / 7)) * (0.7 + rng() * 0.6);
      const end = start.clone().add(V(Math.cos(a) * reach, rise, Math.sin(a) * reach));
      const mid = start.clone().lerp(end, 0.5).add(V((rng() - 0.5) * 0.4, rise * 0.12, (rng() - 0.5) * 0.4));
      wood.tube([start, mid, end], [r * 0.5, r * 0.32, r * 0.09], 5, col);
      for (let j = 0; j < 4; j++) {
        const b = a + (rng() - 0.5) * 2.2, from = mid.clone().lerp(end, j / 4);
        const tip = from.clone().add(V(Math.cos(b) * crown * 0.34, crown * (0.02 + rng() * 0.3), Math.sin(b) * crown * 0.34));
        wood.tube([from, tip], [r * 0.2, r * 0.05], 3, col);
        clumps.push({ c: tip, r: crown * (0.2 + rng() * 0.15) });
      }
      clumps.push({ c: end, r: crown * (0.24 + rng() * 0.12) });
    }
    for (let k = 0; k < 5; k++) clumps.push({ c: trunkAt(1).add(V((rng() - 0.5) * crown * 0.7, height * (0.08 + rng() * 0.2), (rng() - 0.5) * crown * 0.7)), r: crown * (0.24 + rng() * 0.1) });
  }
  const center = V(lean.x * 0.5, height * (column ? 0.55 : 0.6), lean.z * 0.5);
  let peak = height;
  for (let k = 0; k < cards; k++) {
    const clump = clumps[k % clumps.length], d = randomDir(rng);
    const pos = clump.c.clone().addScaledVector(d, clump.r * Math.cbrt(rng()) * 1.05);
    const size = crown * (column ? 0.42 : 0.235) * (0.75 + rng() * 0.5);
    // Orientación libre: nada de cáscaras lisas.
    const x = randomDir(rng), y = V().crossVectors(x, randomDir(rng)).normalize();
    const out = pos.clone().sub(center);
    const depth = THREE.MathUtils.clamp(Math.hypot(out.x / crown, out.y / (height * 0.46), out.z / crown), 0, 1);
    if (column) out.y *= 0.3;
    const normal = out.normalize().multiplyScalar(0.7).addScaledVector(pos.clone().sub(clump.c).normalize(), 0.6).add(V(0, 0.28, 0)).normalize();
    const under = THREE.MathUtils.clamp((pos.y - clump.c.y) / clump.r * 0.5 + 0.5, 0, 1);
    leaf.card(pos, x.multiplyScalar(size), y.multiplyScalar(size), normal, (0.34 + 0.66 * depth * depth) * (0.62 + 0.5 * under));
    peak = Math.max(peak, pos.y + size * 1.1);
  }
  return { wood: wood.build(), leaf: leaf.build(), height: peak, width: crown * 2.75, leafKey };
}

export function conifer(seed: number, height: number, width: number, leafKey: string): TreeModel {
  const rng = makeRng(seed), wood = new Builder(), leaf = new Builder(), col = new THREE.Color("#4c3a2c");
  const r = height * 0.021;
  wood.tube([V(0, -0.3), V(0, height * 0.3), V(0, height * 0.7), V(0, height * 0.99)], [r * 1.5, r, r * 0.55, 0.02], 6, col);
  const tiers = Math.round(height * 1.35);
  for (let k = 0; k < tiers; k++) {
    const t = k / (tiers - 1), y = height * (0.13 + 0.84 * t);
    const reach = width * 0.5 * Math.pow(1 - t, 0.82) * (0.84 + rng() * 0.32) + 0.16;
    const count = t > 0.85 ? 4 : 6;
    for (let b = 0; b < count; b++) {
      const a = (b / count) * 6.283 + k * 1.1 + rng() * 0.4;
      const droop = -0.16 - 0.26 * (1 - t) + rng() * 0.12;
      const out = V(Math.cos(a), droop, Math.sin(a)).normalize(), side = V(-Math.sin(a), (rng() - 0.5) * 0.35, Math.cos(a)).normalize();
      const len = reach * (0.86 + rng() * 0.28);
      const c = V(0, y, 0).addScaledVector(out, len * 0.5);
      const n = V(Math.cos(a) * 0.75, 0.62, Math.sin(a) * 0.75).normalize();
      leaf.card(c, out.clone().multiplyScalar(len * 0.54), side.clone().multiplyScalar(len * 0.44), n, 0.58 + 0.42 * t + (rng() - 0.5) * 0.14);
    }
  }
  leaf.card(V(0, height * 0.97, 0), V(0, height * 0.05, 0), V(0.2, 0, 0), V(0, 1, 0), 1);
  return { wood: wood.build(), leaf: leaf.build(), height: height * 1.03, width: width * 1.12, leafKey };
}

export function bushModel(seed: number): THREE.BufferGeometry {
  const rng = makeRng(seed), b = new Builder();
  for (let k = 0; k < 46; k++) {
    const d = randomDir(rng); d.y = Math.abs(d.y);
    const lobe = V(Math.cos(k % 5 * 1.257) * 0.42, (k % 3) * 0.12, Math.sin(k % 5 * 1.257) * 0.42);
    const pos = lobe.addScaledVector(d, 0.45 * Math.cbrt(rng())).add(V(0, 0.12, 0));
    const x = randomDir(rng), y = V().crossVectors(x, randomDir(rng)).normalize(), size = 0.3 + rng() * 0.16;
    b.card(pos, x.multiplyScalar(size), y.multiplyScalar(size), d.clone().add(V(0, 0.5, 0)).normalize(), 0.36 + 0.64 * Math.min(1, pos.y * 1.3));
  }
  return b.build();
}

export function rockModel(seed: number, detail = 4): THREE.BufferGeometry {
  const rng = makeRng(seed);
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("uv");
  const p = g.getAttribute("position") as THREE.BufferAttribute, v = V();
  // Se cortan planos al azar: caras de fractura en vez de una papa.
  const planes = Array.from({ length: 13 }, () => ({ n: randomDir(rng), d: 0.58 + rng() * 0.3 }));
  const s = V(1 + rng() * 0.5, 0.68 + rng() * 0.3, 0.8 + rng() * 0.4);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    for (const q of planes) { const over = v.dot(q.n) - q.d; if (over > 0) v.addScaledVector(q.n, -over * 0.94); }
    v.multiplyScalar(1 + 0.025 * Math.sin(v.x * 19 + seed) * Math.sin(v.y * 23) * Math.sin(v.z * 17));
    p.setXYZ(i, v.x * s.x, v.y * s.y, v.z * s.z);
  }
  g.computeVertexNormals();
  g = g.index ? g.toNonIndexed() : g;
  g.computeVertexNormals();
  return g;
}

// --- Materiales de planta ---------------------------------------------------------------

/** Lambert con ambiente propio, contraluz a través de la hoja y viento. */
export function plantMaterial(o: {
  map?: THREE.Texture; wind: number; translucency: number; tint?: string; impostor?: boolean; doubleSide?: boolean;
}): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({
    map: o.map ?? null, vertexColors: !o.impostor, color: o.tint ?? "#ffffff",
    alphaTest: o.map ? 0.5 : 0, side: o.doubleSide === false ? THREE.FrontSide : THREE.DoubleSide,
  });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uWind: { value: o.wind }, uTrans: { value: o.translucency }, uAmbSkyP: ATMO.uAmbSky, uAmbGroundP: ATMO.uAmbGround });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>
        uniform float uWind; uniform vec4 uAtmoMisc; varying vec3 vTintP; varying vec3 vPlantN;`)
      .replace("#include <beginnormal_vertex>", o.impostor ? `
        vec3 iC = instanceMatrix[3].xyz; vec2 iD = normalize(cameraPosition.xz - iC.xz + 1e-3);
        vec2 iU = uv * 2.0 - 1.0; iU.y = uv.y * 1.5 - 0.35;
        vec3 objectNormal = normalize(vec3(iD.x, 0.0, iD.y) * 0.55 + vec3(iD.y, 0.0, -iD.x) * iU.x * 0.8 + vec3(0.0, iU.y * 0.75, 0.0));`
        : "#include <beginnormal_vertex>")
      .replace("#include <begin_vertex>", o.impostor ? `
        vec3 transformed = vec3(position.x * iD.y, position.y, -position.x * iD.x);`
        : `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 wC = instanceMatrix[3].xyz;
          float gust = sin(uAtmoMisc.z * 1.1 + wC.x * 0.05 + wC.z * 0.07) * 0.6 + 0.6;
          float sway = uWind * uAtmoMisc.w * position.y * position.y * 0.004;
          transformed.x += sway * (gust + 0.35 * sin(uAtmoMisc.z * 2.3 + wC.z));
          transformed += uWind * uAtmoMisc.w * 0.045 * gust * sin(uAtmoMisc.z * 4.7 + position.yzx * 3.1 + wC.x) * length(position.xz);
        #endif`)
      .replace("#include <color_vertex>", `#include <color_vertex>
        vTintP = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
          ${o.impostor ? "vTintP = vec3(instanceColor.g); vColor = vec3(1.0);" : "vColor.xyz = color.xyz * instanceColor.g;"}
        #endif`)
      .replace("#include <uv_vertex>", o.impostor ? `#include <uv_vertex>
        vMapUv = vec2((uv.x + floor(instanceColor.r * 8.0 + 0.5)) / ${ATLAS_CELLS}.0, uv.y);` : "#include <uv_vertex>")
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvPlantN = inverseTransformDirection(transformedNormal, viewMatrix);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uTrans; uniform vec3 uAmbSkyP; uniform vec3 uAmbGroundP; varying vec3 vTintP; varying vec3 vPlantN;")
      .replace("#include <normal_fragment_begin>", `float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        diffuseColor.rgb *= vTintP;
        vec3 pN = normalize(vPlantN); vec3 pV = normalize(vFogRel);
        reflectedLight.directDiffuse *= vTintP;
        reflectedLight.indirectDiffuse += diffuseColor.rgb * mix(uAmbGroundP, uAmbSkyP, pN.y * 0.5 + 0.5);
        float back = pow(max(dot(pV, uAtmoSun), 0.0), 4.0) * 0.9 + 0.3 * max(dot(-pN, uAtmoSun), 0.0);
        reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.15, 1.1, 0.55) * uAtmoSunColor * back * uTrans * 2.4 * atmoCloudShade(vFogRel.xz + cameraPosition.xz);`);
  };
  m.customProgramCacheKey = () => `planta-${o.impostor ? 1 : 0}`;
  return m;
}

const ATLAS_CELLS = 4;

export interface Species { model: TreeModel; wood: THREE.Material; leaf: THREE.Material | null; cell: number }

export function crossGeometry(width: number, height: number): THREE.BufferGeometry {
  const parts = [0, Math.PI / 3, -Math.PI / 3].map((a) => new THREE.PlaneGeometry(width, height).translate(0, height / 2 - 0.04, 0).rotateY(a));
  const g = mergeGeometries(parts, false)!, n = g.getAttribute("normal"), count = n.count;
  for (let i = 0; i < count; i++) n.setXYZ(i, 0, 1, 0);
  g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3).fill(1), 3));
  return g;
}

