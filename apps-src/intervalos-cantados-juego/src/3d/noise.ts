// noise.ts — Azar con semilla, ruido por CPU y la textura de ruido que comparten los materiales.
import * as THREE from "three";

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(x: number, y: number, s: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Ruido de valor; con `period` se repite sin costura. */
export function vnoise(x: number, y: number, seed = 1, period = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const w = (n: number) => (period ? mod(n, period) : n);
  const a = hash(w(xi), w(yi), seed), b = hash(w(xi + 1), w(yi), seed);
  const c = hash(w(xi), w(yi + 1), seed), d = hash(w(xi + 1), w(yi + 1), seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm(x: number, y: number, oct = 5, seed = 1, period = 0): number {
  let s = 0, a = 0.5, n = 0, p = period;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(x, y, seed + i, p);
    n += a; a *= 0.5; x *= 2; y *= 2; p *= 2;
  }
  return s / n;
}

/** Crestas afiladas, para montañas y roca. */
export function ridged(x: number, y: number, oct = 5, seed = 1): number {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) {
    const r = 1 - Math.abs(vnoise(x, y, seed + i) * 2 - 1);
    s += a * r * r; n += a; a *= 0.5; x *= 2.03; y *= 2.03;
  }
  return s / n;
}

let cached: THREE.DataTexture | null = null;

/** R: nubes suaves · G: grietas · B: grano fino · A: manchas grandes. */
export function noiseTexture(): THREE.DataTexture {
  if (cached) return cached;
  const N = 256;
  const data = new Uint8Array(N * N * 4);
  const cells: [number, number][] = [];
  const r = rng(7), C = 9;
  for (let i = 0; i < C * C; i++) cells.push([(i % C) + r(), Math.floor(i / C) + r()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N;
    // Distancia al borde de celda: grietas naturales y repetibles.
    const px = u * C, py = v * C, cx = Math.floor(px), cy = Math.floor(py);
    let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const gx = cx + i, gy = cy + j;
      const c = cells[mod(gy, C) * C + mod(gx, C)];
      const d = Math.hypot(c[0] - mod(gx, C) + gx - px, c[1] - mod(gy, C) + gy - py);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    const k = (y * N + x) * 4;
    const st = (n: number, g: number) => Math.max(0, Math.min(255, ((n - 0.5) * g + 0.5) * 255));
    data[k] = st(fbm(u * 6, v * 6, 5, 3, 6), 1.7);
    data[k + 1] = Math.min(255, (d2 - d1) * 1.6 * 255);
    data[k + 2] = st(fbm(u * 48, v * 48, 2, 11, 48), 1.4);
    data[k + 3] = st(fbm(u * 3, v * 3, 3, 23, 3), 1.8);
  }
  cached = new THREE.DataTexture(data, N, N);
  cached.wrapS = cached.wrapT = THREE.RepeatWrapping;
  cached.magFilter = THREE.LinearFilter;
  cached.minFilter = THREE.LinearMipmapLinearFilter;
  cached.generateMipmaps = true;
  cached.anisotropy = 4;
  cached.userData.shared = true;
  cached.needsUpdate = true;
  return cached;
}
