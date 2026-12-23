// noise.ts — Ruido en mosaico, calculado una vez: 2D para suelo, cielo y agua; 3D para las nubes.

import * as THREE from "three";

export function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function tileNoise(size: number, cells: number, seed: number): Float32Array {
  const lattice = new Float32Array(cells * cells);
  let s = (seed * 2654435761) >>> 0;
  for (let i = 0; i < lattice.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    lattice[i] = s / 4294967296;
  }
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cells, iy = Math.floor(fy), ty = fy - iy;
    const sy = ty * ty * ty * (ty * (ty * 6 - 15) + 10);
    const r0 = (iy % cells) * cells, r1 = ((iy + 1) % cells) * cells;
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, ix = Math.floor(fx), tx = fx - ix;
      const sx = tx * tx * tx * (tx * (tx * 6 - 15) + 10);
      const c0 = ix % cells, c1 = (ix + 1) % cells;
      const a = lattice[r0 + c0] + (lattice[r0 + c1] - lattice[r0 + c0]) * sx;
      const b = lattice[r1 + c0] + (lattice[r1 + c1] - lattice[r1 + c0]) * sx;
      out[y * size + x] = a + (b - a) * sy;
    }
  }
  return out;
}

function fbmTile(size: number, cells: number, octaves: number, seed: number): Float32Array {
  const out = new Float32Array(size * size);
  let amp = 0.5, total = 0, c = cells;
  for (let o = 0; o < octaves && c < size; o++) {
    const layer = tileNoise(size, c, seed + o * 17);
    for (let i = 0; i < out.length; i++) out[i] += layer[i] * amp;
    total += amp; amp *= 0.52; c *= 2;
  }
  let lo = Infinity, hi = -Infinity;
  for (const v of out) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo);
  void total;
  return out;
}

/** Piedras: distancia a celdas de Worley, repetible. Devuelve altura 0–1. */
function pebbleTile(size: number, cells: number, seed: number): Float32Array {
  const px = new Float32Array(cells * cells), py = new Float32Array(cells * cells), ph = new Float32Array(cells * cells);
  let s = (seed * 2246822519) >>> 0;
  const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < px.length; i++) { px[i] = rnd(); py[i] = rnd(); ph[i] = 0.55 + rnd() * 0.45; }
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = (x / size) * cells, fy = (y / size) * cells;
    const ix = Math.floor(fx), iy = Math.floor(fy);
    let d1 = 9, d2 = 9, h = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const k = ((iy + j + cells) % cells) * cells + ((ix + i + cells) % cells);
      const dx = ix + i + px[k] - fx, dy = iy + j + py[k] - fy;
      const d = Math.hypot(dx, dy);
      if (d < d1) { d2 = d1; d1 = d; h = ph[k]; } else if (d < d2) d2 = d;
    }
    const edge = Math.min(1, (d2 - d1) * 2.4);
    out[y * size + x] = Math.sqrt(edge) * h;
  }
  return out;
}

export interface NoiseSet { noise: THREE.DataTexture; normals: THREE.DataTexture }
let set: NoiseSet | null = null;

/**
 * `noise`: R nubes/manchas suaves · G grano fino · B piedras · A vetas alargadas.
 * `normals`: RG relieve de tierra/hierba · BA relieve de piedras.
 */
export function noiseTextures(): NoiseSet {
  if (set) return set;
  const N = 512;
  const soft = fbmTile(N, 4, 7, 11), grain = fbmTile(N, 32, 4, 53), pebble = pebbleTile(N, 26, 7);
  const veins = new Float32Array(N * N);
  const stretched = fbmTile(N, 8, 6, 91);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    veins[y * N + x] = stretched[((y * 8) % N) * N + x] * 0.7 + grain[((y * 4) % N) * N + ((x >> 2) % N)] * 0.3;
  }
  const a = new Uint8Array(N * N * 4), b = new Uint8Array(N * N * 4);
  const slope = (f: (x: number, y: number) => number, x: number, y: number, k: number): [number, number] => [
    THREE.MathUtils.clamp((f(x - 1, y) - f(x + 1, y)) * k, -1, 1),
    THREE.MathUtils.clamp((f(x, y - 1) - f(x, y + 1)) * k, -1, 1),
  ];
  const at = (t: Float32Array) => (x: number, y: number) => t[((y + N) % N) * N + ((x + N) % N)];
  const fg = at(grain), fp = at(pebble), fs = at(soft);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, k = i * 4;
    a[k] = soft[i] * 255; a[k + 1] = grain[i] * 255; a[k + 2] = pebble[i] * 255; a[k + 3] = veins[i] * 255;
    const g = slope((u, v) => fg(u, v) + fs(u, v) * 2, x, y, 3.2), p = slope(fp, x, y, 2.6);
    b[k] = (g[0] * 0.5 + 0.5) * 255; b[k + 1] = (g[1] * 0.5 + 0.5) * 255;
    b[k + 2] = (p[0] * 0.5 + 0.5) * 255; b[k + 3] = (p[1] * 0.5 + 0.5) * 255;
  }
  const make = (data: Uint8Array<ArrayBuffer>) => {
    const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  return set = { noise: make(a), normals: make(b) };
}

let volume: THREE.Data3DTexture | null = null;

/** Volumen repetible de 64³: R cúmulos (Perlin abultado con Worley) · G erosión fina. */
export function cloudVolume(): THREE.Data3DTexture {
  if (volume) return volume;
  const N = 64, rng = makeRng(20261222);
  const lattice = (cells: number): Float32Array => Float32Array.from({ length: cells ** 3 }, () => rng());
  const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const value = (cells: number) => {
    const g = lattice(cells);
    const at = (x: number, y: number, z: number) => g[(z % cells) * cells * cells + (y % cells) * cells + (x % cells)];
    return (x: number, y: number, z: number) => {
      const fx = (x / N) * cells, fy = (y / N) * cells, fz = (z / N) * cells;
      const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
      const tx = smooth(fx - ix), ty = smooth(fy - iy), tz = smooth(fz - iz);
      const l = (a: number, b: number, t: number) => a + (b - a) * t;
      return l(
        l(l(at(ix, iy, iz), at(ix + 1, iy, iz), tx), l(at(ix, iy + 1, iz), at(ix + 1, iy + 1, iz), tx), ty),
        l(l(at(ix, iy, iz + 1), at(ix + 1, iy, iz + 1), tx), l(at(ix, iy + 1, iz + 1), at(ix + 1, iy + 1, iz + 1), tx), ty), tz);
    };
  };
  const worley = (cells: number) => {
    const px = lattice(cells), py = lattice(cells), pz = lattice(cells);
    return (x: number, y: number, z: number) => {
      const fx = (x / N) * cells, fy = (y / N) * cells, fz = (z / N) * cells;
      const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
      let best = 9;
      for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const c = ((iz + k + cells) % cells) * cells * cells + ((iy + j + cells) % cells) * cells + ((ix + i + cells) % cells);
        const dx = ix + i + px[c] - fx, dy = iy + j + py[c] - fy, dz = iz + k + pz[c] - fz;
        best = Math.min(best, dx * dx + dy * dy + dz * dz);
      }
      return Math.max(0, 1 - Math.sqrt(best));
    };
  };
  const v4 = value(4), v8 = value(8), v16 = value(16), w4 = worley(4), w8 = worley(8), w14 = worley(14);
  const shape = new Float32Array(N ** 3), fine = new Float32Array(N ** 3);
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const billow = w4(x, y, z) * 0.62 + w8(x, y, z) * 0.38;
    const perlin = v4(x, y, z) * 0.55 + v8(x, y, z) * 0.3 + v16(x, y, z) * 0.15;
    shape[i] = perlin * 0.52 + billow * 0.62;
    fine[i] = w8(x, y, z) * 0.55 + w14(x, y, z) * 0.45;
  }
  const data = new Uint8Array(N ** 3 * 2);
  [shape, fine].forEach((field, c) => {
    let lo = Infinity, hi = -Infinity;
    for (const v of field) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (let i = 0; i < field.length; i++) data[i * 2 + c] = ((field[i] - lo) / (hi - lo)) * 255;
  });
  volume = new THREE.Data3DTexture(data, N, N, N);
  volume.format = THREE.RGFormat;
  volume.wrapS = volume.wrapT = volume.wrapR = THREE.RepeatWrapping;
  volume.minFilter = volume.magFilter = THREE.LinearFilter;
  volume.unpackAlignment = 1;
  volume.needsUpdate = true;
  return volume;
}
