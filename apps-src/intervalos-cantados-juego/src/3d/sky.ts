// sky.ts — El cielo de cada mundo se pinta una sola vez en un cubo: después es gratis,
// ilumina la escena y se refleja en el agua y los metales.

import * as THREE from "three";

export interface SkySpec {
  zenith: string; horizon: string; ground: string;
  curve?: number;
  sun: { dir: [number, number, number]; color: string; size: number; power: number; halo: number };
  clouds?: { cover: number; scale: number; lit: string; dark: string; seed?: number; soft?: number };
  stars?: number;
  nebula?: { a: string; b: string; power: number };
  /** GLSL extra: puede modificar `col` usando `d` (dirección). */
  extra?: string;
}

const FRAG = /* glsl */`
varying vec3 vDir;
uniform vec3 uZen, uHor, uGro, uSun, uSunCol, uCloudLit, uCloudDark, uNebA, uNebB;
uniform vec4 uSunP; uniform vec4 uCloud; uniform float uStars, uNeb, uCurve;
float h31(vec3 p) { p = fract(p * vec3(.1031, .1130, .1370)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * n3(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHor, uZen, pow(clamp(h, 0.0, 1.0), uCurve));
  col = mix(col, uGro, smoothstep(0.0, -0.25, h));
  float s = max(dot(d, uSun), 0.0);
  vec3 sunLight = uSunCol * uSunP.z;
  col += sunLight * (pow(s, 5.0) * 0.10 + pow(s, 28.0) * 0.22 + pow(s, 220.0) * 0.5);
  if (uStars > 0.0) {
    for (int k = 0; k < 2; k++) {
      vec3 q = d * (k == 0 ? 120.0 : 230.0); vec3 c = floor(q); float r = h31(c + float(k) * 17.0);
      vec3 o = vec3(h31(c + 3.0), h31(c + 5.0), h31(c + 9.0)) * 0.6 + 0.2;
      float dist = length(fract(q) - o);
      float b = smoothstep(0.985, 1.0, r) * smoothstep(0.22, 0.0, dist);
      col += b * uStars * (k == 0 ? 3.2 : 1.3) * mix(vec3(0.65, 0.8, 1.25), vec3(1.25, 0.95, 0.7), h31(c + 21.0)) * smoothstep(-0.05, 0.2, h + (uGro.x < 0.02 ? 1.0 : 0.0));
    }
  }
  if (uNeb > 0.0) {
    vec3 w = d * 2.1 + 1.7; float a = fbm3(w + fbm3(w * 1.4) * 1.5); float b = fbm3(w * 1.9 + 11.0 + a);
    float m = smoothstep(0.42, 0.8, a); float lanes = smoothstep(0.35, 0.62, fbm3(w * 3.1 + 4.0));
    col += (uNebA * m * m + uNebB * smoothstep(0.48, 0.85, b) * m) * uNeb * (0.25 + 0.75 * lanes);
  }
  float disc = smoothstep(uSunP.x, uSunP.x + (1.0 - uSunP.x) * 0.25 + 1e-6, dot(d, uSun));
  float cover = 0.0;
  if (uCloud.x > 0.0 && h > -0.02) {
    vec2 p = d.xz / (max(h, 0.0) + 0.16) * uCloud.y;
    vec3 q = vec3(p, uCloud.z);
    float w = fbm3(q * 0.6);
    float f = fbm3(q + w * 0.9);
    vec2 toSun = normalize(uSun.xz - d.xz * 0.3 + 1e-4) * 0.22;
    float f2 = fbm3(vec3(p + toSun, uCloud.z) + w * 0.9);
    float t = 1.0 - uCloud.x;
    cover = smoothstep(t * 0.75, t * 0.75 + uCloud.w, f) * smoothstep(0.0, 0.13, h);
    float shade = clamp(0.5 + (f - f2) * 3.2 + (t - f) * 0.7, 0.0, 1.0);
    vec3 cc = mix(uCloudDark, uCloudLit, shade);
    cc += sunLight * pow(s, 10.0) * (1.0 - cover * 0.6) * 0.45;
    cc = mix(uHor, cc, smoothstep(0.0, 0.3, h) * 0.75 + 0.25);
    col = mix(col, cc, cover * 0.94);
  }
  col += uSunCol * disc * uSunP.y * (1.0 - cover * 0.85);
  //EXTRA
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

const c = (v: string) => ({ value: new THREE.Color(v) });

export interface BakedSky { cube: THREE.WebGLCubeRenderTarget; env: THREE.WebGLRenderTarget; dispose(): void }

export function bakeSky(renderer: THREE.WebGLRenderer, s: SkySpec, size: number): BakedSky {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false,
    vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: FRAG.replace("//EXTRA", s.extra ?? ""),
    uniforms: {
      uZen: c(s.zenith), uHor: c(s.horizon), uGro: c(s.ground), uCurve: { value: s.curve ?? 0.55 },
      uSun: { value: new THREE.Vector3(...s.sun.dir).normalize() }, uSunCol: c(s.sun.color),
      uSunP: { value: new THREE.Vector4(Math.cos(s.sun.size), s.sun.power, s.sun.halo, 0) },
      uCloud: { value: new THREE.Vector4(s.clouds?.cover ?? 0, s.clouds?.scale ?? 1, s.clouds?.seed ?? 3, s.clouds?.soft ?? 0.3) },
      uCloudLit: c(s.clouds?.lit ?? "#fff"), uCloudDark: c(s.clouds?.dark ?? "#888"),
      uStars: { value: s.stars ?? 0 }, uNeb: { value: s.nebula?.power ?? 0 },
      uNebA: c(s.nebula?.a ?? "#000"), uNebB: c(s.nebula?.b ?? "#000"),
    },
  });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), material);
  scene.add(mesh);
  const cube = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const camera = new THREE.CubeCamera(0.1, 10, cube);
  camera.update(renderer, scene);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromCubemap(cube.texture);
  pmrem.dispose(); mesh.geometry.dispose(); material.dispose();
  return { cube, env, dispose() { cube.dispose(); env.dispose(); } };
}
