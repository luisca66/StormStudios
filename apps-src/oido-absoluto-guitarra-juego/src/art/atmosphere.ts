// atmosphere.ts — La luz del mundo, en un solo sitio. Nació en el Expreso Tonal
// (grados-mayores-juego/src/3d); aquí suma el modo submarino.
//
// Cielo, bruma y luz ambiente comparten los mismos uniforms y el mismo GLSL, así que el
// horizonte del domo, la niebla de cualquier material y el reflejo de los metales nunca
// se contradicen. La bruma se inyecta en los chunks de Three ANTES de compilar: todos los
// materiales del juego la heredan sin tocarlos.
//
// Truco: `UniformsUtils.clone` copia Color/Vector pero conserva por referencia los objetos
// planos. Por eso los valores de ATMO son `{x,y,z}` a secas: un solo objeto vivo que leen
// todos los materiales.

import * as THREE from "three";

interface V3 { x: number; y: number; z: number }
interface V4 extends V3 { w: number }
const v3 = (x = 0, y = 0, z = 0): { value: V3 } => ({ value: { x, y, z } });
const v4 = (x = 0, y = 0, z = 0, w = 0): { value: V4 } => ({ value: { x, y, z, w } });

export const ATMO = {
  uAtmoZenith: v3(0.1, 0.25, 0.6),
  uAtmoHorizon: v3(0.7, 0.8, 0.9),
  uAtmoGlow: v3(1, 0.7, 0.4),
  uAtmoSun: v3(0, 1, 0),        // dirección HACIA el sol
  uAtmoSunColor: v3(1, 0.9, 0.7),
  /** x densidad a ras de suelo · y caída con la altura · z altura base · w fuerza del halo */
  uAtmoFog: v4(0.0012, 0.02, 0, 0.6),
  /** x ganancia del ambiente · y sombra de nubes · z tiempo · w viento */
  uAtmoMisc: v4(1, 0.5, 0, 1),
  /** Luz ambiente barata para la vegetación (la IBL queda para lo que la luce). */
  uAmbSky: v3(0.5, 0.6, 0.7),
  uAmbGround: v3(0.2, 0.2, 0.15),
  /** Bajo el agua: x fuerza de las cáusticas · y altura de la superficie · z hondura de la luz · w encendido */
  uWater: v4(0, 21, 80, 0),
  /** Absorción por metro (rojo, verde, azul): el rojo muere primero. */
  uWaterAbs: v3(0.021, 0.0125, 0.0105),
  uWaterDeep: v3(0.008, 0.07, 0.17),
};

export function setV3(target: { value: V3 }, c: THREE.Color | THREE.Vector3, k = 1): void {
  if (c instanceof THREE.Color) { target.value.x = c.r * k; target.value.y = c.g * k; target.value.z = c.b * k; }
  else { target.value.x = c.x * k; target.value.y = c.y * k; target.value.z = c.z * k; }
}

/** Declaraciones y color de bruma. Se usa también en los ShaderMaterial propios. */
export const ATMO_GLSL = /* glsl */`
#ifndef ATMO_DECL
#define ATMO_DECL
uniform vec3 uAtmoZenith;
uniform vec3 uAtmoHorizon;
uniform vec3 uAtmoGlow;
uniform vec3 uAtmoSun;
uniform vec3 uAtmoSunColor;
uniform vec4 uAtmoFog;
uniform vec4 uAtmoMisc;
uniform vec3 uAmbSky;
uniform vec3 uAmbGround;
uniform vec4 uWater;
uniform vec3 uWaterAbs;
uniform vec3 uWaterDeep;
vec3 waterScatter(vec3 dir, float y) {
  float lit = exp(-max(uWater.y - y, 0.0) / uWater.z);
  vec3 c = mix(uAtmoHorizon, uAtmoZenith, smoothstep(-0.05, 0.85, dir.y));
  c = mix(c, uWaterDeep, smoothstep(0.12, -0.75, dir.y));
  float s = max(dot(dir, uAtmoSun), 0.0);
  c += uAtmoGlow * (pow(s, 5.0) * 0.5 + pow(s, 40.0) * 0.8);
  return c * (0.35 + 0.65 * lit);
}
// Red de luz que dibujan las olas (iteración clásica de turbulencia de agua).
float caustic(vec2 p, float t) {
  p = mod(p, 6.2831853) - 250.0;
  vec2 i = p; float c = 1.0;
  for (int n = 0; n < 3; n++) {
    float k = t * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + k) / 0.005), p.y / (cos(i.y + k) / 0.005)));
  }
  c = 1.17 - pow(c / 3.0, 1.4);
  return min(pow(abs(c), 8.0), 2.5);
}
vec3 waterLight(vec3 wp, float dist) {
  float depth = max(uWater.y - wp.y, 0.0);
  float net = caustic(wp.xz * 0.24 + wp.y * 0.03, uAtmoMisc.z * 0.55) * 0.75 + caustic(wp.zx * 0.11 + 1.7, uAtmoMisc.z * 0.4) * 0.5;
  float k = uWater.x * (1.0 - smoothstep(60.0, 150.0, dist));
  return vec3(exp(-depth * 0.008), exp(-depth * 0.0035), exp(-depth * 0.002)) * mix(1.0, 0.62 + net * 1.5, k);
}
vec3 atmoHaze(vec3 dir) {
  float s = max(dot(dir, uAtmoSun), 0.0);
  float s2 = s * s;
  float wide = s2 * s2;
  float tight = wide * wide * wide;
  return uAtmoHorizon + uAtmoGlow * (wide * 0.55 + tight * 0.9) * uAtmoFog.w;
}
float atmoFogAmount(vec3 rel) {
  float dist = length(rel);
  float b = max(uAtmoFog.y, 1e-4);
  float drop = clamp(b * rel.y, -8.0, 8.0);
  float integral = abs(drop) < 1e-3 ? 1.0 : (1.0 - exp(-drop)) / drop;
  float start = exp(-b * max(cameraPosition.y - uAtmoFog.z, -40.0));
  return 1.0 - exp(-uAtmoFog.x * dist * start * integral);
}
vec3 atmoApply(vec3 color, vec3 rel) {
  if (uWater.w > 0.5) {
    float d = length(rel);
    vec3 T = exp(-uWaterAbs * d);
    return color * T + waterScatter(rel / max(d, 1e-3), cameraPosition.y + rel.y * 0.4) * (1.0 - T);
  }
  return mix(color, atmoHaze(normalize(rel)), atmoFogAmount(rel));
}
float atmoCloudShade(vec2 p) {
  p += vec2(uAtmoMisc.z * 5.0, uAtmoMisc.z * 2.2);
  float a = sin(p.x * 0.0110 + sin(p.y * 0.0071) * 1.9);
  float b = sin(p.y * 0.0093 + sin(p.x * 0.0087 + 1.7) * 2.1);
  float c = sin((p.x + p.y) * 0.021 + a * 1.3);
  return 1.0 - uAtmoMisc.y * smoothstep(0.05, 0.62, a * b + c * 0.22);
}
#endif
`;

/** Cielo completo (con nubes, sol/luna y suelo para el reflejo). Necesita `uNoise`. */
export const SKY_GLSL = /* glsl */`
uniform sampler2D uNoise;
uniform vec4 uSkyCloud;   // cobertura · escala · brillo · altura del velo alto
uniform vec4 uSkyDisc;    // tamaño del disco · brillo · es luna · vía láctea
uniform vec3 uSkyGround;
uniform vec4 uSkyRidge;   // altura · aspereza · nieve · —
// Cordilleras lejanas: dos siluetas azuladas pintadas en el propio cielo.
vec3 skyRidges(vec3 col, vec3 dir) {
  if (uSkyRidge.x <= 0.0 || dir.y > 0.3) return col;
  float az = atan(dir.x, -dir.z) / 6.2831853;
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 q = vec2(az * (3.0 - k), 0.137 + k * 0.31);
    float h = texture2D(uNoise, q).r * 0.62 + texture2D(uNoise, q * 3.0 + 0.2).r * 0.26 * uSkyRidge.y + texture2D(uNoise, q * 11.0).r * 0.1 * uSkyRidge.y;
    h = uSkyRidge.x * (h - 0.16 - k * 0.14);
    float m = smoothstep(0.0, 0.0022, h - dir.y);
    float up = clamp(dir.y / max(h, 0.001), 0.0, 1.0);
    vec3 r = mix(uAtmoHorizon, uAtmoZenith * 0.55 + uAtmoHorizon * 0.12, (0.3 + 0.26 * k) * (0.35 + 0.65 * up));
    float snow = uSkyRidge.z * smoothstep(0.42, 0.8, up + (texture2D(uNoise, vec2(az * 16.0, dir.y * 3.0)).r - 0.5) * 0.9);
    r = mix(r, uAtmoHorizon * 0.8 + uAtmoSunColor * 0.32, snow * 0.6);
    r += uAtmoGlow * pow(max(dot(dir, uAtmoSun), 0.0), 8.0) * 0.4;
    col = mix(col, r, m);
  }
  return col;
}
float skyFbm(vec2 p) {
  return texture2D(uNoise, p).r * 0.62 + texture2D(uNoise, p * 2.7 + 0.31).r * 0.26
       + texture2D(uNoise, p * 7.1 + 0.77).g * 0.12;
}
vec3 skyBase(vec3 dir) {
  float y = max(dir.y, 0.0);
  float t = 1.0 - exp(-y * 4.2);
  vec3 col = mix(atmoHaze(dir), uAtmoZenith, t);
  float s = max(dot(dir, uAtmoSun), 0.0);
  col += uAtmoGlow * pow(s, 24.0) * 0.35 * (1.0 - t * 0.5);
  return col;
}
vec3 skyColor(vec3 dir, float detail) {
  if (dir.y < 0.0) return mix(atmoHaze(dir), uSkyGround, smoothstep(0.0, -0.14, dir.y) * detail);
  vec3 col = skyBase(dir);
  float sd = max(dot(dir, uAtmoSun), 0.0);
  // Disco: nítido, con corona.
  float disc = smoothstep(uSkyDisc.x, uSkyDisc.x + (1.0 - uSkyDisc.x) * 0.35, sd);
  vec3 sunCol = uAtmoSunColor * uSkyDisc.y * disc;
  // Cúmulos: plano a altura fija; el grosor hacia el sol da la sombra propia.
  float y = max(dir.y, 0.015);
  vec2 uv = dir.xz / (y + 0.13) * 0.105 + vec2(uAtmoMisc.z * 0.0009, uAtmoMisc.z * 0.0004);
  float cover = uSkyCloud.x;
  vec2 warp = vec2(texture2D(uNoise, uv * 1.9).r, texture2D(uNoise, uv * 1.9 + 0.5).r) - 0.5;
  float n = skyFbm(uv + warp * 0.05);
  float edge = 1.0 - cover;
  float dens = smoothstep(edge, edge + 0.1, n);
  vec2 toSun = normalize(uAtmoSun.xz + 1e-4);
  float thick = 0.0;
  for (int i = 1; i <= 3; i++) thick += max(skyFbm(uv + warp * 0.05 + toSun * 0.014 * float(i)) - edge, 0.0);
  float core = clamp((n - edge) * 3.4, 0.0, 1.0);
  float lit = exp(-thick * 3.6) * (1.0 - core * 0.35);
  float silver = pow(sd, 6.0) * (1.0 - dens * 0.75);
  vec3 cloudCol = mix(mix(uAtmoZenith, uAtmoHorizon, 0.55) * 0.66, uAtmoHorizon * 0.6 + uAtmoSunColor * 0.95, lit)
                * uSkyCloud.z + uAtmoSunColor * silver * 1.1;
  float horizonFade = smoothstep(0.015, 0.16, dir.y);
  // Velo alto de cirros, muy fino.
  float cirrus = smoothstep(0.46, 0.86, texture2D(uNoise, uv * vec2(0.22, 0.07) + 0.5).r) * uSkyCloud.w;
  col = mix(col, uAtmoHorizon + uAtmoSunColor * (0.18 + 0.7 * pow(sd, 8.0)), cirrus * horizonFade * 0.42);
  col += sunCol * (1.0 - dens * 0.92);
  col = mix(col, cloudCol, dens * horizonFade * 0.95);
  return skyRidges(col, dir);
}
`;

let installed = false;
/** Reescribe los chunks de niebla y ambiente. Llamar antes de crear el renderer. */
export function installAtmosphere(): void {
  if (installed) return;
  installed = true;
  const chunk = THREE.ShaderChunk as unknown as Record<string, string>;

  chunk.fog_pars_vertex = `#ifdef USE_FOG
    varying vec3 vFogRel;
  #endif`;
  chunk.fog_vertex = `#ifdef USE_FOG
    vFogRel = mvPosition.xyz * mat3(viewMatrix);
  #endif`;
  chunk.fog_pars_fragment = `#ifdef USE_FOG
    varying vec3 vFogRel;
    uniform vec3 fogColor;
    uniform float fogDensity;
    ${ATMO_GLSL}
  #endif`;
  chunk.fog_fragment = `#ifdef USE_FOG
    #ifdef FOG_FADE
      gl_FragColor.a *= uWater.w > 0.5 ? exp(-uWaterAbs.y * 1.6 * length(vFogRel)) : 1.0 - atmoFogAmount(vFogRel);
    #else
      // Un solo píxel sin valor (normal nula en una arista) se extendería por todo el resplandor.
      if (any(isnan(gl_FragColor.rgb)) || any(isinf(gl_FragColor.rgb))) gl_FragColor.rgb = vec3(0.0);
      gl_FragColor.rgb = atmoApply(gl_FragColor.rgb, vFogRel);
    #endif
  #endif`;

  chunk.lights_fragment_begin = chunk.lights_fragment_begin.replace(
    "getDirectionalLightInfo( directionalLight, directLight );",
    `getDirectionalLightInfo( directionalLight, directLight );
    #ifdef USE_FOG
      if (uWater.w > 0.5) directLight.color *= waterLight(vFogRel + cameraPosition, length(vFogRel));
      else if (uAtmoMisc.y > 0.0) directLight.color *= atmoCloudShade(vFogRel.xz + cameraPosition.xz);
    #endif`,
  );
  // La ganancia del ambiente es global sin recorrer materiales.
  chunk.envmap_physical_pars_fragment = "uniform vec4 uEnvGain;\n"
    + chunk.envmap_physical_pars_fragment
      .replace("PI * envMapColor.rgb * envMapIntensity", "PI * envMapColor.rgb * envMapIntensity * uEnvGain.x")
      .replace("return envMapColor.rgb * envMapIntensity;", "return envMapColor.rgb * envMapIntensity * uEnvGain.y;");

  for (const lib of Object.values(THREE.ShaderLib) as Array<{ uniforms: Record<string, unknown> }>) {
    if (lib.uniforms && "fogColor" in lib.uniforms) Object.assign(lib.uniforms, ATMO, { uEnvGain: ENV_GAIN });
  }
}

/** x: difuso · y: reflejo. */
export const ENV_GAIN = v4(1, 1, 0, 0);

// ---------------------------------------------------------------------------------------
// Texturas de ruido: se calculan una vez, repiten sin costura y las usa todo el mundo.
// ---------------------------------------------------------------------------------------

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
