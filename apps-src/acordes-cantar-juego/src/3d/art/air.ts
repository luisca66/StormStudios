// air.ts — El aire del ascenso: una sola fuente de luz, bruma y color para todo el juego.
//
// Subir es vivir un día entero: amanecer en el valle, mañana sobre las nubes, mediodía entre
// torres de cúmulos, noche de auroras y sol desnudo al borde del espacio. Cielo, nubes, bruma
// y materiales leen los mismos uniforms, así que nunca se contradicen.
//
// Truco heredado del Expreso Tonal: `UniformsUtils.clone` conserva por referencia los objetos
// planos; por eso los valores son `{x,y,z}` a secas y un solo objeto vivo sirve a todos.

import * as THREE from "three";

interface V3 { x: number; y: number; z: number }
interface V4 extends V3 { w: number }
const v3 = (x = 0, y = 0, z = 0): { value: V3 } => ({ value: { x, y, z } });
const v4 = (x = 0, y = 0, z = 0, w = 0): { value: V4 } => ({ value: { x, y, z, w } });

export const AIR = {
  uAirZenith: v3(), uAirHorizon: v3(), uAirGlow: v3(),
  /** Dirección HACIA el sol (puede quedar bajo el horizonte). */
  uAirSun: v3(0, 1, 0),
  /** Luz principal: el sol, o la luna cuando se pone. */
  uAirKey: v3(0, 1, 0), uAirKeyColor: v3(1, 1, 1),
  uAmbSky: v3(), uAmbGround: v3(),
  /** x densidad a ras de suelo · y caída con la altura · z densidad general · w fuerza del halo solar */
  uAirFog: v4(0.002, 0.03, 0.0004, 1),
  /** x tiempo · y espacio (0–1) · z estrellas · w aurora */
  uAirMisc: v4(),
  /** Fuego del quemador sobre lo que rodea al globo: xyz posición · w intensidad */
  uAirFire: v4(),
};

export const AIR_GLSL = /* glsl */`
#ifndef AIR_DECL
#define AIR_DECL
uniform vec3 uAirZenith; uniform vec3 uAirHorizon; uniform vec3 uAirGlow; uniform vec3 uAirSun;
uniform vec3 uAirKey; uniform vec3 uAirKeyColor; uniform vec3 uAmbSky; uniform vec3 uAmbGround;
uniform vec4 uAirFog; uniform vec4 uAirMisc; uniform vec4 uAirFire;
vec3 airHaze(vec3 dir) {
  float s = max(dot(dir, uAirSun), 0.0), s2 = s * s, s4 = s2 * s2, s8 = s4 * s4;
  return uAirHorizon + uAirGlow * (s4 * 0.4 + s8 * s8 * 0.7) * uAirFog.w;
}
float airAmount(vec3 rel) {
  float dist = length(rel), drop = clamp(uAirFog.y * rel.y, -12.0, 12.0);
  float integral = abs(drop) < 1e-3 ? 1.0 : (1.0 - exp(-drop)) / drop;
  float start = exp(-uAirFog.y * max(cameraPosition.y, 0.0));
  return 1.0 - exp(-(uAirFog.x * start * integral + uAirFog.z) * dist);
}
vec3 airApply(vec3 color, vec3 rel) { return mix(color, airHaze(normalize(rel)), airAmount(rel)); }
/** Lo que refleja un metal: el mismo cielo, más borroso cuanto más áspero. */
vec3 airEnv(vec3 d, float rough) {
  float soft = 0.06 + rough * 0.5;
  vec3 hz = airHaze(vec3(d.x, max(d.y, 0.0), d.z));
  vec3 up = mix(hz, uAirZenith * 1.15, 1.0 - exp(-max(d.y, 0.0) * 3.2));
  vec3 c = mix(uAmbGround * 0.8, up, smoothstep(-soft, soft, d.y));
  return mix(c, mix(uAmbGround, uAmbSky, d.y * 0.5 + 0.5), rough * rough);
}
#endif
`;

export const setV3 = (t: { value: V3 }, c: THREE.Color | THREE.Vector3, k = 1): void => {
  if (c instanceof THREE.Color) { t.value.x = c.r * k; t.value.y = c.g * k; t.value.z = c.b * k; }
  else { t.value.x = c.x * k; t.value.y = c.y * k; t.value.z = c.z * k; }
};

let installed = false;
/** Reescribe bruma y luz ambiente de Three. Llamar antes de compilar ningún material. */
export function installAir(): void {
  if (installed) return;
  installed = true;
  const chunk = THREE.ShaderChunk as unknown as Record<string, string>;
  chunk.fog_pars_vertex = "#ifdef USE_FOG\n varying vec3 vFogRel;\n#endif";
  chunk.fog_vertex = "#ifdef USE_FOG\n vFogRel = mvPosition.xyz * mat3(viewMatrix);\n#endif";
  chunk.fog_pars_fragment = `#ifdef USE_FOG
    varying vec3 vFogRel; uniform vec3 fogColor; uniform float fogDensity;
    ${AIR_GLSL}
  #endif`;
  chunk.fog_fragment = "#ifdef USE_FOG\n gl_FragColor.rgb = airApply(gl_FragColor.rgb, vFogRel);\n#endif";
  chunk.lights_pars_begin = AIR_GLSL + chunk.lights_pars_begin;
  // Luz ambiente y reflejos salen del cielo vivo: sin mapas de entorno que recalcular al subir.
  chunk.lights_fragment_maps += `
  #ifdef STANDARD
    iblIrradiance += PI * mix(uAmbGround, uAmbSky, inverseTransformDirection(geometryNormal, viewMatrix).y * 0.5 + 0.5);
    radiance += airEnv(inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix), material.roughness);
  #endif`;
  for (const lib of Object.values(THREE.ShaderLib) as Array<{ uniforms: Record<string, unknown> }>) {
    if (lib.uniforms && "fogColor" in lib.uniforms) Object.assign(lib.uniforms, AIR);
  }
}

// ── El día, por altitud ───────────────────────────────────────────────────────────────
// Colores en hex sRGB con ganancia aparte (HDR). Luis: luz contenida, nunca quemada.

interface Key {
  y: number;
  zenith: [string, number]; horizon: [string, number]; glow: [string, number];
  key: [string, number]; ambSky: [string, number]; ambGround: [string, number];
  /** Elevación del sol en radianes. */
  sun: number;
  /** 0 = manda el sol, 1 = manda la luna. */
  moon: number;
  fog: [number, number, number, number];
  stars: number; aurora: number; space: number;
  /** Cobertura: cúmulos del valle · mar de nubes · torres. */
  clouds: [number, number, number];
  exposure: number; saturation: number; rays: number; bloom: number;
  shadow: string; light: string;
}

const KEYS: Key[] = [
  { y: 0, zenith: ["#3a68b8", 0.62], horizon: ["#e6b3a4", 0.5], glow: ["#ff9348", 0.85], key: ["#ffb87a", 3.3], ambSky: ["#6f92d2", 0.62], ambGround: ["#54505c", 0.32],
    sun: 0.15, moon: 0, fog: [0.0013, 0.05, 0.00034, 0.8], stars: 0.12, aurora: 0, space: 0, clouds: [0.5, 0.4, 0.3], exposure: 0.92, saturation: 1.12, rays: 0.55, bloom: 0.5, shadow: "#dfe4ff", light: "#fff3e4" },
  { y: 105, zenith: ["#3a76c4", 0.62], horizon: ["#ecc2b0", 0.56], glow: ["#ffa65c", 0.8], key: ["#ffcb98", 3.2], ambSky: ["#86a3d6", 0.55], ambGround: ["#6f6468", 0.34],
    sun: 0.2, moon: 0, fog: [0.0013, 0.04, 0.00036, 0.85], stars: 0, aurora: 0, space: 0, clouds: [0.46, 0.6, 0.45], exposure: 0.82, saturation: 1.14, rays: 0.35, bloom: 0.4, shadow: "#e0e8ff", light: "#fff5ea" },
  { y: 185, zenith: ["#2c69bd", 0.6], horizon: ["#f2c9a8", 0.68], glow: ["#ffb877", 0.85], key: ["#ffdcb4", 3.3], ambSky: ["#8fb0e2", 0.6], ambGround: ["#b9a8a6", 0.42],
    sun: 0.24, moon: 0, fog: [0, 0.04, 0.00055, 1], stars: 0, aurora: 0, space: 0, clouds: [0.3, 0.74, 0.62], exposure: 0.72, saturation: 1.16, rays: 0.2, bloom: 0.32, shadow: "#e2eaff", light: "#fff7ee" },
  { y: 310, zenith: ["#1c57b4", 0.55], horizon: ["#b4d2ec", 0.62], glow: ["#ffe2b4", 0.55], key: ["#fff0da", 3.3], ambSky: ["#86b2ea", 0.6], ambGround: ["#a9b8cc", 0.46],
    sun: 0.5, moon: 0, fog: [0, 0.04, 0.0005, 0.8], stars: 0, aurora: 0, space: 0, clouds: [0.2, 0.7, 0.8], exposure: 0.78, saturation: 1.16, rays: 0.3, bloom: 0.36, shadow: "#e2ecff", light: "#fffaf2" },
  { y: 415, zenith: ["#1a3f94", 0.5], horizon: ["#eab58c", 0.58], glow: ["#ff8f4e", 1.0], key: ["#ffb886", 2.9], ambSky: ["#6f8fd0", 0.5], ambGround: ["#a08a92", 0.4],
    sun: 0.17, moon: 0, fog: [0, 0.04, 0.00045, 1], stars: 0.1, aurora: 0, space: 0, clouds: [0.1, 0.68, 0.76], exposure: 0.86, saturation: 1.14, rays: 0.45, bloom: 0.45, shadow: "#dfe2ff", light: "#fff2e6" },
  { y: 462, zenith: ["#15204f", 0.42], horizon: ["#a8566a", 0.42], glow: ["#ff6a3c", 0.8], key: ["#8f8fd0", 0.7], ambSky: ["#49589c", 0.42], ambGround: ["#4a4468", 0.3],
    sun: -0.02, moon: 0.6, fog: [0, 0.04, 0.0004, 1], stars: 0.6, aurora: 0.35, space: 0, clouds: [0, 0.66, 0.6], exposure: 1, saturation: 1.12, rays: 0, bloom: 0.55, shadow: "#dde2ff", light: "#fff4ee" },
  { y: 510, zenith: ["#070f2c", 0.42], horizon: ["#24527a", 0.3], glow: ["#d0704a", 0.13], key: ["#a9c4ff", 0.95], ambSky: ["#2f7f86", 0.34], ambGround: ["#1c3350", 0.26],
    sun: -0.1, moon: 1, fog: [0, 0.04, 0.0003, 1], stars: 1, aurora: 1, space: 0, clouds: [0, 0.62, 0.42], exposure: 1.12, saturation: 1.12, rays: 0, bloom: 0.62, shadow: "#dcecff", light: "#f4fbff" },
  { y: 590, zenith: ["#040920", 0.4], horizon: ["#1f4a78", 0.28], glow: ["#d8703c", 0.14], key: ["#a9c4ff", 0.95], ambSky: ["#2b7280", 0.32], ambGround: ["#1a3050", 0.26],
    sun: -0.07, moon: 1, fog: [0, 0.04, 0.00026, 1], stars: 1, aurora: 1, space: 0.15, clouds: [0, 0.55, 0.2], exposure: 1.12, saturation: 1.12, rays: 0, bloom: 0.62, shadow: "#dcecff", light: "#f4fbff" },
  { y: 640, zenith: ["#01030c", 0.3], horizon: ["#2f6fc4", 0.34], glow: ["#ffb070", 0.28], key: ["#ffe9d2", 2.2], ambSky: ["#243f7a", 0.3], ambGround: ["#3d6cb0", 0.36],
    sun: 0.03, moon: 0.15, fog: [0, 0.04, 0.0001, 0.6], stars: 1, aurora: 0.12, space: 1, clouds: [0, 0, 0], exposure: 0.98, saturation: 1.1, rays: 0.1, bloom: 0.5, shadow: "#e2e9ff", light: "#fffaf4" },
  { y: 750, zenith: ["#000106", 0.3], horizon: ["#3f86dc", 0.36], glow: ["#fff0dc", 0.14], key: ["#fff6ea", 3.2], ambSky: ["#16285a", 0.26], ambGround: ["#4a80c8", 0.46],
    sun: 0.2, moon: 0, fog: [0, 0.04, 0.00004, 0.4], stars: 1, aurora: 0, space: 1, clouds: [0, 0, 0], exposure: 0.92, saturation: 1.1, rays: 0.1, bloom: 0.45, shadow: "#e6ecff", light: "#fffdfa" },
];

const c = (v: [string, number]) => new THREE.Color(v[0]).multiplyScalar(v[1]);
const flat = (v: string) => new THREE.Color().setStyle(v, THREE.LinearSRGBColorSpace);
const READY = KEYS.map((k) => ({
  ...k, zenith: c(k.zenith), horizon: c(k.horizon), glow: c(k.glow), key: c(k.key), ambSky: c(k.ambSky), ambGround: c(k.ambGround),
  shadow: flat(k.shadow), light: flat(k.light),
}));

/** Rumbo del sol: al frente y a la derecha de la salida, para volar siempre a contraluz. */
const SUN_AZIMUTH = 2.62;
const MOON = new THREE.Vector3(-0.62, 0.5, -0.6).normalize();

export const mood = {
  key: new THREE.Color(), keyDir: new THREE.Vector3(0, 1, 0), sunDir: new THREE.Vector3(0, 1, 0), moonDir: MOON,
  clouds: new THREE.Vector3(), space: 0, stars: 0, aurora: 0, night: 0,
  exposure: 1, saturation: 1, rays: 0, bloom: 0.4,
  shadow: new THREE.Color(1, 1, 1), light: new THREE.Color(1, 1, 1),
};

const A = new THREE.Color();
export function setAltitude(y: number, time: number): void {
  let i = 0;
  while (i < READY.length - 2 && y > READY[i + 1].y) i++;
  const a = READY[i], b = READY[i + 1];
  const raw = THREE.MathUtils.clamp((y - a.y) / (b.y - a.y), 0, 1), t = raw * raw * (3 - 2 * raw);
  const mix = (p: number, q: number) => p + (q - p) * t;
  setV3(AIR.uAirZenith, A.lerpColors(a.zenith, b.zenith, t));
  setV3(AIR.uAirHorizon, A.lerpColors(a.horizon, b.horizon, t));
  setV3(AIR.uAirGlow, A.lerpColors(a.glow, b.glow, t));
  setV3(AIR.uAmbSky, A.lerpColors(a.ambSky, b.ambSky, t));
  setV3(AIR.uAmbGround, A.lerpColors(a.ambGround, b.ambGround, t));
  mood.key.lerpColors(a.key, b.key, t);
  const elevation = mix(a.sun, b.sun), h = Math.cos(elevation);
  mood.sunDir.set(h * Math.sin(SUN_AZIMUTH), Math.sin(elevation), h * Math.cos(SUN_AZIMUTH));
  mood.night = mix(a.moon, b.moon);
  mood.keyDir.copy(mood.sunDir);
  mood.keyDir.y = Math.max(mood.keyDir.y, 0.05);
  mood.keyDir.lerp(MOON, mood.night).normalize();
  setV3(AIR.uAirSun, mood.sunDir); setV3(AIR.uAirKey, mood.keyDir); setV3(AIR.uAirKeyColor, mood.key);
  const f = AIR.uAirFog.value;
  f.x = mix(a.fog[0], b.fog[0]); f.y = mix(a.fog[1], b.fog[1]); f.z = mix(a.fog[2], b.fog[2]); f.w = mix(a.fog[3], b.fog[3]);
  mood.stars = mix(a.stars, b.stars); mood.aurora = mix(a.aurora, b.aurora); mood.space = mix(a.space, b.space);
  const m = AIR.uAirMisc.value;
  m.x = time; m.y = mood.space; m.z = mood.stars; m.w = mood.aurora;
  mood.clouds.set(mix(a.clouds[0], b.clouds[0]), mix(a.clouds[1], b.clouds[1]), mix(a.clouds[2], b.clouds[2]));
  mood.exposure = mix(a.exposure, b.exposure); mood.saturation = mix(a.saturation, b.saturation);
  mood.rays = mix(a.rays, b.rays); mood.bloom = mix(a.bloom, b.bloom);
  mood.shadow.lerpColors(a.shadow, b.shadow, t); mood.light.lerpColors(a.light, b.light, t);
}

/** Capas de dibujo: 0 paisaje (antes de las nubes) · 1 lo cercano (después). */
export const NEAR_LAYER = 1;
export function onNearLayer(root: THREE.Object3D): void { root.traverse((o) => o.layers.set(NEAR_LAYER)); }
