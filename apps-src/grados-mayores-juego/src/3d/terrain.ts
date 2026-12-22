// terrain.ts — El relieve: una rejilla de MUNDO centrada en la vía.
//
// Como la vía es una función x(z), cada fila de la rejilla toma su centro de la spline y
// las columnas se abren en abanico hasta ±1500 u. Cerca del balasto el suelo es plano (por
// ahí pasan el apartadero y el tren de carga, a ±13 u); más allá crecen lomas y montañas.
// `height()` es la única verdad: árboles, hierba, agua y modelos preguntan aquí.

import * as THREE from "three";
import { SEGMENT_LENGTH, type BiomeId } from "@/config";
import { ATMO, ATMO_GLSL, noiseTextures } from "./atmosphere";
import { makeRng, newTrackFrame, type TrackFrame, type TrackManager } from "./track";

export const TILE = 140;
const ROWS = 28;
const FLAT = 21;            // medio ancho llano junto a la vía
const BASE = -0.74;         // el suelo, bajo la cabeza del riel

export interface Pad { x: number; z: number; inner: number; outer: number }
export interface StationPad { x: number; z: number; dx: number; dz: number; half: number; length: number }

/** Barranca de la Sierra (ver scenery.ts): distancias absolutas de vía. */
export const GORGE = { chunk: 3, from: 40, to: 110, depth: 32, span: 18 };

/** Túnel de la Sierra: el relieve se levanta a sus costados y el cerro deja de estar suelto. */
export const TUNNEL = { start: SEGMENT_LENGTH * 1.45, length: 38 };

interface Ground {
  a: string; b: string; dry: string; rock: string; rock2: string;
  hills: number; hillSize: number; mountains: number; mountainSize: number;
  snow: number; fields: number; strata: number; wet: string;
}

export const GROUND: Record<BiomeId, Ground> = {
  VALLE: { a: "#465c22", b: "#66752f", dry: "#8f7d45", rock: "#8a8069", rock2: "#5f5a4c", hills: 15, hillSize: 150, mountains: 150, mountainSize: 620, snow: 9999, fields: 1, strata: 0, wet: "#5a4c34" },
  SIERRA: { a: "#31471f", b: "#4a5a2c", dry: "#5a5033", rock: "#7d7f80", rock2: "#4d5052", hills: 30, hillSize: 130, mountains: 420, mountainSize: 560, snow: 175, fields: 0, strata: 0.25, wet: "#3e3a2c" },
  DESIERTO: { a: "#94704e", b: "#7e5638", dry: "#ab8a60", rock: "#9c6142", rock2: "#6b3b29", hills: 7, hillSize: 120, mountains: 170, mountainSize: 430, snow: 9999, fields: 0, strata: 1, wet: "#8a5a38" },
  COSTA: { a: "#66783a", b: "#86874e", dry: "#cdba8c", rock: "#a89c84", rock2: "#6e675a", hills: 26, hillSize: 170, mountains: 130, mountainSize: 480, snow: 9999, fields: 0, strata: 0.35, wet: "#a88f66" },
  PARAMO: { a: "#c9d3e2", b: "#aebdd2", dry: "#7d7a6e", rock: "#666c7a", rock2: "#3f4450", hills: 14, hillSize: 140, mountains: 380, mountainSize: 600, snow: -99, fields: 0, strata: 0.2, wet: "#8fa6bd" },
};

/** Columnas: finas junto a la vía y cada vez más abiertas. */
const COLUMNS: number[] = (() => {
  const half = [0, 2.4, 4.4, 7, 10, 13.5, 17.5, 22];
  while (half[half.length - 1] < 1500) half.push(half[half.length - 1] * 1.095);
  return [...half.slice(1).reverse().map((v) => -v), ...half];
})();

export class TerrainField {
  biome: BiomeId = "VALLE";
  seaSide = 1;
  private perm = new Uint8Array(512);
  private readonly frame: TrackFrame = newTrackFrame();
  private pads: Pad[] = [];
  private station: StationPad | null = null;

  constructor(readonly track: TrackManager) {}

  reset(biome: BiomeId, seed: number, seaSide: number): void {
    this.biome = biome;
    this.seaSide = seaSide;
    this.pads = [];
    this.station = null;
    const rng = makeRng(seed + 9091);
    const p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255];
  }

  clearPads(): void { this.pads = []; }
  addPad(pad: Pad): void { this.pads.push(pad); }
  setStation(pad: StationPad | null): void { this.station = pad; }

  /** Ruido de gradiente 2D, −1…1. */
  noise(x: number, y: number): number {
    const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const P = this.perm, xi = X & 255, yi = Y & 255;
    const g = (h: number, dx: number, dy: number): number => {
      switch (h & 7) {
        case 0: return dx + dy; case 1: return dx - dy; case 2: return -dx + dy; case 3: return -dx - dy;
        case 4: return dx * 1.414; case 5: return -dx * 1.414; case 6: return dy * 1.414; default: return -dy * 1.414;
      }
    };
    const a = P[P[xi] + yi], b = P[P[xi + 1] + yi], c = P[P[xi] + yi + 1], d = P[P[xi + 1] + yi + 1];
    const top = g(a, fx, fy) + (g(b, fx - 1, fy) - g(a, fx, fy)) * u;
    const bot = g(c, fx, fy - 1) + (g(d, fx - 1, fy - 1) - g(c, fx, fy - 1)) * u;
    return top + (bot - top) * v;
  }

  private fbm(x: number, y: number, octaves: number): number {
    let sum = 0, amp = 0.5;
    for (let i = 0; i < octaves; i++) { sum += this.noise(x, y) * amp; x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; amp *= 0.5; }
    return sum;
  }

  private ridged(x: number, y: number, octaves: number): number {
    let sum = 0, amp = 0.55, prev = 1;
    for (let i = 0; i < octaves; i++) {
      const v = this.noise(x, y);
      let n = 1 - Math.sqrt(v * v + 0.006);
      n *= n;
      sum += n * amp * prev; prev = n;
      x = x * 2.07 + 5.3; y = y * 2.07 + 11.9; amp *= 0.5;
    }
    return sum;
  }

  /** Cauce del Valle: a la derecha de la vía, con meandros que respetan el molino. */
  riverCenter(dist: number): number {
    const phase = ((dist - SEGMENT_LENGTH * 2.55) / (SEGMENT_LENGTH * 4)) * Math.PI * 2;
    return 44 + 11 * Math.sin(phase * 2) + 5 * Math.sin(phase * 3);
  }

  /** Nivel del agua en esta fila, o null si el bioma no tiene. */
  waterLevel(rowY: number): number | null {
    if (this.biome === "VALLE") return rowY - 2.05;
    if (this.biome === "COSTA") return -1.2;
    return null;
  }

  row(z: number): TrackFrame { this.track.frameAtZ(z, this.frame); return this.frame; }

  height(x: number, z: number): number { return this.heightFrom(this.row(z), x, z); }

  heightFrom(f: TrackFrame, x: number, z: number): number {
    const lat = (x - f.pos.x) * Math.abs(f.tan.z);
    const a = Math.abs(lat);
    const base = f.pos.y + BASE;
    const g = GROUND[this.biome];
    let h = 0;
    if (a > FLAT) {
      const near = THREE.MathUtils.smoothstep(a, FLAT, 115);
      const far = THREE.MathUtils.smoothstep(a, 130, 760);
      const n = this.fbm(x / g.hillSize, z / g.hillSize, 4);
      h += near * (n * 1.5 + 0.28) * g.hills;
      if (far > 0) h += far * this.mountains(x, z, g);
      h += near * this.noise(x / 17, z / 17) * 0.7;
    } else if (a > 4.2) h += this.noise(x / 9, z / 9) * 0.1 * THREE.MathUtils.smoothstep(a, 4.2, 9) - 0.06;

    // Claros para los edificios y la Terminal.
    for (const p of this.pads) {
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < p.outer) h *= THREE.MathUtils.smoothstep(d, p.inner, p.outer);
    }
    if (this.station) {
      const s = this.station;
      const rx = x - s.x, rz = z - s.z;
      const along = rx * s.dx + rz * s.dz, across = Math.abs(rx * -s.dz + rz * s.dx);
      const out = Math.max(across - s.half, -along - 60, along - s.length, 0);
      if (out < 90) h = h * THREE.MathUtils.smoothstep(out, 0, 90) - 0.12 * (1 - THREE.MathUtils.smoothstep(out, 0, 20));
    }

    if (this.biome === "VALLE" && lat > 12 && lat < 100) {
      const r = Math.abs(lat - this.riverCenter(f.dist));
      const bank = 1 - THREE.MathUtils.smoothstep(r, 5.5, 17);
      h = h * (1 - bank) - 4.2 * bank;
    }
    if (this.biome === "COSTA") {
      const seaward = lat * this.seaSide;
      if (seaward > 20) {
        const drop = THREE.MathUtils.smoothstep(seaward, 21, 60);
        const shore = -drop * (base + 6.5) + this.noise(x / 30, z / 30) * 0.7 * (1 - drop) ;
        return base + shore - Math.max(0, seaward - 60) * 0.05;
      }
    }
    if (this.biome === "SIERRA") {
      const past = Math.max(TUNNEL.start + 5 - f.dist, f.dist - TUNNEL.start - TUNNEL.length + 5, 0);
      if (past < 70 && a > 10) {
        const along = 1 - THREE.MathUtils.smoothstep(past, 0, 14 + Math.min(56, a * 0.7));
        const across = THREE.MathUtils.smoothstep(a, 11, 40) * (1 - THREE.MathUtils.smoothstep(a, 90, 260));
        h += along * across * (27 + this.noise(x / 24, z / 24) * 9 + this.noise(x / 9, z / 9) * 2.5);
      }
      const u = (f.dist - GORGE.chunk * SEGMENT_LENGTH - GORGE.from) / (GORGE.to - GORGE.from);
      if (u > 0 && u < 1) {
        const reach = 1 - THREE.MathUtils.smoothstep(a, 170, 330);
        h -= GORGE.depth * Math.sqrt(Math.sin(Math.PI * u)) * reach * (1 + 0.12 * this.noise(x / 22, z / 22));
      }
    }
    return base + h;
  }

  private mountains(x: number, z: number, g: Ground): number {
    const u = x / g.mountainSize, v = z / g.mountainSize;
    if (this.biome === "DESIERTO") {
      // Mesas: el ruido se aplana arriba y cae en cantil.
      const n = this.fbm(u * 1.5, v * 1.5, 3) + 0.1;
      const t1 = THREE.MathUtils.smoothstep(n, 0.05, 0.11), t2 = THREE.MathUtils.smoothstep(n, 0.2, 0.25);
      return (t1 * 0.5 + t2 * 0.42) * g.mountains + this.fbm(u * 9, v * 9, 2) * 14 * t1;
    }
    if (this.biome === "VALLE" || this.biome === "COSTA") {
      return (this.fbm(u, v, 4) * 0.9 + 0.38) * g.mountains;
    }
    return Math.pow(this.ridged(u, v, 5), 1.55) * g.mountains;
  }
}

// ---------------------------------------------------------------------------------------
// Material del suelo
// ---------------------------------------------------------------------------------------

export function terrainMaterial(biome: BiomeId): THREE.MeshStandardMaterial {
  const g = GROUND[biome];
  const { noise, normals } = noiseTextures();
  const c = (hex: string) => ({ value: new THREE.Color(hex) });
  const uniforms = {
    uNoise: { value: noise }, uNormals: { value: normals },
    uA: c(g.a), uB: c(g.b), uDry: c(g.dry), uRock: c(g.rock), uRock2: c(g.rock2), uWet: c(g.wet),
    uG: { value: new THREE.Vector4(g.snow, g.fields, g.strata, biome === "PARAMO" ? 1 : 0) },
  };
  const material = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aMask;\nvarying vec3 vMask;\nvarying vec3 vWN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvMask = aMask; vWN = objectNormal;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform sampler2D uNoise; uniform sampler2D uNormals;
        uniform vec3 uA; uniform vec3 uB; uniform vec3 uDry; uniform vec3 uRock; uniform vec3 uRock2; uniform vec3 uWet;
        uniform vec4 uG;
        varying vec3 vMask; varying vec3 vWN;
        float tRough; vec3 tNormal;
        float cellHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 9371.7); }`)
      .replace("#include <map_fragment>", `
        vec3 wp = vFogRel + cameraPosition;
        float dist = length(vFogRel);
        vec3 wn = normalize(vWN);
        vec4 macro = texture2D(uNoise, wp.xz * 0.0021);
        vec4 mid = texture2D(uNoise, wp.xz * 0.019 + 0.3);
        vec4 fine = texture2D(uNoise, wp.xz * 0.23);
        float nearK = 1.0 - smoothstep(25.0, 160.0, dist);
        // Hierba / arena / nieve de base
        vec3 col = mix(uA, uB, smoothstep(0.3, 0.7, macro.r * 0.6 + mid.r * 0.4));
        col = mix(col, uDry, smoothstep(0.58, 0.82, mid.r * 0.55 + macro.a * 0.5) * 0.7);
        col *= 0.5 + 0.95 * mix(mid.g, fine.g, 0.35 + 0.35 * nearK);
        col *= 0.8 + 0.4 * texture2D(uNoise, wp.xz * 0.071).r;
        // Bajo el manto de hierba el suelo queda en penumbra.
        col *= mix(1.0, 0.66, uG.w > 0.5 || uG.z > 0.9 ? 0.0 : 1.0 - smoothstep(45.0, 85.0, vMask.x));
        tRough = 0.96;
        // Campos de cultivo a lo lejos
        if (uG.y > 0.5) {
          vec2 q = mat2(0.94, 0.34, -0.34, 0.94) * wp.xz;
          vec2 cell = floor(q / vec2(74.0, 118.0) + vec2(cellHash(vec2(floor(q.y / 118.0), 3.0)), 0.0));
          float h = cellHash(cell);
          vec2 fq = fract(q / vec2(74.0, 118.0) + vec2(cellHash(vec2(floor(q.y / 118.0), 3.0)), 0.0));
          float edge = min(min(fq.x, 1.0 - fq.x) * 74.0, min(fq.y, 1.0 - fq.y) * 118.0);
          vec3 crop = h < 0.3 ? vec3(0.34, 0.24, 0.075) : h < 0.52 ? vec3(0.1, 0.16, 0.035) : h < 0.7 ? vec3(0.24, 0.21, 0.08) : h < 0.82 ? vec3(0.12, 0.075, 0.042) : col;
          float rows = 0.84 + 0.16 * sin((h > 0.5 ? q.x : q.y) * 2.4) * (1.0 - smoothstep(60.0, 260.0, dist));
          float k = smoothstep(66.0, 92.0, vMask.x) * smoothstep(0.93, 0.975, wn.y) * step(0.05, vMask.y);
          col = mix(col, crop * rows * (0.8 + 0.4 * mid.g), k * 0.85);
          col = mix(col, vec3(0.05, 0.085, 0.022), k * (1.0 - smoothstep(1.6, 3.4, edge)));
        }
        // Roca en las pendientes, con estratos en desierto y cantiles
        float steep = 1.0 - smoothstep(0.62, 0.84, wn.y + (mid.r - 0.5) * 0.24);
        float bands = texture2D(uNoise, vec2(wp.y * 0.021 + mid.r * 0.06, 0.37)).r * 0.6 + texture2D(uNoise, vec2(wp.y * 0.083 + mid.r * 0.1, 0.71)).r * 0.4;
        vec3 rock = mix(uRock2, uRock, mix(mid.g * 0.7 + macro.r * 0.4, smoothstep(0.3, 0.68, bands), uG.z));
        rock *= 0.72 + 0.5 * texture2D(uNoise, vec2(wp.x + wp.z, wp.y * 1.6) * 0.017).g;
        col = mix(col, rock, steep);
        // Nieve: cumbres de la Sierra, todo el Páramo
        float snowLine = smoothstep(uG.x - 40.0, uG.x + 60.0, wp.y + (mid.r - 0.5) * 130.0) * smoothstep(0.5, 0.74, wn.y + (mid.g - 0.5) * 0.2);
        col = mix(col, vec3(0.8, 0.85, 0.93), snowLine * (uG.w > 0.5 ? 0.82 : 1.0));
        tRough = mix(tRough, 0.62, snowLine);
        // Orillas húmedas
        float wet = (1.0 - smoothstep(0.0, 1.1, vMask.y)) * step(vMask.y, 90.0);
        col = mix(col, uWet * (0.6 + 0.6 * fine.g), wet * 0.9);
        tRough = mix(tRough, 0.45, wet * 0.6);
        // Senda de servicio: grava apisonada junto al balasto
        float path = 1.0 - smoothstep(3.0, 5.6, vMask.x + (fine.r - 0.5) * 2.6 + (mid.g - 0.5) * 2.0);
        float peb = fine.b;
        col = mix(col, mix(vec3(0.13, 0.11, 0.085), vec3(0.34, 0.3, 0.24), peb * 0.7 + fine.g * 0.3), path * (uG.w > 0.5 ? 0.55 : 0.88));
        // Relieve fino
        vec4 nA = texture2D(uNormals, wp.xz * 0.23) * 2.0 - 1.0;
        vec4 nB = texture2D(uNormals, wp.xz * 0.019 + 0.3) * 2.0 - 1.0;
        vec2 bump = nB.xy * 0.55 + (nA.xy * (0.5 - 0.3 * snowLine) + nA.zw * path * 0.6) * nearK;
        bump += steep * (texture2D(uNormals, vec2(wp.x + wp.z, wp.y * 1.4) * 0.03).xy * 2.0 - 1.0) * 1.1;
        tNormal = normalize(wn + vec3(bump.x, 0.0, bump.y) * 0.62);
        diffuseColor.rgb = col;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = tRough;")
      .replace("#include <normal_fragment_maps>", "normal = normalize((viewMatrix * vec4(tNormal, 0.0)).xyz);")
      // `vFogRel` se declara en fog_pars, que va después: se adelanta.
      .replace("#include <clipping_planes_pars_fragment>", "#include <clipping_planes_pars_fragment>");
  };
  material.customProgramCacheKey = () => "terreno";
  return material;
}

/** Agua compartida por río, mar y lagos: el color sale del cielo y del fondo. */
export function waterMaterial(sea: boolean): THREE.ShaderMaterial {
  const { noise, normals } = noiseTextures();
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      ...waterAtmo(), uNoise: { value: noise }, uNormals: { value: normals },
      uDeep: { value: new THREE.Color(sea ? "#04303f" : "#10281f") },
      uShallow: { value: new THREE.Color(sea ? "#2fa39a" : "#4a5f3a") },
      uSea: { value: sea ? 1 : 0 },
    },
    vertexShader: /* glsl */`
      attribute float aDepth; varying float vDepthW; varying vec3 vRel;
      uniform float uSea; uniform vec4 uAtmoMisc;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        float t = uAtmoMisc.z;
        float k = uSea * smoothstep(0.4, 5.0, aDepth);
        w.y += k * (sin(w.x * 0.11 + t * 1.1) * 0.22 + sin(w.z * 0.16 - t * 0.9 + w.x * 0.05) * 0.18);
        vDepthW = aDepth; vRel = w.xyz - cameraPosition;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      ${ATMO_GLSL}
      uniform sampler2D uNoise; uniform sampler2D uNormals; uniform vec3 uDeep; uniform vec3 uShallow; uniform float uSea;
      varying float vDepthW; varying vec3 vRel;
      void main() {
        vec3 p = vRel + cameraPosition; float dist = length(vRel); vec3 V = vRel / dist; float t = uAtmoMisc.z;
        vec2 flow = uSea > 0.5 ? vec2(0.012, 0.018) : vec2(0.0, 0.045);
        vec2 n1 = texture2D(uNormals, p.xz * 0.045 + flow * t).xy * 2.0 - 1.0;
        vec2 n2 = texture2D(uNormals, p.zx * 0.021 - flow.yx * t * 0.7).xy * 2.0 - 1.0;
        vec2 n3 = texture2D(uNormals, p.xz * 0.19 + flow * t * 2.6).xy * 2.0 - 1.0;
        float calm = mix(0.3, 0.08, smoothstep(60.0, 700.0, dist));
        vec3 N = normalize(vec3((n1 + n2 * 1.2 + n3 * 0.5) * calm * (uSea > 0.5 ? 1.0 : 0.55), 1.0).xzy);
        vec3 R = reflect(V, N); R.y = abs(R.y);
        float fres = 0.02 + 0.98 * pow(1.0 - max(dot(-V, N), 0.0), 5.0);
        float ty = 1.0 - exp(-R.y * 4.2);
        vec3 sky = mix(atmoHaze(R), uAtmoZenith, ty);
        float cloud = texture2D(uNoise, R.xz / (R.y + 0.2) * 0.06 + t * 0.0011).r;
        sky = mix(sky, uAtmoHorizon + uAtmoSunColor * 0.3, smoothstep(0.52, 0.75, cloud) * 0.5);
        float d = clamp(vDepthW, 0.0, 12.0);
        vec3 light = uAmbSky + uAtmoSunColor * max(uAtmoSun.y, 0.05) * 0.8;
        vec3 body = mix(uShallow, uDeep, 1.0 - exp(-d * (uSea > 0.5 ? 0.42 : 0.8))) * light;
        body += uShallow * uAtmoSunColor * pow(max(dot(V, uAtmoSun), 0.0), 3.0) * 0.12;
        vec3 col = mix(body, sky, fres);
        float spec = pow(max(dot(R, uAtmoSun), 0.0), 420.0) * 26.0 + pow(max(dot(R, uAtmoSun), 0.0), 60.0) * 0.7;
        float shade = atmoCloudShade(p.xz);
        col += uAtmoSunColor * spec * shade;
        // Espuma en la orilla y crestas dispersas
        float fn = texture2D(uNoise, p.xz * 0.11 + flow * t).r * 0.6 + texture2D(uNoise, p.xz * 0.37 - flow * t * 2.0).g * 0.4;
        float lap = sin(vDepthW * 3.4 + t * 1.3 + fn * 5.0) * 0.5 + 0.5;
        float foam = smoothstep(0.42, 0.7, fn + lap * 0.25) * (1.0 - smoothstep(0.1, uSea > 0.5 ? 1.9 : 0.5, vDepthW)) * (uSea > 0.5 ? 1.0 : 0.35);
        foam += uSea * smoothstep(0.7, 0.86, fn) * smoothstep(3.0, 7.0, vDepthW) * 0.3;
        col = mix(col, (uAmbSky + uAtmoSunColor * 0.6 * shade) * 0.8, clamp(foam, 0.0, 1.0));
        float alpha = clamp(smoothstep(-0.05, uSea > 0.5 ? 1.3 : 0.9, vDepthW) * 0.95 + fres * 0.3 + foam, 0.0, 1.0) * step(-0.05, vDepthW);
        gl_FragColor = vec4(atmoApply(col, vRel), alpha);
      }`,
  });
}

function waterAtmo(): typeof ATMO { return { ...ATMO }; }

interface Tile { index: number; ground: THREE.Mesh; water: THREE.Mesh | null; dirty: boolean }

/** Losetas de relieve por delante del tren. Una por cuadro como mucho. */
export class TerrainTiles {
  private readonly tiles = new Map<number, Tile>();
  private ground: THREE.MeshStandardMaterial | null = null;
  private water: THREE.ShaderMaterial | null = null;
  onTile: ((index: number, group: THREE.Mesh) => void) | null = null;
  onDrop: ((index: number) => void) | null = null;

  constructor(private readonly scene: THREE.Scene, private readonly field: TerrainField) {}

  reset(): void {
    this.clear();
    const biome = this.field.biome;
    this.ground = terrainMaterial(biome);
    if (biome === "COSTA" || biome === "VALLE") this.water = waterMaterial(biome === "COSTA");
  }

  /** Rehace las losetas (la Terminal aplana su sitio), poco a poco. */
  invalidate(): void { for (const t of this.tiles.values()) t.dirty = true; }

  /** @param budget losetas nuevas por llamada. */
  update(trainZ: number, ahead: number, budget = 1): void {
    const current = Math.floor(-trainZ / TILE);
    for (const [index, tile] of this.tiles) {
      if (index < current - 2 || index > current + ahead) { this.drop(tile); this.tiles.delete(index); }
    }
    for (let i = current - 2; i <= current + ahead && budget > 0; i++) {
      const tile = this.tiles.get(i);
      if (tile && !tile.dirty) continue;
      if (tile) { this.drop(tile); this.tiles.delete(i); }
      this.build(i);
      budget -= 1;
    }
  }

  private build(index: number): void {
    const field = this.field;
    const cols = COLUMNS.length, rows = ROWS + 1, step = TILE / ROWS;
    const z0 = -index * TILE;
    const w = cols, H = new Float32Array((rows + 2) * w), X = new Float32Array((rows + 2) * w);
    const positions = new Float32Array(rows * cols * 3), normals = new Float32Array(rows * cols * 3), mask = new Float32Array(rows * cols * 3);
    const depth = new Float32Array(rows * cols), waterPos = new Float32Array(rows * cols * 3);
    const rowWater: Array<number | null> = [];
    for (let r = -1; r <= rows; r++) {
      const z = z0 - r * step;
      const f = field.row(z);
      const cx = f.pos.x;
      if (r >= 0 && r < rows) rowWater.push(field.waterLevel(f.pos.y));
      for (let c = 0; c < cols; c++) {
        const x = cx + COLUMNS[c], k = (r + 1) * w + c;
        X[k] = x; H[k] = field.heightFrom(f, x, z);
      }
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = (r * cols + c), k = (r + 1) * w + c, p = i * 3;
      const l = c > 0 ? k - 1 : k, rr = c < cols - 1 ? k + 1 : k;
      const dx = (H[rr] - H[l]) / (X[rr] - X[l]);
      // La fila vecina está corrida en x por la curva: se corrige con la pendiente en x.
      const dz = (H[k + w] - H[k - w] - dx * (X[k + w] - X[k - w])) / (2 * step);
      const inv = 1 / Math.hypot(dx, 1, dz);
      positions[p] = X[k]; positions[p + 1] = H[k]; positions[p + 2] = z0 - r * step;
      normals[p] = -dx * inv; normals[p + 1] = inv; normals[p + 2] = dz * inv;
      const level = rowWater[r];
      mask[p] = Math.abs(COLUMNS[c]);
      mask[p + 1] = level === null ? 99 : H[k] - level;
      mask[p + 2] = 0;
      if (level !== null) {
        waterPos[p] = X[k]; waterPos[p + 1] = level; waterPos[p + 2] = positions[p + 2];
        depth[i] = level - H[k];
      }
    }
    const indices: number[] = [], waterIdx: number[] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c, b = a + cols;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
      if (this.water && Math.max(depth[a], depth[a + 1], depth[b], depth[b + 1]) > -0.4) {
        // En el Valle el agua es solo el cauce: las hondonadas lejanas se quedan secas.
        const lat = Math.abs(COLUMNS[c]);
        if (field.biome === "COSTA" ? COLUMNS[c] * field.seaSide > 15 : COLUMNS[c] > 10 && lat < 92) waterIdx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    geometry.setAttribute("aMask", new THREE.BufferAttribute(mask, 3));
    geometry.setIndex(indices);
    const ground = new THREE.Mesh(geometry, this.ground!);
    ground.receiveShadow = true;
    ground.name = `relieve ${index}`;
    this.scene.add(ground);
    let water: THREE.Mesh | null = null;
    if (waterIdx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(waterPos, 3));
      g.setAttribute("aDepth", new THREE.BufferAttribute(depth, 1));
      g.setIndex(waterIdx);
      water = new THREE.Mesh(g, this.water!);
      water.renderOrder = 1;
      this.scene.add(water);
    }
    this.tiles.set(index, { index, ground, water, dirty: false });
    this.onTile?.(index, ground);
  }

  private drop(tile: Tile): void {
    this.scene.remove(tile.ground);
    tile.ground.geometry.dispose();
    if (tile.water) { this.scene.remove(tile.water); tile.water.geometry.dispose(); }
    this.onDrop?.(tile.index);
  }

  clear(): void {
    for (const tile of this.tiles.values()) this.drop(tile);
    this.tiles.clear();
    this.ground?.dispose();
    this.water?.dispose();
    this.ground = null;
    this.water = null;
  }
}
