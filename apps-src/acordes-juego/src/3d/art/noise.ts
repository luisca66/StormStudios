// noise.ts — Ruido en mosaico (una sola vez) para roca, metal, cristal, humo y agua.
// noise: r suave · g grano · b grumos · a crestas. normals: xy del grano · zw de los grumos.

import * as THREE from "three";

const N = 256;

export function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function valueTile(freq: number, seed: number): (u: number, v: number) => number {
  const rng = makeRng(seed), g = new Float32Array(freq * freq);
  for (let i = 0; i < 8; i++) rng();
  for (let i = 0; i < g.length; i++) g[i] = rng();
  return (u, v) => {
    const x = u * freq, y = v * freq, x0 = Math.floor(x), y0 = Math.floor(y);
    let fx = x - x0, fy = y - y0;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const at = (i: number, j: number) => g[(((j % freq) + freq) % freq) * freq + (((i % freq) + freq) % freq)];
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return a + (b - a) * fy;
  };
}

function fbm(base: number, octaves: number, seed: number, ridged = false): Float32Array {
  const out = new Float32Array(N * N);
  let amp = 0.5, total = 0;
  for (let o = 0; o < octaves; o++) {
    const f = valueTile(Math.min(N, base << o), seed + o * 17);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = f(x / N, y / N);
      out[y * N + x] += amp * (ridged ? 1 - Math.abs(v * 2 - 1) : v);
    }
    total += amp; amp *= 0.5;
  }
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < out.length; i++) { out[i] /= total; lo = Math.min(lo, out[i]); hi = Math.max(hi, out[i]); }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo);
  return out;
}

let set: { noise: THREE.DataTexture; normals: THREE.DataTexture } | null = null;

export function noiseTextures(): { noise: THREE.DataTexture; normals: THREE.DataTexture } {
  if (set) return set;
  const soft = fbm(4, 6, 11), grain = fbm(24, 4, 53), lumps = fbm(10, 3, 7), ridge = fbm(5, 5, 91, true);
  const a = new Uint8Array(N * N * 4), b = new Uint8Array(N * N * 4);
  const at = (t: Float32Array, x: number, y: number) => t[((y + N) % N) * N + ((x + N) % N)];
  const slope = (t: Float32Array, x: number, y: number, k: number): [number, number] => [
    THREE.MathUtils.clamp((at(t, x - 1, y) - at(t, x + 1, y)) * k, -1, 1) * 127 + 128,
    THREE.MathUtils.clamp((at(t, x, y - 1) - at(t, x, y + 1)) * k, -1, 1) * 127 + 128,
  ];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, k = i * 4;
    a[k] = soft[i] * 255; a[k + 1] = grain[i] * 255; a[k + 2] = lumps[i] * 255; a[k + 3] = ridge[i] * 255;
    const g = slope(grain, x, y, 2.2), p = slope(ridge, x, y, 3.4);
    b[k] = g[0]; b[k + 1] = g[1]; b[k + 2] = p[0]; b[k + 3] = p[1];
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
