// life.ts — Lo que se mueve sin cantar: partículas, algas, cardúmenes, ballena y tortugas.
// La fauna de ambiente no brilla ni lleva aura: así nunca se confunde con las criaturas que suenan.

import * as THREE from "three";
import whaleUrl from "../assets/ballena.json?url";
import turtleUrl from "../assets/tortuga.json?url";
import { makeRng, noiseTextures } from "./noise";
import { SURFACE_Y, WATER, WATER_GLSL } from "./water";

// ---------- Nieve marina y plancton ----------
export interface Drift { points: THREE.Points; color: THREE.Color; strength: { value: number } }

/** Partículas que envuelven a la cámara; todo el movimiento ocurre en la gráfica. */
export function drift(count: number, box: number, size: number, fall: number, glow: boolean, seed: number): Drift {
  const rng = makeRng(seed), pos = new Float32Array(count * 3), s = new Float32Array(count), color = new THREE.Color(1, 1, 1), strength = { value: 1 };
  for (let i = 0; i < count; i++) { pos.set([rng() * box, rng() * box, rng() * box], i * 3); s[i] = rng(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(s, 1));
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...WATER, uColor: { value: color }, uStrength: strength, uP: { value: new THREE.Vector4(box, size, fall, glow ? 1 : 0) }, uScale: PIXELS },
    vertexShader: /* glsl */`
      ${WATER_GLSL}
      attribute float aSeed; uniform vec4 uP; uniform float uScale; uniform vec3 uColor; uniform float uStrength; varying vec3 vC;
      void main() {
        float t = uWMisc.x; vec3 p = position;
        p.y -= t * uP.z * (0.5 + aSeed); p.x += sin(t * 0.3 + aSeed * 50.0) * 0.8; p.z += cos(t * 0.24 + aSeed * 80.0) * 0.8;
        p = mod(p - cameraPosition, uP.x) - uP.x * 0.5;
        vec4 mv = viewMatrix * vec4(p + cameraPosition, 1.0); float d = length(p);
        float lamp = smoothstep(0.72, 0.97, dot(p / max(d, 0.01), uWLampDir)) * uWMisc.w * exp(-d * 0.05);
        float edge = smoothstep(uP.x * 0.5, uP.x * 0.32, d) * smoothstep(0.8, 3.0, d);
        float tw = uP.w > 0.5 ? pow(0.5 + 0.5 * sin(t * (0.8 + aSeed * 2.4) + aSeed * 90.0), 3.0) : 1.0;
        vC = uP.w > 0.5 ? uColor * tw * edge * uStrength : (uWSide * 1.7 + uWUp * 0.3 + vec3(0.55, 0.75, 0.85) * lamp * 1.2) * edge * uStrength;
        gl_PointSize = clamp(uP.y * (0.5 + aSeed) * uScale / max(d, 0.5), 1.0, 26.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: "varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * pow(max(1.0 - r, 0.0), 1.6), 1.0); }",
  }));
  points.frustumCulled = false;
  points.renderOrder = 4;
  return { points, color, strength };
}

/** Alto del lienzo en píxeles: lo fija el renderer para que los puntos midan igual siempre. */
export const PIXELS = { value: 800 };

// ---------- Columnas: burbujas, brasas y humo ----------
export interface Column { x: number; z: number; y0: number; y1: number; count: number; size: number; speed: number; radius: number }

export function columns(list: Column[], kind: "bubble" | "ember" | "smoke"): THREE.Points {
  const total = list.reduce((n, c) => n + c.count, 0), rng = makeRng(kind.length * 977);
  const base = new Float32Array(total * 3), info = new Float32Array(total * 4), extra = new Float32Array(total * 2);
  let i = 0;
  for (const c of list) for (let k = 0; k < c.count; k++, i++) {
    base.set([c.x, c.y0, c.z], i * 3); info.set([c.y1 - c.y0, c.speed, c.radius, rng()], i * 4); extra.set([c.size, rng()], i * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(base, 3));
  g.setAttribute("aInfo", new THREE.BufferAttribute(info, 4));
  g.setAttribute("aExtra", new THREE.BufferAttribute(extra, 2));
  const smoke = kind === "smoke";
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: smoke ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: { ...WATER, uScale: PIXELS, uNoise: { value: noiseTextures().noise } },
    vertexShader: /* glsl */`
      ${WATER_GLSL}
      attribute vec4 aInfo; attribute vec2 aExtra; uniform float uScale; varying float vK; varying float vD; varying float vS; varying vec3 vRel;
      void main() {
        float t = uWMisc.x, k = fract(aInfo.w + t * aInfo.y / aInfo.x * (0.75 + 0.5 * aExtra.y)), a = aExtra.y * 6.283 + t * 0.5 + k * 5.0;
        float spread = aInfo.z * ${smoke ? "(0.25 + 2.6 * k)" : "(0.4 + 0.6 * k)"} * sqrt(fract(aExtra.y * 7.3));
        vec3 p = position + vec3(cos(a) * spread, aInfo.x * k, sin(a) * spread);
        p.xz += vec2(sin(p.y * 0.13 + t * 0.4), cos(p.y * 0.11 + t * 0.3)) * ${smoke ? "2.4 * k" : "0.5"};
        vRel = p - cameraPosition; vD = length(vRel); vK = k; vS = aExtra.y;
        gl_PointSize = clamp(aExtra.x * ${smoke ? "(0.6 + 3.0 * k)" : "(0.5 + aInfo.w)"} * uScale / max(vD, 0.6), 1.0, ${smoke ? "220.0" : "40.0"});
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `${WATER_GLSL}
      uniform sampler2D uNoise; varying float vK; varying float vD; varying float vS; varying vec3 vRel;
      void main() {
        vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0, ends = smoothstep(0.0, 0.05, vK) * smoothstep(1.0, 0.75, vK);
        ${kind === "bubble" ? `float shell = smoothstep(0.55, 0.88, r) * smoothstep(1.0, 0.9, r) * 0.7 + smoothstep(0.34, 0.0, length(q - vec2(-0.16, -0.18)) * 2.0);
          gl_FragColor = vec4((uWUp * 1.6 + uWSide + 0.04) * shell * ends * exp(-vD * 0.02), 1.0);`
        : kind === "ember" ? "gl_FragColor = vec4(vec3(1.0, 0.34, 0.07) * 2.6 * pow(max(1.0 - r, 0.0), 2.0) * ends * (1.0 - vK) * exp(-vD * 0.018), 1.0);"
        : `float n = texture2D(uNoise, q * 0.5 + vS * 7.0 + vec2(0.0, vK * 0.6)).r, a = smoothstep(1.0, 0.15, r + (n - 0.5) * 0.9) * ends * 0.34 * (1.0 - vK * 0.6);
          vec3 c = mix(vec3(0.75, 0.2, 0.04), vec3(0.028, 0.03, 0.034), smoothstep(0.0, 0.16, vK)) * (0.5 + n);
          gl_FragColor = vec4(waterApply(c, vRel), a);`}
      }`,
  }));
  points.frustumCulled = false;
  points.renderOrder = smoke ? 2 : 4;
  return points;
}

// ---------- Bosque de algas gigantes ----------
export function kelpForest(stands: { x: number; y: number; z: number; height: number; phase: number }[]): THREE.InstancedMesh {
  // Tallo y hojas en unidades normalizadas: y va de 0 (raíz) a 1 (copa).
  const position: number[] = [], normal: number[] = [], leaf: number[] = [], rng = makeRng(404);
  const tri = (a: number[], b: number[], c: number[], n: number[], k: number[]) => { position.push(...a, ...b, ...c); normal.push(...n, ...n, ...n); leaf.push(...k); };
  for (let i = 0; i < 16; i++) {
    const y0 = i / 16, y1 = (i + 1) / 16;
    for (const [dx, dz] of [[0.07, 0], [0, 0.07]]) {
      tri([-dx, y0, -dz], [dx, y0, dz], [dx, y1, dz], [dz ? 1 : 0, 0, dx ? 1 : 0], [0, 0, 0]);
      tri([-dx, y0, -dz], [dx, y1, dz], [-dx, y1, -dz], [dz ? 1 : 0, 0, dx ? 1 : 0], [0, 0, 0]);
    }
  }
  for (let i = 0; i < 46; i++) {
    const y = 0.05 + 0.94 * (i / 46), a = i * 2.39996 + rng(), long = 1.7 + rng() * 1.5, w = 0.2 + rng() * 0.12, c = Math.cos(a), s = Math.sin(a), up = 0.012 + rng() * 0.012;
    const at = (r: number, side: number, dy: number) => [c * r - s * side, y + dy, s * r + c * side], n = [c * 0.4, 0.82, s * 0.4];
    tri(at(0, 0, 0), at(long * 0.4, w, up), at(long * 0.4, -w, up), n, [0, 0.4, 0.4]);
    tri(at(long * 0.4, w, up), at(long, 0, up * 0.3), at(long * 0.4, -w, up), n, [0.4, 1, 0.4]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("aLeaf", new THREE.Float32BufferAttribute(leaf, 1));
  g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(new Float32Array(stands.map((s) => s.phase)), 1));
  const m = new THREE.MeshStandardMaterial({ color: 0x8a8a1e, roughness: 0.55, side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aLeaf; attribute float aPhase; uniform vec4 uWMisc; varying float vLeaf; varying float vTall;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vLeaf = aLeaf; vTall = position.y; float kt = uWMisc.x, h = position.y;
        transformed.x += (sin(kt * 0.42 + aPhase + h * 4.2) * 2.4 + sin(kt * 0.9 + aPhase * 2.0 + h * 9.0) * 0.45) * h;
        transformed.z += cos(kt * 0.35 + aPhase * 1.7 + h * 3.6) * 2.0 * h;
        transformed.y += sin(kt * 1.5 + aPhase + position.x * 2.0 + h * 40.0) * 0.006 * aLeaf;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vLeaf; varying float vTall;")
      .replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb = mix(vec3(0.07, 0.075, 0.012), mix(vec3(0.2, 0.2, 0.025), vec3(0.42, 0.36, 0.05), vLeaf), 0.35 + 0.65 * vTall);")
      // Hojas a contraluz: el sol las atraviesa.
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.42, 0.4, 0.05) * uWUp * pow(max(dot(normalize(vFogRel), WSUN), 0.0) , 1.5) * (0.4 + vLeaf) * 1.5;");
  };
  m.customProgramCacheKey = () => "kelp";
  const mesh = new THREE.InstancedMesh(g, m, stands.length), o = new THREE.Object3D();
  stands.forEach((s, i) => { o.position.set(s.x, s.y, s.z); o.rotation.y = s.phase * 3; o.scale.set(1, s.height, 1); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
  mesh.frustumCulled = false;
  return mesh;
}

/** Algas ancladas a la pared que alcanzan la superficie. */
export function kelpStands(count: number, wallRadius: (a: number, y: number) => number): Parameters<typeof kelpForest>[0] {
  const rng = makeRng(77), out: Parameters<typeof kelpForest>[0] = [];
  for (let i = 0; i < count; i++) {
    const grove = i % 7, a = grove * 0.9 + 0.35 + (rng() - 0.5) * 0.5, y = -34 - rng() * 34, r = wallRadius(a, y) - 1 - rng() * 11;
    out.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, height: SURFACE_Y - 1.5 - y - rng() * 5, phase: rng() * 6.28 });
  }
  return out;
}

// ---------- Cardúmenes plateados junto a la pared ----------
function minnow(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(0.5, 8, 6).toNonIndexed(), p = g.getAttribute("position"), n = g.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), k = 1 - Math.max(0, -z * 2) ** 2 * 0.74;
    p.setXYZ(i, p.getX(i) * 0.26 * k, p.getY(i) * 0.62 * k, z);
  }
  const fins = [0, 0, -0.42, 0, 0.3, -0.78, 0, 0, -0.6, 0, 0, -0.42, 0, 0, -0.6, 0, -0.3, -0.78];
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute([...p.array, ...fins], 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute([...n.array, ...fins.map((_, i) => (i % 3 === 0 ? 1 : 0))], 3));
  return out;
}

const SCHOOLS = [
  { n: 90, y: -26, r: 74, speed: 0.045, spread: 5, size: 0.6 },
  { n: 120, y: -58, r: 70, speed: -0.055, spread: 7, size: 0.45 },
  { n: 70, y: -98, r: 76, speed: 0.04, spread: 5, size: 0.7 },
  { n: 90, y: -205, r: 72, speed: -0.04, spread: 7, size: 0.5 },
];

export function silverSchools(density: number): { mesh: THREE.InstancedMesh; update(t: number, y: number): void } {
  const rng = makeRng(91), fish: { s: number; a: number; r: number; y: number; h: number }[] = [];
  SCHOOLS.forEach((k, s) => { for (let i = 0; i < k.n * density; i++) fish.push({ s, a: (rng() - 0.5) * k.spread * 0.045 * (1 + rng() * 2), r: (rng() - 0.5) * k.spread, y: (rng() - 0.5) * k.spread * 0.7, h: rng() }); });
  const g = minnow();
  g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(new Float32Array(fish.map((f) => f.h)), 1));
  const m = new THREE.MeshStandardMaterial({ color: 0x9fc0cc, metalness: 0.55, roughness: 0.3, side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float aPhase; uniform vec4 uWMisc;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.x += sin(uWMisc.x * (8.0 + 4.0 * aPhase) + aPhase * 40.0 + position.z * 4.0) * 0.13 * smoothstep(0.35, -0.8, position.z);");
  };
  m.customProgramCacheKey = () => "silver";
  const mesh = new THREE.InstancedMesh(g, m, fish.length);
  mesh.frustumCulled = false;
  const o = new THREE.Object3D(); o.rotation.order = "YXZ";
  return {
    mesh,
    update(t, y) {
      mesh.visible = y > -300;
      if (!mesh.visible) return;
      fish.forEach((f, i) => {
        const k = SCHOOLS[f.s], a = t * k.speed + f.s * 2.1 + f.a, r = k.r + f.r + Math.sin(a * 3 + f.s) * 7;
        o.position.set(Math.cos(a) * r, k.y + f.y + Math.sin(a * 2 + f.s * 1.7) * 5, Math.sin(a) * r);
        o.rotation.set(-Math.cos(a * 2 + f.s * 1.7) * 0.12, -a + (k.speed > 0 ? 0 : Math.PI) + Math.sin(t * 1.1 + f.h * 20) * 0.12, 0);
        o.scale.setScalar(k.size * (0.8 + f.h * 0.5)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

// ---------- Ballena y tortugas (modelos de Astra para el juego Océano) ----------
interface AnimalPart { name: string; part: string; segment?: number; pivot: number[]; position: number[]; normal: number[]; index: number[]; vertexColor?: number[]; color: number[]; metalness: number; roughness: number }

async function animal(url: string): Promise<{ root: THREE.Group; part(name: string, segment?: number): THREE.Object3D | undefined }> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Fauna: HTTP ${response.status}`);
  const data = await response.json() as { meshes: AnimalPart[] }, root = new THREE.Group(), found: { part: string; segment: number; mesh: THREE.Mesh }[] = [];
  for (const p of data.meshes) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p.position, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(p.normal, 3));
    if (p.vertexColor) g.setAttribute("color", new THREE.Float32BufferAttribute(p.vertexColor, 3));
    g.setIndex(p.index);
    const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
      color: new THREE.Color().setRGB(p.color[0], p.color[1], p.color[2]), vertexColors: Boolean(p.vertexColor),
      metalness: p.metalness, roughness: p.roughness, side: THREE.DoubleSide,
    }));
    mesh.position.fromArray(p.pivot);
    root.add(mesh);
    found.push({ part: p.part, segment: p.segment ?? 0, mesh });
  }
  return { root, part: (name, segment = 0) => found.find((f) => f.part === name && f.segment === segment)?.mesh };
}

/** Llegan después de arrancar: el juego no las espera. */
export function wanderers(scene: THREE.Scene): { update(t: number, y: number): void } {
  let whale: Awaited<ReturnType<typeof animal>> | null = null;
  const turtles: Awaited<ReturnType<typeof animal>>[] = [];
  void animal(whaleUrl).then((a) => { whale = a; scene.add(a.root); }).catch((e: unknown) => console.warn("Ballena:", e));
  void Promise.all([animal(turtleUrl), animal(turtleUrl)]).then((all) => all.forEach((a) => { turtles.push(a); scene.add(a.root); })).catch((e: unknown) => console.warn("Tortugas:", e));
  return {
    update(t, y) {
      if (whale) {
        whale.root.visible = y > -230;
        const a = t * 0.034 + 2.4, r = 62, depth = -84 + Math.sin(t * 0.05) * 16;
        whale.root.position.set(Math.cos(a) * r, depth, Math.sin(a) * r);
        whale.root.rotation.set(-Math.cos(t * 0.05) * 0.1, -a, Math.sin(t * 0.13) * 0.06, "YXZ");
        const tail = whale.part("tail"), f0 = whale.part("flipper", 0), f1 = whale.part("flipper", 1);
        if (tail) tail.rotation.x = Math.sin(t * 1.1) * 0.24;
        if (f0) f0.rotation.x = Math.sin(t * 0.7) * 0.14;
        if (f1) f1.rotation.x = Math.sin(t * 0.7 + 0.5) * 0.14;
      }
      turtles.forEach((turtle, i) => {
        turtle.root.visible = y > -140;
        const a = -t * 0.05 + i * 2.6, r = 40 + i * 14;
        turtle.root.position.set(Math.cos(a) * r, -19 - i * 17 + Math.sin(t * 0.17 + i) * 4, Math.sin(a) * r);
        turtle.root.rotation.set(-Math.cos(t * 0.17 + i) * 0.12, -a + Math.PI, 0.2, "YXZ");
        const stroke = Math.sin(t * 1.3 + i * 2) * 0.5, l = turtle.part("flipper", 0), rr = turtle.part("flipper", 1);
        if (l) l.rotation.z = stroke;
        if (rr) rr.rotation.z = -stroke;
      });
    },
  };
}
