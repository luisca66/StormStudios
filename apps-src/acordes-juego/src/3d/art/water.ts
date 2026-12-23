// water.ts — El agua como medio: un solo sitio decide cómo muere la luz al bajar.
//
// La niebla plana de Three se sustituye, ANTES de compilar, por absorción por color (el rojo
// muere primero) y luz dispersa que depende de hacia dónde miras: arriba queda claridad, abajo
// abismo. El domo de fondo usa la misma función, así que no hay costuras con ningún material.
//
// Truco: `UniformsUtils.clone` conserva por referencia los objetos planos {x,y,z}; por eso los
// valores vivos no son Color ni Vector3.

import * as THREE from "three";
import { noiseTextures } from "./noise";

export const SURFACE_Y = 2.5;

const v3 = () => ({ value: { x: 0, y: 0, z: 0 } });
export const WATER = {
  uWUp: v3(), uWSide: v3(), uWDown: v3(), uWAbs: v3(),
  /** x tiempo · y cáusticas · z resplandor del sol · w faros */
  uWMisc: { value: { x: 0, y: 1, z: 1, w: 0 } },
  /** Hacia dónde apuntan los faros, para la luz que dispersa el agua. */
  uWLampDir: v3(),
};

export const SUN_DIR = new THREE.Vector3(0.36, 0.9, 0.2).normalize();

export const WATER_GLSL = /* glsl */`
#ifndef WATER_DECL
#define WATER_DECL
uniform vec3 uWUp; uniform vec3 uWSide; uniform vec3 uWDown; uniform vec3 uWAbs;
uniform vec4 uWMisc; uniform vec3 uWLampDir;
const vec3 WSUN = vec3(${SUN_DIR.x.toFixed(4)}, ${SUN_DIR.y.toFixed(4)}, ${SUN_DIR.z.toFixed(4)});
vec3 waterScatter(vec3 dir) {
  vec3 c = mix(uWSide, uWUp, smoothstep(0.0, 0.95, dir.y));
  c = mix(c, uWDown, smoothstep(0.1, -0.8, dir.y));
  float s = max(dot(dir, WSUN), 0.0);
  return c + uWUp * (pow(s, 6.0) * 0.55 + pow(s, 48.0) * 0.8) * uWMisc.z;
}
// Haz de los faros disperso en el agua turbia hasta la distancia d.
vec3 lampHaze(vec3 dir, float d) {
  float k = dot(dir, uWLampDir);
  return vec3(0.6, 0.86, 1.0) * uWMisc.w * (smoothstep(0.8, 0.985, k) * 0.016 + smoothstep(0.95, 1.0, k) * 0.012) * (1.0 - exp(-d * 0.045));
}
float waterNet(vec2 p, float t) {
  p = mod(p, 6.2831853) - 250.0;
  vec2 i = p; float c = 1.0;
  for (int n = 0; n < 3; n++) {
    float k = t * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + k) / 0.005), p.y / (cos(i.y + k) / 0.005)));
  }
  c = 1.17 - pow(c / 3.0, 1.4);
  return min(pow(abs(c), 8.0), 2.2);
}
vec3 waterApply(vec3 color, vec3 rel) {
  float d = length(rel);
  vec3 dir = rel / max(d, 1e-3);
  vec3 T = exp(-uWAbs * d);
  return color * T + waterScatter(dir) * (1.0 - T) + lampHaze(dir, d);
}
#endif
`;

let installed = false;

/** Llamar una vez, antes de crear el primer material. */
export function installWater(): void {
  if (installed) return;
  installed = true;
  const chunk = THREE.ShaderChunk as unknown as Record<string, string>;
  chunk.fog_pars_vertex = "#ifdef USE_FOG\n varying vec3 vFogRel;\n#endif";
  chunk.fog_vertex = "#ifdef USE_FOG\n vFogRel = mvPosition.xyz * mat3(viewMatrix);\n#endif";
  chunk.fog_pars_fragment = `#ifdef USE_FOG\n varying vec3 vFogRel;\n ${WATER_GLSL}\n#endif`;
  // WATER_FADE: lo aditivo solo se apaga con la distancia; sumarle bruma dibujaría su cuadro.
  chunk.fog_fragment = `#ifdef USE_FOG
    #ifdef WATER_FADE
      gl_FragColor.rgb *= exp(-uWAbs * length(vFogRel) * 0.8);
    #else
      #ifdef STANDARD
      if (uWMisc.y > 0.01) {
        vec3 cw = vFogRel + cameraPosition;
        float reach = uWMisc.y * exp(min(cw.y, 0.0) * 0.022) * (1.0 - smoothstep(45.0, 95.0, length(vFogRel)));
        if (reach > 0.02) {
          float net = waterNet(cw.xz * 0.2 + cw.y * 0.06, uWMisc.x * 0.5);
          gl_FragColor.rgb *= mix(1.0, 0.72 + net * 1.6, reach);
        }
      }
      #endif
      gl_FragColor.rgb = waterApply(gl_FragColor.rgb, vFogRel);
    #endif
  #endif`;
  for (const lib of Object.values(THREE.ShaderLib) as Array<{ uniforms: Record<string, unknown> }>) {
    if (lib.uniforms && "fogColor" in lib.uniforms) Object.assign(lib.uniforms, WATER);
  }
}

/** Materiales aditivos (halos, chispas): se atenúan con el agua sin ensuciarse de bruma. */
export function additiveFade<T extends THREE.Material>(material: T): T {
  material.defines = { ...(material.defines ?? {}), WATER_FADE: "" };
  return material;
}

// ---------- Carácter de cada profundidad ----------
interface Tone {
  y: number;
  up: [number, number, number]; side: [number, number, number]; down: [number, number, number];
  /** Absorción por unidad (r, g, b). */
  abs: [number, number, number];
  sky: string; ground: string; hemi: number; sun: number; caustics: number; lamp: number;
  exposure: number; saturation: number; shadow: string; light: string;
}

// Colores en luz lineal. Turquesa → azul violeta → índigo → malva → brasa bajo esmeralda.
const TONES: Tone[] = [
  { y: 0, up: [0.2, 0.62, 0.74], side: [0.018, 0.2, 0.32], down: [0.002, 0.045, 0.14], abs: [0.034, 0.0145, 0.0128],
    sky: "#c9f4ff", ground: "#1d5a6c", hemi: 1.5, sun: 3.1, caustics: 1, lamp: 0, exposure: 0.95, saturation: 1.28, shadow: "#e6fbff", light: "#fffaf0" },
  { y: -75, up: [0.1, 0.42, 0.56], side: [0.018, 0.145, 0.26], down: [0.003, 0.035, 0.105], abs: [0.036, 0.0145, 0.0118],
    sky: "#9be0f5", ground: "#123f55", hemi: 1.25, sun: 2.0, caustics: 0.75, lamp: 0.15, exposure: 0.98, saturation: 1.26, shadow: "#e2f7ff", light: "#fffaf0" },
  { y: -150, up: [0.05, 0.21, 0.42], side: [0.011, 0.065, 0.165], down: [0.002, 0.014, 0.055], abs: [0.0281, 0.0137, 0.0100],
    sky: "#7ba6f2", ground: "#1a2a5c", hemi: 1.90, sun: 1.0, caustics: 0.2, lamp: 0.5, exposure: 0.98, saturation: 1.2, shadow: "#e2eaff", light: "#fff8f0" },
  { y: -235, up: [0.034, 0.07, 0.24], side: [0.012, 0.026, 0.1], down: [0.0025, 0.005, 0.03], abs: [0.0234, 0.0164, 0.0113],
    sky: "#8f86f5", ground: "#221b50", hemi: 1.37, sun: 0.35, caustics: 0, lamp: 0.8, exposure: 1.02, saturation: 1.2, shadow: "#e8e4ff", light: "#fff6ee" },
  { y: -320, up: [0.012, 0.026, 0.085], side: [0.0055, 0.011, 0.042], down: [0.0015, 0.0025, 0.012], abs: [0.0203, 0.0164, 0.0129],
    sky: "#5f74d8", ground: "#1a1638", hemi: 0.80, sun: 0, caustics: 0, lamp: 1, exposure: 1.06, saturation: 1.12, shadow: "#e6e8ff", light: "#fff4e6" },
  { y: -450, up: [0.006, 0.009, 0.034], side: [0.0045, 0.005, 0.02], down: [0.0012, 0.001, 0.006], abs: [0.0175, 0.0164, 0.0140],
    sky: "#5a5cb8", ground: "#1a1230", hemi: 0.57, sun: 0, caustics: 0, lamp: 1, exposure: 1.08, saturation: 1.12, shadow: "#eee6ff", light: "#fff2e6" },
  { y: -540, up: [0.006, 0.0045, 0.02], side: [0.0055, 0.003, 0.0135], down: [0.0018, 0.0008, 0.005], abs: [0.0164, 0.0168, 0.0152],
    sky: "#7a55a8", ground: "#200f28", hemi: 0.49, sun: 0, caustics: 0, lamp: 1, exposure: 1.08, saturation: 1.12, shadow: "#f6e6ff", light: "#fff0e8" },
  { y: -640, up: [0.0016, 0.0045, 0.0075], side: [0.0022, 0.0042, 0.0058], down: [0.0055, 0.0022, 0.0016], abs: [0.0152, 0.0160, 0.0164],
    sky: "#2f7f78", ground: "#2a1408", hemi: 0.49, sun: 0, caustics: 0, lamp: 1, exposure: 1.1, saturation: 1.12, shadow: "#e6fff6", light: "#fff0e0" },
  { y: -750, up: [0.001, 0.0045, 0.0055], side: [0.007, 0.0045, 0.0036], down: [0.03, 0.009, 0.0025], abs: [0.0129, 0.0152, 0.0172],
    sky: "#2f8f80", ground: "#6a2a0c", hemi: 0.65, sun: 0, caustics: 0, lamp: 1, exposure: 1.1, saturation: 1.12, shadow: "#ecfff6", light: "#fff0dc" },
];

const mixColor = (a: string, b: string, t: number, out: THREE.Color): THREE.Color =>
  out.set(a).lerp(tmp.set(b), t);
const tmp = new THREE.Color();

export interface WaterMood {
  sky: THREE.Color; ground: THREE.Color; hemi: number; sun: number; lamp: number;
  exposure: number; saturation: number; shadow: THREE.Color; light: THREE.Color;
  /** Cuánta claridad exterior llega (1 = superficie, 0 = noche total). */
  daylight: number;
  caustics: number;
}

export const mood: WaterMood = {
  sky: new THREE.Color(), ground: new THREE.Color(), hemi: 1.90, sun: 1, lamp: 0, exposure: 1, saturation: 1,
  shadow: new THREE.Color(1, 1, 1), light: new THREE.Color(1, 1, 1), daylight: 1, caustics: 1,
};

/** Lleva todo el medio a la profundidad dada. */
export function setWaterDepth(y: number): WaterMood {
  const at = THREE.MathUtils.clamp(y, TONES[TONES.length - 1].y, 0);
  let i = 0;
  while (i < TONES.length - 2 && at < TONES[i + 1].y) i++;
  const a = TONES[i], b = TONES[i + 1], t = (a.y - at) / (a.y - b.y);
  const put = (u: { value: { x: number; y: number; z: number } }, p: number[], q: number[]) => {
    u.value.x = p[0] + (q[0] - p[0]) * t; u.value.y = p[1] + (q[1] - p[1]) * t; u.value.z = p[2] + (q[2] - p[2]) * t;
  };
  put(WATER.uWUp, a.up, b.up); put(WATER.uWSide, a.side, b.side); put(WATER.uWDown, a.down, b.down); put(WATER.uWAbs, a.abs, b.abs);
  const l = (p: number, q: number) => p + (q - p) * t;
  mixColor(a.sky, b.sky, t, mood.sky); mixColor(a.ground, b.ground, t, mood.ground);
  mood.shadow.setStyle(a.shadow, THREE.LinearSRGBColorSpace).lerp(tmp.setStyle(b.shadow, THREE.LinearSRGBColorSpace), t);
  mood.light.setStyle(a.light, THREE.LinearSRGBColorSpace).lerp(tmp.setStyle(b.light, THREE.LinearSRGBColorSpace), t);
  mood.hemi = l(a.hemi, b.hemi); mood.sun = l(a.sun, b.sun); mood.lamp = l(a.lamp, b.lamp);
  mood.exposure = l(a.exposure, b.exposure); mood.saturation = l(a.saturation, b.saturation);
  mood.caustics = l(a.caustics, b.caustics);
  mood.daylight = THREE.MathUtils.smoothstep(at, -300, -20);
  WATER.uWMisc.value.y = mood.caustics;
  WATER.uWMisc.value.z = THREE.MathUtils.smoothstep(at, -260, -10);
  WATER.uWMisc.value.w = mood.lamp;
  return mood;
}

/** Fondo: la misma dispersión que tiñe a los objetos, vista hasta el infinito. */
export function waterDome(): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { ...WATER },
    vertexShader: "varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position * 10.0, 1.0); gl_Position = p.xyww; }",
    fragmentShader: `${WATER_GLSL}\n varying vec3 vDir; void main() { vec3 d = normalize(vDir); gl_FragColor = vec4(waterScatter(d) + lampHaze(d, 200.0), 1.0); }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = -100;
  return mesh;
}

/** La superficie desde abajo: ventana de Snell con el cielo dentro y el mar reflejado fuera. */
export function waterCeiling(): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { ...WATER, uNormals: { value: noiseTextures().normals } },
    vertexShader: "varying vec3 vRel; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vRel = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */`
      ${WATER_GLSL}
      uniform sampler2D uNormals; varying vec3 vRel;
      void main() {
        float t = uWMisc.x, d = length(vRel); vec3 dir = vRel / d; vec2 p = vRel.xz + cameraPosition.xz;
        vec2 n = texture2D(uNormals, p * 0.011 + vec2(t * 0.012, t * 0.007)).zw + texture2D(uNormals, p * 0.029 - vec2(t * 0.017, -t * 0.011)).zw
               + texture2D(uNormals, p * 0.08 + vec2(-t * 0.03, t * 0.026)).xy - 1.5;
        vec3 nor = normalize(vec3(n.x * 0.8, -1.0, n.y * 0.8));
        float c = abs(dot(dir, nor)), window = smoothstep(0.58, 0.74, c);
        vec3 r = normalize(refract(dir, nor, 1.33) + vec3(0.0, 1e-3, 0.0));
        float s = max(dot(r, WSUN), 0.0);
        vec3 sky = vec3(0.36, 0.72, 0.9) + vec3(1.0, 0.86, 0.62) * (pow(s, 30.0) * 0.7 + pow(s, 320.0) * 5.0);
        vec3 inside = waterScatter(reflect(dir, nor)) * 1.1;
        vec3 col = mix(inside, sky, window) + vec3(0.7, 1.0, 0.98) * pow(max(1.0 - abs(c - 0.66) * 7.0, 0.0), 3.0) * 0.3;
        // Al horizonte la superficie se funde con el agua: sin línea recta contra la pared.
        col = mix(waterScatter(dir), waterApply(col, vRel), smoothstep(0.015, 0.16, dir.y));
        gl_FragColor = vec4(col, 1.0 - smoothstep(180.0, 420.0, d));
      }`,
  }));
  mesh.position.y = SURFACE_Y;
  mesh.renderOrder = -5;
  mesh.frustumCulled = false;
  return mesh;
}

/** Cortinas de luz que bajan de la superficie y se deshacen hacia la zona crepuscular. */
export function lightShafts(count: number): THREE.InstancedMesh {
  const g = new THREE.PlaneGeometry(1, 1, 1, 6), seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = (Math.sin(i * 127.1 + 3.7) * 43758.5453 % 1 + 1) % 1;
  g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
  const mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { ...WATER, uNoise: { value: noiseTextures().noise } },
    vertexShader: /* glsl */`
      ${WATER_GLSL}
      attribute vec4 aSeed; varying vec2 vUv; varying float vA; varying float vS;
      void main() {
        vUv = uv; vS = aSeed.x; float t = uWMisc.x;
        vec2 at = aSeed.xy * 180.0; at += floor((cameraPosition.xz - at) / 180.0 + 0.5) * 180.0;
        vec3 top = vec3(at.x, ${SURFACE_Y.toFixed(1)}, at.y);
        vec3 along = -normalize(WSUN + vec3(0.1 * sin(t * 0.07 + aSeed.z * 9.0), 0.0, 0.1 * cos(t * 0.05 + aSeed.w * 9.0)));
        float len = 110.0 + 90.0 * aSeed.w, w = 3.0 + 12.0 * aSeed.z * aSeed.z;
        vec3 p = top + along * len * (0.5 - position.y);
        p += normalize(cross(along, cameraPosition - p)) * position.x * w * (1.0 + (0.5 - position.y) * 1.1);
        float d = distance(cameraPosition.xz, p.xz);
        vA = (0.3 + 0.7 * pow(0.5 + 0.5 * sin(t * (0.2 + 0.3 * aSeed.z) + aSeed.w * 40.0), 2.0)) * smoothstep(5.0, 24.0, d) * (1.0 - smoothstep(55.0, 90.0, d));
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      ${WATER_GLSL}
      uniform sampler2D uNoise; varying vec2 vUv; varying float vA; varying float vS;
      void main() {
        float x = 1.0 - abs(vUv.x - 0.5) * 2.0;
        float streak = 0.55 + 0.9 * texture2D(uNoise, vec2(vUv.x * 0.35 + vS * 3.0, uWMisc.x * 0.01 + vS)).r;
        gl_FragColor = vec4((uWUp + 0.12) * x * x * (3.0 - 2.0 * x) * pow(vUv.y, 1.3) * smoothstep(1.0, 0.94, vUv.y) * vA * streak * 0.3 * uWMisc.z, 1.0);
      }`,
  }), count);
  const identity = new THREE.Matrix4();
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, identity);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}
